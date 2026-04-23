import { mutation, query, type QueryCtx, type MutationCtx } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

const STREAK_MILESTONES = [7, 14, 21, 30, 50, 100];

const getTodayDate = () => new Date().toISOString().slice(0, 10);

async function requireUserId(ctx: QueryCtx | MutationCtx) {
  const userId = await getAuthUserId(ctx);
  if (!userId) {
    throw new Error("Authentication required");
  }
  return userId;
}

export const listHighlights = query({
  args: {
    bookId: v.optional(v.string()),
    chapterNumber: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    let highlights = await ctx.db
      .query("highlights")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .collect();
    if (args.bookId) {
      highlights = highlights.filter((item) => item.bookId === args.bookId);
    }
    if (args.chapterNumber !== undefined) {
      highlights = highlights.filter((item) => item.chapterNumber === args.chapterNumber);
    }
    return highlights;
  },
});

export const listBookmarks = query({
  args: {
    bookId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    let bookmarks = await ctx.db
      .query("bookmarks")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .collect();
    if (args.bookId) {
      bookmarks = bookmarks.filter((item) => item.bookId === args.bookId);
    }
    return bookmarks;
  },
});

export const listNotes = query({
  args: {
    bookId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    let notes = await ctx.db
      .query("notes")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .collect();
    if (args.bookId) {
      notes = notes.filter((item) => item.bookId === args.bookId);
    }
    return notes;
  },
});

export const toggleHighlight = mutation({
  args: {
    bookId: v.string(),
    chapterNumber: v.number(),
    verseNumber: v.number(),
    color: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const existing = await ctx.db
      .query("highlights")
      .withIndex("by_userId_bookId_chapter", (q) =>
        q.eq("userId", userId).eq("bookId", args.bookId).eq("chapterNumber", args.chapterNumber),
      )
      .collect();
    const current = existing.find((item) => item.verseNumber === args.verseNumber);
    if (current && current.color === args.color) {
      await ctx.db.delete(current._id);
      return { removed: true };
    }
    if (current) {
      await ctx.db.patch(current._id, { color: args.color });
      return { updated: true };
    }
    await ctx.db.insert("highlights", {
      userId,
      bookId: args.bookId,
      chapterNumber: args.chapterNumber,
      verseNumber: args.verseNumber,
      color: args.color,
      createdAt: Date.now(),
    });
    return { created: true };
  },
});

export const addBookmark = mutation({
  args: {
    bookId: v.string(),
    chapterNumber: v.number(),
    verseNumber: v.number(),
    verseText: v.string(),
    note: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const existing = await ctx.db
      .query("bookmarks")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .collect();
    const current = existing.find(
      (item) =>
        item.bookId === args.bookId &&
        item.chapterNumber === args.chapterNumber &&
        item.verseNumber === args.verseNumber,
    );
    if (current) {
      await ctx.db.patch(current._id, { note: args.note });
      return current._id;
    }
    return await ctx.db.insert("bookmarks", {
      userId,
      bookId: args.bookId,
      chapterNumber: args.chapterNumber,
      verseNumber: args.verseNumber,
      verseText: args.verseText,
      note: args.note,
      createdAt: Date.now(),
    });
  },
});

export const removeBookmark = mutation({
  args: { bookId: v.string(), chapterNumber: v.number(), verseNumber: v.number() },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const existing = await ctx.db
      .query("bookmarks")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .collect();
    const current = existing.find(
      (item) =>
        item.bookId === args.bookId &&
        item.chapterNumber === args.chapterNumber &&
        item.verseNumber === args.verseNumber,
    );
    if (current) {
      await ctx.db.delete(current._id);
    }
    return true;
  },
});

