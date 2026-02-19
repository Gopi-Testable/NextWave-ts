import { v } from "convex/values";
import { internal } from "./_generated/api";
import { internalMutation, mutation, query } from "./_generated/server";
import { getCurrentUser, getCurrentUserOrThrow } from "./users";

function computeReadingTime(content: string): number {
  const words = content.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 200));
}

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await getCurrentUserOrThrow(ctx);
    return await ctx.storage.generateUploadUrl();
  },
});

export const deleteStorageFile = mutation({
  args: { storageId: v.id("_storage") },
  handler: async (ctx, { storageId }) => {
    await getCurrentUserOrThrow(ctx);
    await ctx.storage.delete(storageId);
  },
});

export const getImageUrl = query({
  args: { storageId: v.id("_storage") },
  handler: async (ctx, { storageId }) => {
    return await ctx.storage.getUrl(storageId);
  },
});

export const create = mutation({
  args: {
    title: v.string(),
    slug: v.optional(v.string()),
    excerpt: v.optional(v.string()),
    content: v.string(),
    coverImageId: v.optional(v.id("_storage")),
    contentImageIds: v.array(v.id("_storage")),
    tags: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUserOrThrow(ctx);
    const now = Date.now();
    const slug = args.slug?.trim() || generateSlug(args.title);
    return await ctx.db.insert("blogs", {
      authorId: user._id,
      title: args.title,
      slug,
      excerpt: args.excerpt,
      content: args.content,
      coverImageId: args.coverImageId,
      contentImageIds: args.contentImageIds,
      status: "draft",
      tags: args.tags,
      readingTimeMinutes: computeReadingTime(args.content),
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("blogs"),
    title: v.optional(v.string()),
    slug: v.optional(v.string()),
    excerpt: v.optional(v.string()),
    content: v.optional(v.string()),
    coverImageId: v.optional(v.id("_storage")),
    contentImageIds: v.optional(v.array(v.id("_storage"))),
    tags: v.optional(v.array(v.string())),
  },
  handler: async (ctx, { id, ...args }) => {
    const user = await getCurrentUserOrThrow(ctx);
    const blog = await ctx.db.get(id);
    if (!blog || blog.authorId !== user._id) throw new Error("Not found");

    const patch: Record<string, unknown> = { updatedAt: Date.now() };
    if (args.title !== undefined) patch.title = args.title;
    if (args.slug !== undefined) patch.slug = args.slug;
    if (args.excerpt !== undefined) patch.excerpt = args.excerpt;
    if (args.content !== undefined) {
      patch.content = args.content;
      patch.readingTimeMinutes = computeReadingTime(args.content);
    }
    if (args.coverImageId !== undefined) patch.coverImageId = args.coverImageId;
    if (args.contentImageIds !== undefined)
      patch.contentImageIds = args.contentImageIds;
    if (args.tags !== undefined) patch.tags = args.tags;

    await ctx.db.patch(id, patch);
  },
});

export const publish = mutation({
  args: { id: v.id("blogs") },
  handler: async (ctx, { id }) => {
    const user = await getCurrentUserOrThrow(ctx);
    const blog = await ctx.db.get(id);
    if (!blog || blog.authorId !== user._id) throw new Error("Not found");

    if (blog.scheduledFunctionId) {
      await ctx.scheduler.cancel(blog.scheduledFunctionId);
    }

    await ctx.db.patch(id, {
      status: "published",
      publishedAt: Date.now(),
      scheduledAt: undefined,
      scheduledFunctionId: undefined,
      updatedAt: Date.now(),
    });
  },
});

export const schedule = mutation({
  args: { id: v.id("blogs"), scheduledAt: v.number() },
  handler: async (ctx, { id, scheduledAt }) => {
    const user = await getCurrentUserOrThrow(ctx);
    const blog = await ctx.db.get(id);
    if (!blog || blog.authorId !== user._id) throw new Error("Not found");

    if (blog.scheduledFunctionId) {
      await ctx.scheduler.cancel(blog.scheduledFunctionId);
    }

    const scheduledFunctionId = await ctx.scheduler.runAt(
      scheduledAt,
      internal.blogs.publishScheduled,
      { blogId: id },
    );

    await ctx.db.patch(id, {
      status: "scheduled",
      scheduledAt,
      scheduledFunctionId,
      updatedAt: Date.now(),
    });
  },
});

export const unschedule = mutation({
  args: { id: v.id("blogs") },
  handler: async (ctx, { id }) => {
    const user = await getCurrentUserOrThrow(ctx);
    const blog = await ctx.db.get(id);
    if (!blog || blog.authorId !== user._id) throw new Error("Not found");

    if (blog.scheduledFunctionId) {
      await ctx.scheduler.cancel(blog.scheduledFunctionId);
    }

    await ctx.db.patch(id, {
      status: "draft",
      scheduledAt: undefined,
      scheduledFunctionId: undefined,
      updatedAt: Date.now(),
    });
  },
});

export const publishScheduled = internalMutation({
  args: { blogId: v.id("blogs") },
  handler: async (ctx, { blogId }) => {
    const blog = await ctx.db.get(blogId);
    if (!blog || blog.status !== "scheduled") return;
    await ctx.db.patch(blogId, {
      status: "published",
      publishedAt: Date.now(),
      scheduledAt: undefined,
      scheduledFunctionId: undefined,
      updatedAt: Date.now(),
    });
  },
});

export const remove = mutation({
  args: { id: v.id("blogs") },
  handler: async (ctx, { id }) => {
    const user = await getCurrentUserOrThrow(ctx);
    const blog = await ctx.db.get(id);
    if (!blog || blog.authorId !== user._id) throw new Error("Not found");

    if (blog.scheduledFunctionId) {
      await ctx.scheduler.cancel(blog.scheduledFunctionId);
    }

    if (blog.coverImageId) {
      await ctx.storage.delete(blog.coverImageId);
    }

    for (const imgId of blog.contentImageIds) {
      await ctx.storage.delete(imgId);
    }

    await ctx.db.delete(id);
  },
});

export const getById = query({
  args: { id: v.id("blogs") },
  handler: async (ctx, { id }) => {
    const user = await getCurrentUserOrThrow(ctx);
    const blog = await ctx.db.get(id);
    if (!blog || blog.authorId !== user._id) return null;

    const coverImageUrl = blog.coverImageId
      ? await ctx.storage.getUrl(blog.coverImageId)
      : null;

    return { ...blog, coverImageUrl };
  },
});

export const listByAuthor = query({
  args: {
    status: v.optional(
      v.union(
        v.literal("draft"),
        v.literal("published"),
        v.literal("scheduled"),
      ),
    ),
  },
  handler: async (ctx, { status }) => {
    const user = await getCurrentUserOrThrow(ctx);

    const blogsQuery = ctx.db
      .query("blogs")
      .withIndex("byAuthorId", (q) => q.eq("authorId", user._id));

    const blogs = await blogsQuery.order("desc").collect();

    const filtered = status ? blogs.filter((b) => b.status === status) : blogs;

    return await Promise.all(
      filtered.map(async (blog) => ({
        ...blog,
        coverImageUrl: blog.coverImageId
          ? await ctx.storage.getUrl(blog.coverImageId)
          : null,
      })),
    );
  },
});

export const listPublicByAuthorId = query({
  args: { authorId: v.id("users") },
  handler: async (ctx, { authorId }) => {
    const blogs = await ctx.db
      .query("blogs")
      .withIndex("byAuthorAndStatus", (q) =>
        q.eq("authorId", authorId).eq("status", "published"),
      )
      .order("desc")
      .collect();

    return await Promise.all(
      blogs.map(async (blog) => ({
        ...blog,
        coverImageUrl: blog.coverImageId
          ? await ctx.storage.getUrl(blog.coverImageId)
          : null,
      })),
    );
  },
});

export const listPublished = query({
  args: {
    tag: v.optional(v.string()),
    search: v.optional(v.string()),
    sort: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, { tag, search, sort, limit = 12 }) => {
    let blogs;

    if (search) {
      blogs = await ctx.db
        .query("blogs")
        .withSearchIndex("search_title", (q) =>
          q.search("title", search).eq("status", "published"),
        )
        .collect();
    } else if (sort === "trending") {
      blogs = await ctx.db
        .query("blogs")
        .withIndex("byStatusAndUpvotes", (q) => q.eq("status", "published"))
        .order("desc")
        .collect();
    } else {
      blogs = await ctx.db
        .query("blogs")
        .withIndex("byStatus", (q) => q.eq("status", "published"))
        .order("desc")
        .collect();
    }

    const filtered = tag ? blogs.filter((b) => b.tags.includes(tag)) : blogs;

    const withMeta = await Promise.all(
      filtered.slice(0, limit).map(async (blog) => {
        const author = await ctx.db.get(blog.authorId);
        return {
          ...blog,
          coverImageUrl: blog.coverImageId
            ? await ctx.storage.getUrl(blog.coverImageId)
            : null,
          authorName:
            [author?.firstName, author?.lastName].filter(Boolean).join(" ") ||
            author?.username ||
            "Author",
          authorUsername: author?.username ?? null,
        };
      }),
    );

    return {
      blogs: withMeta,
      totalCount: filtered.length,
    };
  },
});

export const getPublishedBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, { slug }) => {
    const blog = await ctx.db
      .query("blogs")
      .withIndex("bySlug", (q) => q.eq("slug", slug))
      .unique();

    if (!blog || blog.status !== "published") return null;

    const author = await ctx.db.get(blog.authorId);

    const contentImageUrls: Record<string, string> = {};
    for (const imgId of blog.contentImageIds) {
      const url = await ctx.storage.getUrl(imgId);
      if (url) contentImageUrls[imgId] = url;
    }

    return {
      ...blog,
      coverImageUrl: blog.coverImageId
        ? await ctx.storage.getUrl(blog.coverImageId)
        : null,
      authorName:
        [author?.firstName, author?.lastName].filter(Boolean).join(" ") ||
        author?.username ||
        "Author",
      authorUsername: author?.username ?? null,
      authorImageUrl: author?.imageUrl ?? null,
      contentImageUrls,
    };
  },
});

