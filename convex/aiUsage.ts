import { internalMutation, internalQuery, mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

const getMonthKey = () => new Date().toISOString().slice(0, 7);

const USAGE_LIMITS: Record<string, number | null> = {
  chat: 5,
  reflection: 5,
  explanation: null,
  search: null,
};

export const getUsageCount = query({
  args: {
    featureType: v.string(),
    month: v.optional(v.string()),
    anonymousId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    const month = args.month ?? getMonthKey();
    if (userId) {
      const records = await ctx.db
        .query("aiUsage")
        .withIndex("by_userId_month_feature", (q) =>
          q.eq("userId", userId).eq("month", month).eq("featureType", args.featureType),
        )
        .collect();
      return records.length;
    }
    if (args.anonymousId) {
      const records = await ctx.db
        .query("aiUsage")
        .withIndex("by_anonymousId_month_feature", (q) =>
          q
            .eq("anonymousId", args.anonymousId)
            .eq("month", month)
            .eq("featureType", args.featureType),
        )
        .collect();
      return records.length;
    }
    return 0;
  },
});

export const getUsageCountInternal = internalQuery({
  args: {
    featureType: v.string(),
    month: v.optional(v.string()),
    anonymousId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    const month = args.month ?? getMonthKey();
    if (userId) {
      const records = await ctx.db
        .query("aiUsage")
        .withIndex("by_userId_month_feature", (q) =>
          q.eq("userId", userId).eq("month", month).eq("featureType", args.featureType),
        )
        .collect();
      return records.length;
    }
    if (args.anonymousId) {
      const records = await ctx.db
        .query("aiUsage")
        .withIndex("by_anonymousId_month_feature", (q) =>
          q
            .eq("anonymousId", args.anonymousId)
            .eq("month", month)
            .eq("featureType", args.featureType),
        )
        .collect();
      return records.length;
    }
    return 0;
  },
});

export const getAiUsageStatus = query({
  args: { featureType: v.string(), anonymousId: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    const month = getMonthKey();
    let count = 0;
    if (userId) {
      const records = await ctx.db
        .query("aiUsage")
        .withIndex("by_userId_month_feature", (q) =>
          q.eq("userId", userId).eq("month", month).eq("featureType", args.featureType),
        )
        .collect();
      count = records.length;
    } else if (args.anonymousId) {
      const records = await ctx.db
        .query("aiUsage")
        .withIndex("by_anonymousId_month_feature", (q) =>
          q
            .eq("anonymousId", args.anonymousId)
            .eq("month", month)
            .eq("featureType", args.featureType),
        )
        .collect();
      count = records.length;
    }
    const limit = USAGE_LIMITS[args.featureType] ?? null;
    return { count, limit };
  },
});

export const logAiUsage = mutation({
  args: {
    featureType: v.string(),
    anonymousId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId && !args.anonymousId) {
      return null;
    }
    return await ctx.db.insert("aiUsage", {
      userId: userId ?? undefined,
      anonymousId: args.anonymousId,
      featureType: args.featureType,
      usedAt: Date.now(),
      month: getMonthKey(),
    });
  },
});

export const logAiUsageInternal = internalMutation({
  args: {
    featureType: v.string(),
    anonymousId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId && !args.anonymousId) {
      return null;
    }
    return await ctx.db.insert("aiUsage", {
      userId: userId ?? undefined,
      anonymousId: args.anonymousId,
      featureType: args.featureType,
      usedAt: Date.now(),
      month: getMonthKey(),
    });
  },
});
