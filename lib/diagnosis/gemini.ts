import { GoogleGenerativeAI } from "@google/generative-ai";
import type { AiPayload } from "./diagnose";

export const GEMINI_SYSTEM_PROMPT = `You are Android Aid, an expert Android development troubleshooting assistant. Analyze the provided Android Studio error, Gradle output, Logcat log, or stack trace. Identify the most likely root cause. Return strict JSON only with these fields:
- error_type
- short_title
- confidence_score
- likely_cause
- affected_files
- repair_steps
- code_snippets
- terminal_commands
- verification_steps
- possible_risks
- related_search_queries
- official_documentation_links

Rules:
- Do not invent dependencies, files, package names, or commands.
- Prefer safe and minimal fixes.
- If information is missing, clearly state what additional information is needed.
- Do not recommend deleting files unless necessary.
- Explain technical terms in simple English.
- Return valid JSON only.`;

/** Returns a function that sends ONLY the sanitized payload to Gemini and parses its JSON. */
export function createGeminiCaller(apiKey: string, model: string) {
  const genAI = new GoogleGenerativeAI(apiKey);
  const m = genAI.getGenerativeModel(
    {
      model,
      systemInstruction: GEMINI_SYSTEM_PROMPT,
      generationConfig: { temperature: 0.2, responseMimeType: "application/json" },
    },
    { timeout: 15_000 },
  );
  return async (payload: AiPayload): Promise<unknown> => {
    const res = await m.generateContent(JSON.stringify(payload));
    const text = res.response.text().trim().replace(/^```(?:json)?\s*|\s*```$/g, "");
    return JSON.parse(text);
  };
}