export const saveNote = mutation({
  args: {
    bookId: v.string(),
    chapterNumber: v.number(),
    verseNumber: v.number(),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const existing = await ctx.db
      .query("notes")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .collect();
    const current = existing.find(
      (item) =>
        item.bookId === args.bookId &&
        item.chapterNumber === args.chapterNumber &&
        item.verseNumber === args.verseNumber,
    );
    if (current) {
      await ctx.db.patch(current._id, { content: args.content, updatedAt: Date.now() });
      return current._id;
    }
    return await ctx.db.insert("notes", {
      userId,
      bookId: args.bookId,
      chapterNumber: args.chapterNumber,
      verseNumber: args.verseNumber,
      content: args.content,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
  },
});

export const removeNote = mutation({
  args: { bookId: v.string(), chapterNumber: v.number(), verseNumber: v.number() },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const existing = await ctx.db
      .query("notes")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .collect();
    const current = existing.find(
      (item) =>
        item.bookId === args.bookId &&
        item.chapterNumber === args.chapterNumber &&
        item.verseNumber === args.verseNumber,
    );
    if (current) {
      await ctx.db.delete(current._id);
    }
    return true;
  },
});

export const getReadingStreak = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;
    return await ctx.db
      .query("readingStreaks")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();
  },
});

export const recordReadingDay = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUserId(ctx);
    const today = getTodayDate();
    const existing = await ctx.db
      .query("readingStreaks")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();

    if (!existing) {
      await ctx.db.insert("readingStreaks", {
        userId,
        currentStreak: 1,
        bestStreak: 1,
        lastReadDate: today,
        milestonesReached: [],
      });
      return { currentStreak: 1, bestStreak: 1, milestoneReached: null };
    }

    if (existing.lastReadDate === today) {
      return {
        currentStreak: existing.currentStreak,
        bestStreak: existing.bestStreak,
        milestoneReached: null,
      };
    }

    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    const newStreak = existing.lastReadDate === yesterday ? existing.currentStreak + 1 : 1;
    const bestStreak = Math.max(existing.bestStreak, newStreak);
    const milestoneReached = STREAK_MILESTONES.find(
      (milestone) => milestone === newStreak && !existing.milestonesReached.includes(milestone),
    );
    const milestonesReached = milestoneReached
      ? [...existing.milestonesReached, milestoneReached]
      : existing.milestonesReached;

    await ctx.db.patch(existing._id, {
      currentStreak: newStreak,
      bestStreak,
      lastReadDate: today,
      milestonesReached,
    });

    return { currentStreak: newStreak, bestStreak, milestoneReached: milestoneReached ?? null };
  },
});

export const getUserPreferences = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return {
        userId: null,
        language: "en",
        theme: "system" as const,
        fontSize: 18,
        spiritualGoals: [],
        notificationsEnabled: false,
      };
    }
    const existing = await ctx.db
      .query("userPreferences")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();
    if (!existing) {
      return {
        userId,
        language: "en",
        theme: "system" as const,
        fontSize: 18,
        spiritualGoals: [],
        notificationsEnabled: false,
      };
    }
    return existing;
  },
});

export const updateUserPreferences = mutation({
  args: {
    language: v.optional(v.string()),
    theme: v.optional(v.union(v.literal("light"), v.literal("dark"), v.literal("system"))),
    fontSize: v.optional(v.number()),
    spiritualGoals: v.optional(v.array(v.string())),
    notificationsEnabled: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const existing = await ctx.db
      .query("userPreferences")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();
    if (!existing) {
      return await ctx.db.insert("userPreferences", {
        userId,
        language: args.language ?? "en",
        theme: args.theme ?? "system",
        fontSize: args.fontSize ?? 18,
        spiritualGoals: args.spiritualGoals ?? [],
        notificationsEnabled: args.notificationsEnabled ?? false,
      });
    }
    await ctx.db.patch(existing._id, {
      language: args.language ?? existing.language,
      theme: args.theme ?? existing.theme,
      fontSize: args.fontSize ?? existing.fontSize,
      spiritualGoals: args.spiritualGoals ?? existing.spiritualGoals,
      notificationsEnabled: args.notificationsEnabled ?? existing.notificationsEnabled,
    });
    return existing._id;
  },
});
