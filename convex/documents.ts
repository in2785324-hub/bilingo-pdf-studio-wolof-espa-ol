import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
export const saveDocument = mutation({
  args: {
    title: v.string(),
    bookId: v.string(),
    chapterNumber: v.number(),
    targetLanguage: v.union(v.literal("Wolof"), v.literal("Spanish")),
    layoutType: v.string(),
    fontSize: v.string(),
    translations: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Authentication required to save documents.");
    return await ctx.db.insert("savedDocuments", {
      userId,
      ...args,
      createdAt: Date.now(),
    });
  },
});
export const listUserDocuments = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    return await ctx.db
      .query("savedDocuments")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();
  },
});
export const getDocument = query({
  args: { docId: v.id("savedDocuments") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.docId);
  },
});
export const deleteDocument = mutation({
  args: { docId: v.id("savedDocuments") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    const doc = await ctx.db.get(args.docId);
    if (!doc || doc.userId !== userId) {
      throw new Error("Unauthorized or document not found.");
    }
    await ctx.db.delete(args.docId);
    return true;
  },
});