import type { UserJSON } from "@clerk/backend";
import { v, Validator } from "convex/values";
import {
  internalMutation,
  mutation,
  query,
  QueryCtx,
} from "./_generated/server";

export const current = query({
  args: {},
  handler: async (ctx) => {
    return await getCurrentUser(ctx);
  },
});

export const getByUsername = query({
  args: { username: v.string() },
  handler: async (ctx, { username }) => {
    return await ctx.db
      .query("users")
      .withIndex("byUsername", (q) => q.eq("username", username))
      .unique();
  },
});

export const upsertUser = mutation({
  args: {
    clerkId: v.string(),
    email: v.string(),
    firstName: v.optional(v.string()),
    lastName: v.optional(v.string()),
    username: v.optional(v.string()),
    imageUrl: v.optional(v.string()),
  },
  async handler(ctx, args) {
    const existing = await userByClerkId(ctx, args.clerkId);
    const now = Date.now();
    if (existing === null) {
      await ctx.db.insert("users", { ...args, createdAt: now, updatedAt: now });
    } else {
      await ctx.db.patch(existing._id, { ...args, updatedAt: now });
    }
  },
});

export const updateUser = mutation({
  args: {
    clerkId: v.string(),
    firstName: v.optional(v.string()),
    lastName: v.optional(v.string()),
    username: v.optional(v.string()),
    imageUrl: v.optional(v.string()),
  },
  async handler(ctx, args) {
    const existing = await userByClerkId(ctx, args.clerkId);
    if (!existing) return;
    await ctx.db.patch(existing._id, { ...args, updatedAt: Date.now() });
  },
});

export const upsertFromClerk = internalMutation({
  args: { data: v.any() as Validator<UserJSON> },
  async handler(ctx, { data }) {
    const primaryEmail =
      data.email_addresses?.find((e) => e.id === data.primary_email_address_id)
        ?.email_address ?? "";

    const userAttributes = {
      clerkId: data.id,
      email: primaryEmail,
      firstName: data.first_name ?? undefined,
      lastName: data.last_name ?? undefined,
      username: data.username ?? undefined,
      imageUrl: data.image_url ?? undefined,
      updatedAt: Date.now(),
    };

    const existing = await userByClerkId(ctx, data.id);
    if (existing === null) {
      await ctx.db.insert("users", {
        ...userAttributes,
        createdAt: Date.now(),
      });
    } else {
      await ctx.db.patch(existing._id, userAttributes);
    }
  },
});

export const deleteFromClerk = internalMutation({
  args: { clerkId: v.string() },
  async handler(ctx, { clerkId }) {
    const user = await userByClerkId(ctx, clerkId);
    if (user !== null) {
      await ctx.db.delete(user._id);
    } else {
      console.warn(`No user found for Clerk ID: ${clerkId}`);
    }
  },
});

export async function getCurrentUser(ctx: QueryCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) return null;
  return await userByClerkId(ctx, identity.subject);
}

export async function getCurrentUserOrThrow(ctx: QueryCtx) {
  const user = await getCurrentUser(ctx);
  if (!user) throw new Error("Unauthenticated");
  return user;
}

async function userByClerkId(ctx: QueryCtx, clerkId: string) {
  return await ctx.db
    .query("users")
    .withIndex("byClerkId", (q) => q.eq("clerkId", clerkId))
    .unique();
}
