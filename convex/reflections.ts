import { internalMutation, mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const saveReflection = mutation({
  args: {
    spiritualGoal: v.string(),
    reflection: v.string(),
    verseReference: v.string(),
    verseText: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return null;
    }
    return await ctx.db.insert("reflections", {
      userId,
      spiritualGoal: args.spiritualGoal,
      reflection: args.reflection,
      verseReference: args.verseReference,
      verseText: args.verseText,
      createdAt: Date.now(),
    });
  },
});

export const saveReflectionInternal = internalMutation({
  args: {
    spiritualGoal: v.string(),
    reflection: v.string(),
    verseReference: v.string(),
    verseText: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return null;
    }
    return await ctx.db.insert("reflections", {
      userId,
      spiritualGoal: args.spiritualGoal,
      reflection: args.reflection,
      verseReference: args.verseReference,
      verseText: args.verseText,
      createdAt: Date.now(),
    });
  },
});

export const listReflections = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    return await ctx.db
      .query("reflections")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .order("desc")
      .take(10);
  },
});
