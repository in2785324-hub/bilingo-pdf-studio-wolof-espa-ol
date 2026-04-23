import { action } from "./_generated/server";
import { v } from "convex/values";
const CHAT_MODEL = "google/gemini-2.5-flash-lite";
export const translateVerses = action({
  args: {
    verses: v.array(v.object({ verseNumber: v.number(), text: v.string() })),
    targetLanguage: v.union(v.literal("Wolof"), v.literal("Spanish")),
  },
  handler: async (ctx, args) => {
    const apiKey = process.env.ANDROMO_AI_API_KEY;
    if (!apiKey) {
      throw new Error("AI integration not configured. Please set up using 'add_ai_tool'.");
    }
    const systemPrompt = `You are an expert translator specialized in sacred and spiritual texts. 
    Translate the following verses into ${args.targetLanguage}. 
    Return ONLY a strict JSON array of strings containing the translations, maintaining the exact order.
    Do not include verse numbers in the strings.
    Example output: ["Translation 1", "Translation 2"]`;
    const userPrompt = JSON.stringify(args.verses.map(v => v.text));
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
        "HTTP-Referer": process.env.CONVEX_SITE_URL || "",
        "X-Title": "Bilingo PDF Studio",
      },
      body: JSON.stringify({
        model: CHAT_MODEL,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        response_format: { type: "json_object" },
      }),
    });
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`AI Translation failed: ${errorText}`);
    }
    const data = await response.json();
    let content = data.choices?.[0]?.message?.content?.trim() || "[]";
    // Sanitize markdown if present
    if (content.startsWith("```")) {
      content = content.replace(/```json|```/g, "").trim();
    }
    try {
      const parsed = JSON.parse(content);
      // Handle cases where the model might wrap the array in an object
      if (Array.isArray(parsed)) return parsed;
      if (parsed.translations && Array.isArray(parsed.translations)) return parsed.translations;
      return [];
    } catch (e) {
      console.error("Failed to parse AI response as JSON", content);
      throw new Error("Invalid translation format received from AI.");
    }
  },
});