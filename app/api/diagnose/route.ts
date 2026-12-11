import { NextResponse } from "next/server";
import { z } from "zod";
import type { ApiErrorBody, DiagnoseResponse } from "@/lib/api-types";
import { diagnose } from "@/lib/diagnosis/diagnose";
import { createGeminiCaller } from "@/lib/diagnosis/gemini";
import { loadKnownErrors } from "@/lib/diagnosis/load-errors";
import { EnvironmentSchema } from "@/lib/diagnosis/types";
import { getServerEnv } from "@/lib/env";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BodySchema = z.object({
  input: z.string().trim().min(5, "Paste at least a few words of the error.").max(100_000, "Input is too long (max 100,000 characters)."),
  environment: EnvironmentSchema.optional(),
});

const fail = (status: number, error: string, extra?: { details?: unknown; retryAfter?: number }) =>
  NextResponse.json<ApiErrorBody>(
    { error, details: extra?.details },
    { status, headers: extra?.retryAfter ? { "Retry-After": String(extra.retryAfter) } : undefined },
  );

export async function POST(req: Request) {
  try {
    const ip = clientIp(req);
    const limit = rateLimit(`diagnose:${ip}`, 15, 60_000);
    if (!limit.ok) return fail(429, `Too many requests. Try again in ${limit.retryAfter}s.`, { retryAfter: limit.retryAfter });

    let json: unknown;
    try {
      json = await req.json();
    } catch {
      return fail(400, "Request body must be valid JSON.");
    }
    const parsed = BodySchema.safeParse(json);
    if (!parsed.success) {
      return fail(400, parsed.error.issues[0]?.message ?? "Invalid request.", { details: parsed.error.flatten() });
    }

    const loaded = await loadKnownErrors();
    const serverEnv = getServerEnv();
    let notice: string | undefined;

    const gemini = serverEnv.GEMINI_API_KEY ? createGeminiCaller(serverEnv.GEMINI_API_KEY, serverEnv.GEMINI_MODEL) : null;
    const callAi = gemini
      ? async (payload: Parameters<typeof gemini>[0]) => {
          const ai = rateLimit(`ai:${ip}`, 8, 10 * 60_000);
          if (!ai.ok) {
            notice = "AI analysis is limited right now, so only database matching was used.";
            throw new Error("ai rate limited");
          }
          return gemini(payload);
        }
      : undefined;

    const outcome = await diagnose(parsed.data.input, parsed.data.environment ?? {}, { errors: loaded.errors, callAi });
    const { result } = outcome;
    if (result.source === "insufficient" && !gemini) notice = "AI fallback is not configured on this server.";

    const related = result.related_slugs.flatMap((slug) => {
      const e = loaded.errors.find((k) => k.slug === slug);
      return e ? [{ slug: e.slug, title: e.title }] : [];
    });

    let id: string | null = null;
    try {
      const supabase = createClient();
      const { data: auth } = await supabase.auth.getUser();
      if (auth.user) {
        const ref = result.matched_slug ? loaded.refs.get(result.matched_slug) : undefined;
        const { data, error } = await supabase
          .from("diagnoses")
          .insert({
            user_id: auth.user.id,
            input_type: outcome.signals.category,
            raw_input: null, // only the sanitized text is stored
            sanitized_input: outcome.sanitized,
            detected_error_id: ref?.errorId ?? null,
            selected_fix_id: ref?.fixId ?? null,
            ai_response: result.source === "ai" ? result : null,
            result,
            confidence_score: result.confidence_score,
            status: result.source === "insufficient" ? "needs_context" : "completed",
          })
          .select("id")
          .single();
        if (error) console.error("diagnosis insert failed:", error.code);
        else id = data.id as string;
      }
    } catch {
      // Supabase unavailable: the user still gets the result, just not saved.
    }

    return NextResponse.json<DiagnoseResponse>({
      id, saved: id !== null, result, related, redactions: outcome.redactions, notice,
    });
  } catch (err) {
    console.error("diagnose failed:", err instanceof Error ? err.name : "unknown");
    return fail(500, "Something went wrong while analyzing the error. Please try again.");
  }
}
