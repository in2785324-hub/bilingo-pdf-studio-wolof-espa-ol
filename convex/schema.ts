import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";
const applicationTables = {
  files: defineTable({
    userId: v.id("users"),
    storageId: v.id("_storage"),
    filename: v.string(),
    mimeType: v.string(),
    size: v.number(),
    description: v.optional(v.string()),
    uploadedAt: v.number(),
  })
    .index("by_userId_uploadedAt", ["userId", "uploadedAt"])
    .index("by_userId_storageId", ["userId", "storageId"]),
  textConfig: defineTable({
    textName: v.string(),
    language: v.string(),
    version: v.optional(v.string()),
    structureType: v.string(),
    rtlLanguage: v.boolean(),
  }),
  books: defineTable({
    bookId: v.string(),
    name: v.string(),
    shortName: v.string(),
    orderIndex: v.number(),
    division: v.optional(v.string()),
    chapterCount: v.number(),
  })
    .index("by_orderIndex", ["orderIndex"])
    .index("by_bookId", ["bookId"]),
  chapters: defineTable({
    bookId: v.string(),
    chapterNumber: v.number(),
    title: v.optional(v.string()),
    verseCount: v.number(),
  }).index("by_bookId_chapterNumber", ["bookId", "chapterNumber"]),
  verses: defineTable({
    bookId: v.string(),
    chapterNumber: v.number(),
    verseNumber: v.number(),
    text: v.string(),
    sectionTitle: v.optional(v.string()),
    footnotes: v.optional(v.array(v.string())),
  })
    .index("by_bookId_chapter_verse", ["bookId", "chapterNumber", "verseNumber"])
    .index("by_bookId_chapter", ["bookId", "chapterNumber"])
    .searchIndex("search_text", { searchField: "text" }),
  highlights: defineTable({
    userId: v.id("users"),
    bookId: v.string(),
    chapterNumber: v.number(),
    verseNumber: v.number(),
    color: v.string(),
    createdAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_userId_bookId_chapter", ["userId", "bookId", "chapterNumber"]),
  bookmarks: defineTable({
    userId: v.id("users"),
    bookId: v.string(),
    chapterNumber: v.number(),
    verseNumber: v.number(),
    verseText: v.string(),
    note: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_userId_createdAt", ["userId", "createdAt"]),
  notes: defineTable({
    userId: v.id("users"),
    bookId: v.string(),
    chapterNumber: v.number(),
    verseNumber: v.number(),
    content: v.string(),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_userId", ["userId"]),
  readingStreaks: defineTable({
    userId: v.id("users"),
    currentStreak: v.number(),
    bestStreak: v.number(),
    lastReadDate: v.string(),
    milestonesReached: v.array(v.number()),
  }).index("by_userId", ["userId"]),
  userPreferences: defineTable({
    userId: v.id("users"),
    language: v.string(),
    theme: v.union(v.literal("light"), v.literal("dark"), v.literal("system")),
    fontSize: v.number(),
    spiritualGoals: v.array(v.string()),
    notificationsEnabled: v.boolean(),
  }).index("by_userId", ["userId"]),
  chatThreads: defineTable({
    userId: v.id("users"),
    title: v.string(),
    systemPrompt: v.string(),
    model: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_userId_updatedAt", ["userId", "updatedAt"]),
  chatMessages: defineTable({
    threadId: v.id("chatThreads"),
    role: v.union(v.literal("user"), v.literal("assistant")),
    content: v.string(),
    createdAt: v.number(),
  })
    .index("by_threadId", ["threadId"])
    .index("by_threadId_createdAt", ["threadId", "createdAt"]),
  reflections: defineTable({
    userId: v.id("users"),
    verseReference: v.string(),
    verseText: v.string(),
    spiritualGoal: v.string(),
    reflection: v.string(),
    createdAt: v.number(),
  }).index("by_userId", ["userId"]),
  aiUsage: defineTable({
    userId: v.optional(v.id("users")),
    anonymousId: v.optional(v.string()),
    featureType: v.string(),
    usedAt: v.number(),
    month: v.string(),
  })
    .index("by_userId_month_feature", ["userId", "month", "featureType"])
    .index("by_userId_usedAt", ["userId", "usedAt"])
    .index("by_anonymousId_month_feature", ["anonymousId", "month", "featureType"]),
  readingPlans: defineTable({
    planId: v.string(),
    name: v.string(),
    description: v.string(),
    durationDays: v.number(),
    category: v.string(),
    coverImage: v.optional(v.string()),
    isActive: v.boolean(),
  })
    .index("by_planId", ["planId"])
    .index("by_category", ["category"]),
  planDays: defineTable({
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
  }).index("by_planId_day", ["planId", "dayNumber"]),
  userPlanProgress: defineTable({
    userId: v.id("users"),
    planId: v.string(),
    currentDay: v.number(),
    completedDays: v.array(v.number()),
    startedAt: v.number(),
    completedAt: v.optional(v.number()),
  })
    .index("by_userId", ["userId"])
    .index("by_userId_planId", ["userId", "planId"]),
  quizzes: defineTable({
    quizId: v.string(),
    planId: v.optional(v.string()),
    dayNumber: v.optional(v.number()),
    title: v.string(),
    questions: v.array(
      v.object({
        question: v.string(),
        options: v.array(v.string()),
        correctIndex: v.number(),
        explanation: v.optional(v.string()),
        type: v.string(),
      }),
    ),
  })
    .index("by_quizId", ["quizId"])
    .index("by_planId_day", ["planId", "dayNumber"]),
  quizResults: defineTable({
    userId: v.id("users"),
    quizId: v.string(),
    score: v.number(),
    total: v.number(),
    completedAt: v.number(),
  }).index("by_userId", ["userId"]),
  dailyVerses: defineTable({
    date: v.string(),
    bookId: v.string(),
    chapterNumber: v.number(),
    verseNumber: v.number(),
    verseText: v.string(),
  }).index("by_date", ["date"]),
  chapterReads: defineTable({
    userId: v.id("users"),
    bookId: v.string(),
    chapterNumber: v.number(),
    readAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_userId_readAt", ["userId", "readAt"]),
  savedDocuments: defineTable({
    userId: v.id("users"),
    title: v.string(),
    bookId: v.string(),
    chapterNumber: v.number(),
    targetLanguage: v.union(v.literal("Wolof"), v.literal("Spanish")),
    layoutType: v.string(),
    fontSize: v.string(),
    translations: v.array(v.string()),
    createdAt: v.number(),
  }).index("by_userId", ["userId"]),
};
export default defineSchema({
  ...authTables,
  ...applicationTables,
});