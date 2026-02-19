import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    clerkId: v.string(),
    email: v.string(),
    firstName: v.optional(v.string()),
    lastName: v.optional(v.string()),
    username: v.optional(v.string()),
    imageUrl: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("byClerkId", ["clerkId"])
    .index("byEmail", ["email"])
    .index("byUsername", ["username"]),

  blogs: defineTable({
    authorId: v.id("users"),
    title: v.string(),
    slug: v.string(),
    excerpt: v.optional(v.string()),
    content: v.string(),
    coverImageId: v.optional(v.id("_storage")),
    contentImageIds: v.array(v.id("_storage")),
    status: v.union(
      v.literal("draft"),
      v.literal("published"),
      v.literal("scheduled"),
    ),
    scheduledAt: v.optional(v.number()),
    publishedAt: v.optional(v.number()),
    scheduledFunctionId: v.optional(v.id("_scheduled_functions")),
    tags: v.array(v.string()),
    readingTimeMinutes: v.number(),
    upvotes: v.optional(v.number()),
    downvotes: v.optional(v.number()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("byAuthorId", ["authorId"])
    .index("bySlug", ["slug"])
    .index("byStatus", ["status"])
    .index("byAuthorAndStatus", ["authorId", "status"])
    .index("byStatusAndUpvotes", ["status", "upvotes"])
    .searchIndex("search_title", {
      searchField: "title",
      filterFields: ["status"],
    }),

  votes: defineTable({
    blogId: v.id("blogs"),
    userId: v.id("users"),
    type: v.union(v.literal("up"), v.literal("down")),
  })
    .index("byBlog", ["blogId"])
    .index("byUserAndBlog", ["userId", "blogId"]),

  views: defineTable({
    type: v.union(v.literal("blog"), v.literal("profile")),
    targetId: v.string(),
    fingerprint: v.string(),
    createdAt: v.number(),
  })
    .index("byTarget", ["targetId"])
    .index("byTargetAndFingerprint", ["targetId", "fingerprint"]),
});
