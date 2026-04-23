import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

function getMondayOfWeek(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function getWeekBounds(): { startMs: number; endMs: number } {
  const now = new Date();
  const monday = getMondayOfWeek(now);
  const startMs = monday.getTime();
  const endMs = startMs + 7 * 24 * 60 * 60 * 1000 - 1;
  return { startMs, endMs };
}

export const getWeeklySummary = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return {
        chaptersRead: 0,
        versesHighlighted: 0,
        notesWritten: 0,
        streakDaysThisWeek: 0,
        aiInteractions: 0,
        weekStart: getMondayOfWeek(new Date()).toISOString().slice(0, 10),
      };
    }

    const { startMs, endMs } = getWeekBounds();
    const activeDays = new Set<string>();

    const chapterReads = await ctx.db
      .query("chapterReads")
      .withIndex("by_userId_readAt", (q) =>
        q.eq("userId", userId).gte("readAt", startMs).lte("readAt", endMs),
      )
      .collect();
    const uniqueChapters = new Set(chapterReads.map((r) => `${r.bookId}-${r.chapterNumber}`));
    chapterReads.forEach((r) => activeDays.add(new Date(r.readAt).toISOString().slice(0, 10)));

    const highlights = await ctx.db
      .query("highlights")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .collect();
    const highlightsInWeek = highlights.filter((h) => h.createdAt >= startMs && h.createdAt <= endMs);
    highlightsInWeek.forEach((h) => activeDays.add(new Date(h.createdAt).toISOString().slice(0, 10)));

    const notes = await ctx.db
      .query("notes")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .collect();
    const notesInWeek = notes.filter((n) => n.createdAt >= startMs && n.createdAt <= endMs);
    notesInWeek.forEach((n) => activeDays.add(new Date(n.createdAt).toISOString().slice(0, 10)));

    const aiUsage = await ctx.db
      .query("aiUsage")
      .withIndex("by_userId_usedAt", (q) =>
        q.eq("userId", userId).gte("usedAt", startMs).lte("usedAt", endMs),
      )
      .collect();
    aiUsage.forEach((a) => activeDays.add(new Date(a.usedAt).toISOString().slice(0, 10)));

    return {
      chaptersRead: uniqueChapters.size,
      versesHighlighted: highlightsInWeek.length,
      notesWritten: notesInWeek.length,
      streakDaysThisWeek: activeDays.size,
      aiInteractions: aiUsage.length,
      weekStart: getMondayOfWeek(new Date()).toISOString().slice(0, 10),
    };
  },
});

export const recordChapterRead = mutation({
  args: {
    bookId: v.string(),
    chapterNumber: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const { startMs, endMs } = getWeekBounds();
    const existing = await ctx.db
      .query("chapterReads")
      .withIndex("by_userId_readAt", (q) =>
        q.eq("userId", userId).gte("readAt", startMs).lte("readAt", endMs),
      )
      .collect();
    const alreadyRead = existing.some(
      (r) => r.bookId === args.bookId && r.chapterNumber === args.chapterNumber,
    );
    if (alreadyRead) return null;

    return await ctx.db.insert("chapterReads", {
      userId,
      bookId: args.bookId,
      chapterNumber: args.chapterNumber,
      readAt: Date.now(),
    });
  },
});
