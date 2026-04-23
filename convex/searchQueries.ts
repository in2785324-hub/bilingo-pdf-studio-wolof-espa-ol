import { internalQuery, query } from "./_generated/server";
import { v } from "convex/values";
import type { Doc } from "./_generated/dataModel";

export const searchVerses = query({
  args: { query: v.string(), limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 30;
    return await ctx.db
      .query("verses")
      .withSearchIndex("search_text", (q) => q.search("text", args.query))
      .take(limit);
  },
});

export const searchVersesByKeywords = query({
  args: { keywords: v.array(v.string()), limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 30;
    const results = new Map<Doc<"verses">["_id"], Doc<"verses">>();
    for (const keyword of args.keywords) {
      const hits = await ctx.db
        .query("verses")
        .withSearchIndex("search_text", (q) => q.search("text", keyword))
        .take(limit);
      for (const hit of hits) {
        results.set(hit._id, hit);
      }
    }
    return Array.from(results.values()).slice(0, limit);
  },
});

export const searchVersesByKeywordsInternal = internalQuery({
  args: { keywords: v.array(v.string()), limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 30;
    const results = new Map<Doc<"verses">["_id"], Doc<"verses">>();
    for (const keyword of args.keywords) {
      const hits = await ctx.db
        .query("verses")
        .withSearchIndex("search_text", (q) => q.search("text", keyword))
        .take(limit);
      for (const hit of hits) {
        results.set(hit._id, hit);
      }
    }
    return Array.from(results.values()).slice(0, limit);
  },
});
