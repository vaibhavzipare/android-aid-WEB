import { extractSignals, type Signals } from "./extract";
import { rankKnown } from "./match";
import { sanitizeLog } from "./sanitize";
import {
  AiResponseSchema,
  CATEGORY_LABELS,
  type DiagnosisResult,
  type Environment,
  type KnownError,
} from "./types";

export const RULE_THRESHOLD = 0.7;
const AI_MAX_CHARS = 3500;

export interface AiPayload {
  error_category_guess: string;
  error_text: string;
  stack_frames: string[];
  environment: Environment;
}

export interface DiagnoseDeps {
  errors: KnownError[];
  /** Calls the LLM with a sanitized payload; omit to disable the AI fallback. */
  callAi?: (payload: AiPayload) => Promise<unknown>;
}

export interface DiagnoseOutcome {
  result: DiagnosisResult;
  sanitized: string;
  signals: Signals;
  ruleScore: number;
  usedAi: boolean;
  redactions: number;
  truncated: boolean;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

function fromKnown(k: KnownError, score: number, related: string[], signals: Signals): DiagnosisResult {
  return {
    error_type: CATEGORY_LABELS[k.category],
    short_title: k.title,
    confidence_score: round2(score),
    likely_cause: k.cause,
    affected_files: k.code?.file ? [k.code.file] : [],
    repair_steps: k.steps,
    code_snippets: k.code ? [{ file: k.code.file, language: k.code.language, code: k.code.content }] : [],
    terminal_commands: k.commands,
    verification_steps: k.verification,
    possible_risks: k.risks,
    related_search_queries: [`${k.title} android`, ...(signals.exceptionClass ? [signals.exceptionClass] : [])],
    official_documentation_links: [k.docsUrl],
    source: "rule",
    matched_slug: k.slug,
    related_slugs: related,
  };
}

function insufficient(signals: Signals): DiagnosisResult {
  return {
    error_type: "Needs more context",
    short_title: "We couldn't identify this error yet",
    confidence_score: 0.2,
    likely_cause:
      "There isn't enough information to name a reliable cause. Please share more of the log, especially the first error line and any 'Caused by:' lines.",
    affected_files: [],
    repair_steps: [
      "Re-run the build with --stacktrace and copy the full output.",
      "Paste the Logcat lines around the crash (filter by your app's package and level Error).",
      "Select your Gradle, AGP, Kotlin and JDK versions in the optional settings.",
    ],
    code_snippets: [],
    terminal_commands: ["./gradlew assembleDebug --stacktrace"],
    verification_steps: [],
    possible_risks: [],
    related_search_queries: signals.exceptionClass ? [`${signals.exceptionClass} android`] : [],
    official_documentation_links: [],
    source: "insufficient",
    matched_slug: null,
    related_slugs: [],
  };
}

export function buildAiPayload(sanitized: string, signals: Signals, env: Environment): AiPayload {
  return {
    error_category_guess: signals.category,
    error_text: sanitized.slice(0, AI_MAX_CHARS),
    stack_frames: signals.frames,
    environment: env,
  };
}

export async function diagnose(raw: string, env: Environment, deps: DiagnoseDeps): Promise<DiagnoseOutcome> {
  const { text: sanitized, redactions, truncated } = sanitizeLog(raw);
  const signals = extractSignals(sanitized);
  const ranked = rankKnown(deps.errors, sanitized, signals, env);
  const best = ranked[0];
  const ruleScore = best?.score ?? 0;
  const related = ranked
    .slice(1)
    .filter((r) => r.score >= 0.3)
    .slice(0, 3)
    .map((r) => r.error.slug);

  if (best && ruleScore >= RULE_THRESHOLD) {
    return { result: fromKnown(best.error, ruleScore, related, signals), sanitized, signals, ruleScore, usedAi: false, redactions, truncated };
  }

  if (deps.callAi && sanitized.length > 0) {
    try {
      const parsed = AiResponseSchema.safeParse(await deps.callAi(buildAiPayload(sanitized, signals, env)));
      if (parsed.success) {
        // AI-assisted answers always sit in the 0.40-0.69 band.
        const confidence = round2(Math.min(0.69, Math.max(0.4, parsed.data.confidence_score)));
        const result: DiagnosisResult = {
          ...parsed.data,
          confidence_score: confidence,
          source: "ai",
          matched_slug: null,
          related_slugs: related,
        };
        return { result, sanitized, signals, ruleScore, usedAi: true, redactions, truncated };
      }
    } catch {
      // fall through to the safe message
    }
  }
  return { result: insufficient(signals), sanitized, signals, ruleScore, usedAi: Boolean(deps.callAi), redactions, truncated };
}
