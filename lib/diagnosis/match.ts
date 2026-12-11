import type { Signals } from "./extract";
import type { Environment, KnownError } from "./types";

export interface Ranked {
  error: KnownError;
  score: number;
  signatureHit: boolean;
  patternHits: number;
}

const regexCache = new Map<string, RegExp | null>();
function compile(source: string): RegExp | null {
  if (!regexCache.has(source)) {
    try {
      regexCache.set(source, new RegExp(source, "i"));
    } catch {
      regexCache.set(source, null);
    }
  }
  return regexCache.get(source) ?? null;
}

function envTokens(env: Environment): Set<string> {
  const t = new Set<string>();
  if (env.agpVersion) t.add("agp");
  if (env.gradleVersion) t.add("gradle");
  if (env.kotlinVersion) t.add("kotlin");
  if (env.jdkVersion) t.add("jdk");
  if (env.compileSdk || env.minSdk || env.targetSdk) t.add("sdk");
  if (env.ui === "compose") t.add("compose");
  return t;
}

/**
 * Score bands: exact signature >= 0.90, regex-only <= 0.89, keyword-only <= 0.35.
 * Category agreement, exception class and environment adjust the score slightly.
 */
export function scoreKnownError(known: KnownError, text: string, signals: Signals, env: Environment): Ranked {
  const hay = text.toLowerCase().replace(/\s+/g, " ");
  const signatureHit = hay.includes(known.signature.toLowerCase());
  const patternHits = known.patterns.filter((p) => compile(p)?.test(text)).length;

  let score = 0;
  if (signatureHit) score = Math.min(0.97, 0.9 + 0.03 * patternHits);
  else if (patternHits > 0) score = Math.min(0.86, 0.6 + 0.13 * patternHits);
  else {
    const kw = known.tags.filter((t) => hay.includes(t.toLowerCase())).length;
    return { error: known, score: Math.min(0.35, 0.08 * kw), signatureHit, patternHits };
  }

  if (signals.category !== "unknown") score += signals.category === known.category ? 0.03 : -0.03;
  if (signals.exceptionClass && known.signature.toLowerCase().includes(signals.exceptionClass.toLowerCase())) score += 0.03;
  score += Math.min(0.02, known.signature.length / 2000);
  const tokens = envTokens(env);
  if (known.tags.some((t) => tokens.has(t.toLowerCase()))) score += 0.02;

  score = signatureHit ? Math.max(0.9, score) : Math.min(0.89, score);
  return { error: known, score: Math.min(0.99, Math.max(0, score)), signatureHit, patternHits };
}

export function rankKnown(errors: KnownError[], text: string, signals: Signals, env: Environment): Ranked[] {
  return errors
    .map((e) => scoreKnownError(e, text, signals, env))
    .sort((a, b) => b.score - a.score);
}
