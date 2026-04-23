import { action } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { makeFunctionReference } from "convex/server";
import type { Doc, Id } from "./_generated/dataModel";

const CHAT_MODEL = "google/gemini-2.5-flash-lite";
const getMonthKey = () => new Date().toISOString().slice(0, 7);

const getUsageCountRef = makeFunctionReference<
  "query",
  { featureType: string; month?: string; anonymousId?: string },
  number
>("aiUsage:getUsageCount");

const logAiUsageRef = makeFunctionReference<
  "mutation",
  { featureType: string; anonymousId?: string },
  Id<"aiUsage"> | null
>("aiUsage:logAiUsage");

const getTextConfigRef = makeFunctionReference<
  "query",
  Record<string, never>,
  Doc<"textConfig"> | null
>("content:getTextConfig");

const listChatMessagesRef = makeFunctionReference<
  "query",
  { threadId: Id<"chatThreads"> },
  Doc<"chatMessages">[]
>("chat:listChatMessages");

const createChatThreadRef = makeFunctionReference<
  "mutation",
  { title: string; systemPrompt: string; model?: string },
  Id<"chatThreads">
>("chat:createChatThread");

const appendChatMessageRef = makeFunctionReference<
  "mutation",
  { threadId: Id<"chatThreads">; role: "user" | "assistant"; content: string },
  boolean
>("chat:appendChatMessage");

const saveReflectionRef = makeFunctionReference<
  "mutation",
  { spiritualGoal: string; reflection: string; verseReference: string; verseText: string },
  Id<"reflections"> | null
>("reflections:saveReflection");

const buildTextName = (textConfig: { textName: string } | null) =>
  textConfig?.textName ?? "religious text";

function buildChatPrompt(textName: string) {
  return `You are a wise and kind spiritual coach specializing in ${textName}. Your mission is to help people understand ${textName} and apply its teachings in their daily lives.\n\nGuidelines:\n- Respond based on ${textName}\n- Quote relevant passages when appropriate (with full reference)\n- Maintain a compassionate tone\n- Concise but complete answers (2-3 paragraphs maximum)\n- If the question is unrelated, gently redirect towards spiritual topics\n- Use paragraphs separated by blank lines for better readability`;
}

function buildReflectionPrompt(textName: string) {
  return `You are a wise and compassionate spiritual counselor specializing in ${textName}. Your task is to generate deep, personalized spiritual reflections.\n\nGenerate a reflection of 3-4 paragraphs that:\n1. Includes 1-2 relevant passages from ${textName} (with full reference)\n2. Offers spiritual perspective on the topic\n3. Provides words of encouragement and hope\n4. Ends with a brief prayer or meditation\n\nWrite in a warm and accessible tone. Use paragraphs separated by blank lines.`;
}

function buildExplanationPrompt(textName: string) {
  return `You are an expert scholar of ${textName}. Your task is to explain passages in a clear and accessible way.\n\nFor each passage, provide:\n1. Historical context: Brief context of the passage and its era\n2. Theological/spiritual meaning: What this passage teaches about faith or spiritual life\n3. Practical application: How we can apply this teaching in our daily lives\n\nKeep your explanation concise (2-3 paragraphs). Use a warm tone.`;
}

