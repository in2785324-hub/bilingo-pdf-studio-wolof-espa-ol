#!/usr/bin/env bun
/**
 * Fetches content from URL and feeds Convex seed. Agent runs:
 *   bun run import:content -- <sourceBaseUrl> [textName] [--quick]
 * --quick: only first 3 chapters of first book (fast demo)
 */
const args = process.argv.slice(2).filter((a) => a !== "--quick");
const quick = process.argv.includes("--quick");
const [sourceBaseUrl, textName = "Holy Bible"] = args;
if (!sourceBaseUrl) {
	console.error("Usage: bun run import:content -- <sourceBaseUrl> [textName] [--quick]");
	process.exit(1);
}

const baseUrl = sourceBaseUrl.replace(/\/$/, "");
const booksRes = await fetch(`${baseUrl}/Books.json`);
if (!booksRes.ok) {
	console.error(`Failed to fetch Books.json: ${booksRes.status}`);
	process.exit(1);
}
const bookNames: string[] = await booksRes.json();

// Insert textConfig
await convexRun("seed/importContent:insertTextConfig", {
	textName,
	language: "en",
	structureType: "book-chapter-verse",
	rtlLanguage: false,
});

const maxBooks = quick ? 1 : bookNames.length;
const maxChapters = quick ? 3 : undefined;

for (let i = 0; i < maxBooks; i++) {
	const name = bookNames[i];
	const bookSlug = name.toLowerCase().replace(/\s+/g, "");
	const fileSlug = name.replace(/\s+/g, "");

	const res = await fetch(`${baseUrl}/${fileSlug}.json`);
	if (!res.ok) continue;

	const bookData = (await res.json()) as {
		book: string;
		chapters: Array<{ chapter: string; verses: Array<{ verse: string; text: string }> }>;
	};

	const chapters = maxChapters
		? bookData.chapters.slice(0, maxChapters)
		: bookData.chapters;

	const book = {
		bookId: bookSlug,
		name: bookData.book,
		shortName: bookData.book.substring(0, 3),
		orderIndex: i,
		chapters: chapters.map((ch, cIdx) => ({
			chapterNumber: cIdx + 1,
			verses: ch.verses.map((v, vIdx) => ({
				verseNumber: vIdx + 1,
				text: v.text,
			})),
		})),
	};

	await convexRun("seed/importContent:importBook", { book });
	console.log(`Imported ${bookData.book}${maxChapters ? ` (${maxChapters} chapters)` : ""}`);
}

console.log("Import complete");

async function convexRun(fn: string, args: object): Promise<void> {
	const proc = Bun.spawn(["bunx", "convex", "run", fn, JSON.stringify(args)], {
		stdout: "inherit",
		stderr: "inherit",
		cwd: new URL("..", import.meta.url).pathname,
	});
	const code = await proc.exited;
	if (code !== 0) throw new Error(`convex run exited ${code}`);
}
