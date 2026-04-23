/**
 * Content import — receives structured data, inserts into DB. No fetch, no URLs.
 * Call from scripts/import-content.ts which fetches and passes data.
 */
import { action } from "../_generated/server";
import { v } from "convex/values";
import { internal } from "../_generated/api";

const verseSchema = v.object({
	verseNumber: v.number(),
	text: v.string(),
});

const chapterSchema = v.object({
	chapterNumber: v.number(),
	verses: v.array(verseSchema),
});

const bookSchema = v.object({
	bookId: v.string(),
	name: v.string(),
	shortName: v.string(),
	orderIndex: v.number(),
	chapters: v.array(chapterSchema),
});

export const insertTextConfig = action({
	args: {
		textName: v.string(),
		language: v.optional(v.string()),
		structureType: v.optional(v.string()),
		rtlLanguage: v.optional(v.boolean()),
		version: v.optional(v.string()),
	},
	handler: async (ctx, args) => {
		await ctx.runMutation(internal.content.insertTextConfigInternal, {
			textName: args.textName,
			language: args.language ?? "en",
			structureType: args.structureType ?? "book-chapter-verse",
			rtlLanguage: args.rtlLanguage ?? false,
			version: args.version,
		});
	},
});

export const importBook = action({
	args: {
		book: bookSchema,
	},
	handler: async (ctx, args) => {
		const { bookId, name, shortName, orderIndex, chapters } = args.book;

		await ctx.runMutation(internal.content.insertBookInternal, {
			bookId,
			name,
			shortName,
			orderIndex,
			chapterCount: chapters.length,
		});

		for (const ch of chapters) {
			await ctx.runMutation(internal.content.insertChapterInternal, {
				bookId,
				chapterNumber: ch.chapterNumber,
				verseCount: ch.verses.length,
			});

			const verses = ch.verses.map((ver) => ({
				bookId,
				chapterNumber: ch.chapterNumber,
				verseNumber: ver.verseNumber,
				text: ver.text,
			}));

			for (let i = 0; i < verses.length; i += 100) {
				const batch = verses.slice(i, i + 100);
				await ctx.runMutation(internal.content.insertVersesInternal, { verses: batch });
			}
		}
	},
});

const KJV_GENESIS =
	"https://raw.githubusercontent.com/aruljohn/Bible-kjv/master/Genesis.json";

/** Bootstrap: few chapters for dev. Runs in dev script. */
export const seedBible = action({
	args: {},
	handler: async (ctx) => {
		const existing = await ctx.runQuery(internal.content.getBookInternal, { bookId: "genesis" });
		if (existing) return;

		const res = await fetch(KJV_GENESIS);
		if (!res.ok) throw new Error(`Failed to fetch Genesis: ${res.status}`);
		const data = (await res.json()) as {
			book: string;
			chapters: Array<{ chapter: string; verses: Array<{ verse: string; text: string }> }>;
		};

		await ctx.runMutation(internal.content.insertTextConfigInternal, {
			textName: "Holy Bible",
			language: "en",
			structureType: "book-chapter-verse",
			rtlLanguage: false,
			version: "KJV",
		});

		const chapters = data.chapters.slice(0, 3);
		await ctx.runMutation(internal.content.insertBookInternal, {
			bookId: "genesis",
			name: data.book,
			shortName: data.book.substring(0, 3),
			orderIndex: 0,
			chapterCount: chapters.length,
		});

		for (let cIdx = 0; cIdx < chapters.length; cIdx++) {
			const ch = chapters[cIdx];
			const chapterNumber = cIdx + 1;
			await ctx.runMutation(internal.content.insertChapterInternal, {
				bookId: "genesis",
				chapterNumber,
				verseCount: ch.verses.length,
			});

			const verses = ch.verses.map((v, vIdx) => ({
				bookId: "genesis",
				chapterNumber,
				verseNumber: vIdx + 1,
				text: v.text,
			}));

			for (let i = 0; i < verses.length; i += 100) {
				const batch = verses.slice(i, i + 100);
				await ctx.runMutation(internal.content.insertVersesInternal, { verses: batch });
			}
		}
	},
});

/** Bootstrap: sample reading plan. Runs in dev script. */
export const seedReadingPlans = action({
	args: {},
	handler: async (ctx) => {
		const hasConfig = await ctx.runQuery(internal.content.getTextConfigInternal, {});
		if (!hasConfig) return;
		const hasPlan = await ctx.runQuery(internal.readingPlans.hasAnyPlanInternal, {});
		if (hasPlan) return;

		const planId = "genesis-7days";

		await ctx.runMutation(internal.readingPlans.insertReadingPlanInternal, {
			planId,
			name: "Genesis in 7 Days",
			description: "Read through the first book of the Bible in one week.",
			durationDays: 7,
			category: "bible",
			isActive: true,
		});

		const days = [
			{ day: 1, title: "Day 1: Creation", readings: [{ bookId: "genesis", chapterNumber: 1 }] },
			{ day: 2, title: "Day 2: Fall", readings: [{ bookId: "genesis", chapterNumber: 2 }, { bookId: "genesis", chapterNumber: 3 }] },
			{ day: 3, title: "Day 3: Cain and Abel", readings: [{ bookId: "genesis", chapterNumber: 4 }] },
			{ day: 4, title: "Day 4: Noah", readings: [{ bookId: "genesis", chapterNumber: 6 }, { bookId: "genesis", chapterNumber: 7 }] },
			{ day: 5, title: "Day 5: Flood", readings: [{ bookId: "genesis", chapterNumber: 8 }, { bookId: "genesis", chapterNumber: 9 }] },
			{ day: 6, title: "Day 6: Abraham", readings: [{ bookId: "genesis", chapterNumber: 12 }, { bookId: "genesis", chapterNumber: 15 }] },
			{ day: 7, title: "Day 7: Covenant", readings: [{ bookId: "genesis", chapterNumber: 17 }] },
		];

		for (const d of days) {
			await ctx.runMutation(internal.readingPlans.insertPlanDayInternal, {
				planId,
				dayNumber: d.day,
				title: d.title,
				readings: d.readings.map((r) => ({
					bookId: r.bookId,
					chapterNumber: r.chapterNumber,
					startVerse: undefined,
					endVerse: undefined,
				})),
			});
		}
	},
});
