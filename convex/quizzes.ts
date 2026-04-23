import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const listQuizzes = query({
  args: { planId: v.optional(v.string()) },
  handler: async (ctx, args) => {
    let quizzes = await ctx.db.query("quizzes").collect();
    if (args.planId) {
      quizzes = quizzes.filter((quiz) => quiz.planId === args.planId);
    }
    return quizzes;
  },
});

export const getQuiz = query({
  args: { quizId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("quizzes")
      .withIndex("by_quizId", (q) => q.eq("quizId", args.quizId))
      .first();
  },
});

export const listQuizResults = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    return await ctx.db
      .query("quizResults")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();
  },
});

export const saveQuizResult = mutation({
  args: {
    quizId: v.string(),
    score: v.number(),
    total: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Authentication required");
    return await ctx.db.insert("quizResults", {
      userId,
      quizId: args.quizId,
      score: args.score,
      total: args.total,
      completedAt: Date.now(),
    });
  },
});