async function callOpenRouter(
  payload: Record<string, unknown>,
): Promise<{ content: string } | { error: string }> {
  const apiKey = process.env.ANDROMO_AI_API_KEY;
  if (!apiKey) {
    return { error: "AI integration not configured. Set up using 'add_ai_tool'." };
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
    return { error: text || "AI request failed." };
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = data.choices?.[0]?.message?.content?.trim();
  if (!content) {
    return { error: "No response from AI model." };
  }
  return { content };
}

// Usage tracking lives in convex/aiUsage.ts to avoid API cycles.

export const sendChatMessage = action({
  args: {
    message: v.string(),
    language: v.string(),
    threadId: v.optional(v.id("chatThreads")),
    anonymousId: v.optional(v.string()),
    isPremium: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    const usageCount = await ctx.runQuery(getUsageCountRef, {
      featureType: "chat",
      month: getMonthKey(),
      anonymousId: args.anonymousId,
    });
    const limit = 5;
    if (!args.isPremium && usageCount >= limit) {
      throw new Error("AI usage limit reached.");
    }

    const textConfig = await ctx.runQuery(getTextConfigRef, {});
    const textName = buildTextName(textConfig);
    const systemPrompt = buildChatPrompt(textName);

    const history: Doc<"chatMessages">[] = userId && args.threadId
      ? await ctx.runQuery(listChatMessagesRef, { threadId: args.threadId })
      : [];
    const messages: Array<{ role: string; content: string }> = [
      { role: "system", content: systemPrompt },
      ...history.map((item) => ({ role: item.role, content: item.content })),
      { role: "user", content: args.message },
    ];

    const response = await callOpenRouter({
      model: CHAT_MODEL,
      messages,
      max_tokens: 1000,
      temperature: 0.7,
      top_p: 0.9,
      language: args.language,
    });

    if ("error" in response) {
      throw new Error(response.error);
    }

    let threadId = args.threadId ?? null;
    if (userId && !threadId) {
      threadId = await ctx.runMutation(createChatThreadRef, {
        title: args.message.slice(0, 48) || "New chat",
        systemPrompt,
        model: CHAT_MODEL,
      });
    }

    if (userId && threadId) {
      await ctx.runMutation(appendChatMessageRef, {
        threadId,
        role: "user",
        content: args.message,
      });
      await ctx.runMutation(appendChatMessageRef, {
        threadId,
        role: "assistant",
        content: response.content,
      });
    }

    await ctx.runMutation(logAiUsageRef, {
      featureType: "chat",
      anonymousId: args.anonymousId,
    });

    return { reply: response.content, threadId };
  },
});

export const generateReflection = action({
  args: {
    spiritualGoal: v.string(),
    verseReference: v.optional(v.string()),
    verseText: v.optional(v.string()),
    language: v.string(),
    anonymousId: v.optional(v.string()),
    isPremium: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const usageCount = await ctx.runQuery(getUsageCountRef, {
      featureType: "reflection",
      month: getMonthKey(),
      anonymousId: args.anonymousId,
    });
    const limit = 5;
    if (!args.isPremium && usageCount >= limit) {
      throw new Error("AI usage limit reached.");
    }

    const textConfig = await ctx.runQuery(getTextConfigRef, {});
    const textName = buildTextName(textConfig);
    const systemPrompt = buildReflectionPrompt(textName);
    const prompt = `Goal: ${args.spiritualGoal}\n${args.verseReference ? `Passage: ${args.verseReference}` : ""}`.trim();

    const response = await callOpenRouter({
      model: CHAT_MODEL,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: prompt },
      ],
      max_tokens: 1200,
      temperature: 0.7,
      top_p: 0.9,
      language: args.language,
    });

    if ("error" in response) {
      throw new Error(response.error);
    }

    await ctx.runMutation(logAiUsageRef, {
      featureType: "reflection",
      anonymousId: args.anonymousId,
    });

    if (args.verseReference && args.verseText) {
      await ctx.runMutation(saveReflectionRef, {
        spiritualGoal: args.spiritualGoal,
        reflection: response.content,
        verseReference: args.verseReference,
        verseText: args.verseText,
      });
    }

    return { reflection: response.content };
  },
});

export const explainPassage = action({
  args: {
    verseReference: v.string(),
    verseText: v.string(),
    language: v.string(),
    anonymousId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const textConfig = await ctx.runQuery(getTextConfigRef, {});
    const textName = buildTextName(textConfig);
    const systemPrompt = buildExplanationPrompt(textName);
    const prompt = `Passage: ${args.verseReference}\nText: ${args.verseText}`;

    const response = await callOpenRouter({
      model: CHAT_MODEL,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: prompt },
      ],
      max_tokens: 900,
      temperature: 0.6,
      language: args.language,
    });

    if ("error" in response) {
      throw new Error(response.error);
    }

    await ctx.runMutation(logAiUsageRef, {
      featureType: "explanation",
      anonymousId: args.anonymousId,
    });

    return { explanation: response.content };
  },
});