export const getAllPublishedTags = query({
  args: {},
  handler: async (ctx) => {
    const blogs = await ctx.db
      .query("blogs")
      .withIndex("byStatus", (q) => q.eq("status", "published"))
      .collect();
    const tagSet = new Set<string>();
    for (const blog of blogs) {
      for (const tag of blog.tags) tagSet.add(tag);
    }
    return Array.from(tagSet).sort();
  },
});

export const toggleVote = mutation({
  args: {
    blogId: v.id("blogs"),
    type: v.union(v.literal("up"), v.literal("down")),
  },
  handler: async (ctx, { blogId, type }) => {
    const user = await getCurrentUserOrThrow(ctx);
    const blog = await ctx.db.get(blogId);
    if (!blog) throw new Error("Blog not found");

    const existingVote = await ctx.db
      .query("votes")
      .withIndex("byUserAndBlog", (q) =>
        q.eq("userId", user._id).eq("blogId", blogId),
      )
      .unique();

    if (existingVote) {
      if (existingVote.type === type) {
        await ctx.db.delete(existingVote._id);
        const field = type === "up" ? "upvotes" : "downvotes";
        const count = (blog[field] || 0) - 1;
        await ctx.db.patch(blogId, { [field]: Math.max(0, count) });
      } else {
        await ctx.db.patch(existingVote._id, { type });
        const oldType = existingVote.type;
        const oldField = oldType === "up" ? "upvotes" : "downvotes";
        const newField = type === "up" ? "upvotes" : "downvotes";
        await ctx.db.patch(blogId, {
          [oldField]: Math.max(0, (blog[oldField] || 0) - 1),
          [newField]: (blog[newField] || 0) + 1,
        });
      }
    } else {
      await ctx.db.insert("votes", { blogId, userId: user._id, type });
      const field = type === "up" ? "upvotes" : "downvotes";
      await ctx.db.patch(blogId, { [field]: (blog[field] || 0) + 1 });
    }
  },
});

export const getBlogVote = query({
  args: { blogId: v.id("blogs") },
  handler: async (ctx, { blogId }) => {
    const user = await getCurrentUser(ctx);
    if (!user) return null;
    const vote = await ctx.db
      .query("votes")
      .withIndex("byUserAndBlog", (q) =>
        q.eq("userId", user._id).eq("blogId", blogId),
      )
      .unique();
    return vote?.type ?? null;
  },
});
