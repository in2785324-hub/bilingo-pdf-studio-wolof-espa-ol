import { action } from "./_generated/server";
import { v } from "convex/values";
import { makeFunctionReference } from "convex/server";
import type { Doc, Id } from "./_generated/dataModel";

const CHAT_MODEL = "google/gemini-2.5-flash-lite";

const buildTextName = (textConfig: { textName: string } | null) =>
  textConfig?.textName ?? "religious text";

const getTextConfigRef = makeFunctionReference<
  "query",
  Record<string, never>,
  Doc<"textConfig"> | null
>("content:getTextConfig");

const searchVersesByKeywordsRef = makeFunctionReference<
  "query",
  { keywords: string[]; limit?: number },
  Doc<"verses">[]
>("searchQueries:searchVersesByKeywords");

const logAiUsageRef = makeFunctionReference<
  "mutation",
  { featureType: string; anonymousId?: string },
  Id<"aiUsage"> | null
>("aiUsage:logAiUsage");

function buildSearchPrompt(textName: string) {
  return `You are a search assistant for ${textName}. Given a user's query (in any language), extract 3-5 keywords that would help find relevant passages.\n\nReturn ONLY a JSON array of keywords, nothing else. Example: ["love", "heart", "neighbor"]\n\nFocus on:\n- Core spiritual concepts\n- Synonyms and related terms\n- Words that appear in ${textName}`;
}

async function callOpenRouter(payload: Record<string, unknown>): Promise<string> {
  const apiKey = process.env.ANDROMO_AI_API_KEY;
  if (!apiKey) {
    throw new Error("AI integration not configured. Set up using 'add_ai_tool'.");
  }
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
      "HTTP-Referer": process.env.CONVEX_SITE_URL || "",
      "X-Title": "Religious Text App",
    },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || "AI request failed.");
  }
  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = data.choices?.[0]?.message?.content?.trim();
  if (!content) {
    throw new Error("No response from AI model.");
  }
  return content;
}

// Search queries live in convex/searchQueries.ts to avoid API cycles.

export const extractKeywords = action({
  args: { query: v.string(), language: v.string() },
  handler: async (ctx, args) => {
    const textConfig = await ctx.runQuery(getTextConfigRef, {});
    const textName = buildTextName(textConfig);
    const systemPrompt = buildSearchPrompt(textName);

    const content = await callOpenRouter({
      model: CHAT_MODEL,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: args.query },
      ],
      max_tokens: 400,
      temperature: 0.3,
      language: args.language,
    });

    try {
      const parsed = JSON.parse(content);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter((item) => typeof item === "string");
    } catch {
      return [];
    }
  },
});

export const semanticSearch = action({
  args: {
    query: v.string(),
    language: v.string(),
    anonymousId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const textConfig = await ctx.runQuery(getTextConfigRef, {});
    const textName = buildTextName(textConfig);
    const systemPrompt = buildSearchPrompt(textName);
    let keywords: string[] = [];
    try {
      const content = await callOpenRouter({
        model: CHAT_MODEL,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: args.query },
        ],
        max_tokens: 400,
        temperature: 0.3,
        language: args.language,
      });
      const parsed = JSON.parse(content);
      if (Array.isArray(parsed)) {
        keywords = parsed.filter((item) => typeof item === "string");
      }
    } catch {
      keywords = [];
    }
    const cleaned = keywords.length > 0 ? keywords : [args.query];
    const results = await ctx.runQuery(searchVersesByKeywordsRef, {
      keywords: cleaned,
      limit: 30,
    });
    await ctx.runMutation(logAiUsageRef, {
      featureType: "search",
      anonymousId: args.anonymousId,
    });
    return { keywords: cleaned, results };
  },
});
