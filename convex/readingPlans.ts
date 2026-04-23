import { internalMutation, internalQuery, mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const listReadingPlans = query({
  args: { category: v.optional(v.string()) },
  handler: async (ctx, args) => {
    let plans = await ctx.db.query("readingPlans").collect();
    if (args.category) {
      plans = plans.filter((plan) => plan.category === args.category);
    }
    return plans.filter((plan) => plan.isActive);
  },
});

export const getReadingPlan = query({
  args: { planId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("readingPlans")
      .withIndex("by_planId", (q) => q.eq("planId", args.planId))
      .first();
  },
});

export const listPlanDays = query({
  args: { planId: v.string() },
  handler: async (ctx, args) => {
    const days = await ctx.db
      .query("planDays")
      .withIndex("by_planId_day", (q) => q.eq("planId", args.planId))
      .collect();
    return days.sort((a, b) => a.dayNumber - b.dayNumber);
  },
});

export const getUserPlanProgress = query({
  args: { planId: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;
    return await ctx.db
      .query("userPlanProgress")
      .withIndex("by_userId_planId", (q) => q.eq("userId", userId).eq("planId", args.planId))
      .first();
  },
});

export const startPlan = mutation({
  args: { planId: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Authentication required");
    const existing = await ctx.db
      .query("userPlanProgress")
      .withIndex("by_userId_planId", (q) => q.eq("userId", userId).eq("planId", args.planId))
      .first();
    if (existing) return existing._id;
    return await ctx.db.insert("userPlanProgress", {
      userId,
      planId: args.planId,
      currentDay: 1,
      completedDays: [],
      startedAt: Date.now(),
      completedAt: undefined,
    });
  },
});

export const hasAnyPlanInternal = internalQuery({
	args: {},
	handler: async (ctx) => (await ctx.db.query("readingPlans").first()) !== null,
});

export const insertReadingPlanInternal = internalMutation({
	args: {
		planId: v.string(),
		name: v.string(),
		description: v.string(),
		durationDays: v.number(),
		category: v.string(),
		coverImage: v.optional(v.string()),
		isActive: v.boolean(),
	},
	handler: async (ctx, args) => {
		await ctx.db.insert("readingPlans", args);
	},
});

export const insertPlanDayInternal = internalMutation({
	args: {
		planId: v.string(),
		dayNumber: v.number(),
		title: v.string(),
		reflection: v.optional(v.string()),
		readings: v.array(
			v.object({
				bookId: v.string(),
				chapterNumber: v.number(),
				startVerse: v.optional(v.number()),
				endVerse: v.optional(v.number()),
			}),
		),
	},
	handler: async (ctx, args) => {
		await ctx.db.insert("planDays", args);
	},
});

export const markPlanDayComplete = mutation({
  args: { planId: v.string(), dayNumber: v.number() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Authentication required");
    const progress = await ctx.db
      .query("userPlanProgress")
      .withIndex("by_userId_planId", (q) => q.eq("userId", userId).eq("planId", args.planId))
      .first();
    if (!progress) {
      throw new Error("Plan not started");
    }
    const completedDays = progress.completedDays.includes(args.dayNumber)
      ? progress.completedDays
      : [...progress.completedDays, args.dayNumber].sort((a, b) => a - b);
    const currentDay = Math.min(args.dayNumber + 1, Math.max(progress.currentDay, args.dayNumber + 1));
    const totalDays = await ctx.db
      .query("planDays")
      .withIndex("by_planId_day", (q) => q.eq("planId", args.planId))
      .collect();
    const completedAt = completedDays.length >= totalDays.length ? Date.now() : undefined;

    await ctx.db.patch(progress._id, {
      completedDays,
      currentDay,
      completedAt,
    });
    return true;
  },
});
