import { internalMutation, internalQuery, query } from "./_generated/server";
import { v } from "convex/values";

export const getTextConfig = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("textConfig").first();
  },
});

export const getTextConfigInternal = internalQuery({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("textConfig").first();
  },
});

export const listBooks = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("books").withIndex("by_orderIndex").collect();
  },
});

export const getBook = query({
  args: { bookId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("books")
      .withIndex("by_bookId", (q) => q.eq("bookId", args.bookId))
      .first();
  },
});

export const getBookInternal = internalQuery({
  args: { bookId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("books")
      .withIndex("by_bookId", (q) => q.eq("bookId", args.bookId))
      .first();
  },
});

export const listChapters = query({
  args: { bookId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("chapters")
      .withIndex("by_bookId_chapterNumber", (q) => q.eq("bookId", args.bookId))
      .collect();
  },
});

export const getChapter = query({
  args: { bookId: v.string(), chapterNumber: v.number() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("chapters")
      .withIndex("by_bookId_chapterNumber", (q) =>
        q.eq("bookId", args.bookId).eq("chapterNumber", args.chapterNumber),
      )
      .first();
  },
});

export const listVerses = query({
  args: { bookId: v.string(), chapterNumber: v.number() },
  handler: async (ctx, args) => {
    const verses = await ctx.db
      .query("verses")
      .withIndex("by_bookId_chapter", (q) =>
        q.eq("bookId", args.bookId).eq("chapterNumber", args.chapterNumber),
      )
      .collect();
    return verses.sort((a, b) => a.verseNumber - b.verseNumber);
  },
});

export const getVerse = query({
  args: { bookId: v.string(), chapterNumber: v.number(), verseNumber: v.number() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("verses")
      .withIndex("by_bookId_chapter_verse", (q) =>
        q
          .eq("bookId", args.bookId)
          .eq("chapterNumber", args.chapterNumber)
          .eq("verseNumber", args.verseNumber),
      )
      .first();
  },
});

export const getDailyVerse = query({
  args: { date: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const date = args.date ?? new Date().toISOString().slice(0, 10);
    return await ctx.db
      .query("dailyVerses")
      .withIndex("by_date", (q) => q.eq("date", date))
      .first();
  },
});

/** Seed helpers — call from internalAction (e.g. seed/importContent.ts) */
export const insertTextConfigInternal = internalMutation({
  args: {
    textName: v.string(),
    language: v.string(),
    structureType: v.string(),
    rtlLanguage: v.boolean(),
    version: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db.query("textConfig").first();
    if (existing) return;
    await ctx.db.insert("textConfig", {
      textName: args.textName,
      language: args.language,
      structureType: args.structureType,
      rtlLanguage: args.rtlLanguage,
      version: args.version,
    });
  },
});

export const insertBookInternal = internalMutation({
  args: {
    bookId: v.string(),
    name: v.string(),
    shortName: v.string(),
    orderIndex: v.number(),
    chapterCount: v.number(),
    division: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("books", args);
  },
});

export const insertChapterInternal = internalMutation({
  args: {
    bookId: v.string(),
    chapterNumber: v.number(),
    verseCount: v.number(),
    title: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("chapters", args);
  },
});

export const insertVersesInternal = internalMutation({
  args: {
    verses: v.array(
      v.object({
        bookId: v.string(),
        chapterNumber: v.number(),
        verseNumber: v.number(),
        text: v.string(),
        sectionTitle: v.optional(v.string()),
      })
    ),
  },
  handler: async (ctx, args) => {
    for (const verse of args.verses) {
      await ctx.db.insert("verses", verse);
    }
  },
});
