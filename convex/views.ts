import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const record = mutation({
  args: {
    type: v.union(v.literal("blog"), v.literal("profile")),
    targetId: v.string(),
    fingerprint: v.string(),
  },
  handler: async (ctx, { type, targetId, fingerprint }) => {
    const existing = await ctx.db
      .query("views")
      .withIndex("byTargetAndFingerprint", (q) =>
        q.eq("targetId", targetId).eq("fingerprint", fingerprint),
      )
      .unique();

    if (!existing) {
      await ctx.db.insert("views", {
        type,
        targetId,
        fingerprint,
        createdAt: Date.now(),
      });
    }
  },
});

export const getTotalViews = query({
  args: {
    userId: v.id("users"),
  },
  handler: async (ctx, { userId }) => {
    const profileViews = await ctx.db
      .query("views")
      .withIndex("byTarget", (q) => q.eq("targetId", userId))
      .collect();

    const blogs = await ctx.db
      .query("blogs")
      .withIndex("byAuthorId", (q) => q.eq("authorId", userId))
      .collect();

    const blogIds = blogs.map((b) => b._id);

    const blogViewCounts = await Promise.all(
      blogIds.map(async (id) => {
        const views = await ctx.db
          .query("views")
          .withIndex("byTarget", (q) => q.eq("targetId", id))
          .collect();
        return views.length;
      }),
    );

    const totalBlogViews = blogViewCounts.reduce((a, b) => a + b, 0);

    return {
      total: profileViews.length + totalBlogViews,
      profile: profileViews.length,
      blogs: totalBlogViews,
    };
  },
});

export const getBlogViews = query({
  args: {
    blogId: v.id("blogs"),
  },
  handler: async (ctx, { blogId }) => {
    const views = await ctx.db
      .query("views")
      .withIndex("byTarget", (q) => q.eq("targetId", blogId))
      .collect();
    return views.length;
  },
});

export const getProfileViews = query({
  args: {
    userId: v.id("users"),
  },
  handler: async (ctx, { userId }) => {
    const views = await ctx.db
      .query("views")
      .withIndex("byTarget", (q) => q.eq("targetId", userId))
      .collect();
    return views.length;
  },
});
