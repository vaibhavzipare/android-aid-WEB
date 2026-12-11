import { createClient } from "@supabase/supabase-js";
import { publicEnv } from "../env";
import { SEED_ERRORS } from "../seed/errors";
import { KnownErrorSchema, type KnownError } from "./types";

export interface LoadedErrors {
  errors: KnownError[];
  /** slug -> database ids, used to link a diagnosis to its matched error and fix. */
  refs: Map<string, { errorId: string; fixId: string | null }>;
  source: "db" | "seed";
}

interface FixRow {
  id: string; steps: unknown; code_snippet: string | null; commands: string[] | null;
  applies_to: { file?: string | null; language?: string } | null;
  verification_steps: string[] | null; possible_risks: string[] | null; is_verified: boolean;
}
export interface ErrorRow {
  id: string; slug: string; title: string; raw_pattern: string[]; normalized_signature: string;
  summary: string; cause: string; severity: string; tags: string[]; official_docs_url: string | null;
  example_error: string | null;
  error_categories: { slug: string } | { slug: string }[] | null;
  fixes: FixRow[] | null;
}

export function rowToKnownError(row: ErrorRow): { error: KnownError; fixId: string | null } | null {
  const cat = Array.isArray(row.error_categories) ? row.error_categories[0] : row.error_categories;
  const fix = row.fixes?.find((f) => f.is_verified) ?? row.fixes?.[0];
  const parsed = KnownErrorSchema.safeParse({
    slug: row.slug, title: row.title, category: cat?.slug, severity: row.severity,
    patterns: row.raw_pattern, signature: row.normalized_signature, summary: row.summary, cause: row.cause,
    steps: Array.isArray(fix?.steps) ? fix?.steps : [], commands: fix?.commands ?? [],
    code: fix?.code_snippet
      ? { file: fix.applies_to?.file ?? undefined, language: fix.applies_to?.language ?? "text", content: fix.code_snippet }
      : undefined,
    verification: fix?.verification_steps ?? [], risks: fix?.possible_risks ?? [], tags: row.tags,
    docsUrl: row.official_docs_url ?? "https://developer.android.com", example: row.example_error ?? row.title,
  });
  return parsed.success ? { error: parsed.data, fixId: fix?.id ?? null } : null;
}

let cache: { at: number; value: LoadedErrors } | null = null;
const TTL_MS = 5 * 60 * 1000;

/** Curated errors from Supabase (public read), cached for 5 minutes; falls back to the bundled seed. */
export async function loadKnownErrors(): Promise<LoadedErrors> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.value;
  let value: LoadedErrors = { errors: SEED_ERRORS, refs: new Map(), source: "seed" };
  try {
    const db = createClient(publicEnv.NEXT_PUBLIC_SUPABASE_URL, publicEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
      auth: { persistSession: false },
    });
    const { data, error } = await db
      .from("android_errors")
      .select(
        "id,slug,title,raw_pattern,normalized_signature,summary,cause,severity,tags,official_docs_url,example_error,error_categories(slug),fixes(id,steps,code_snippet,commands,applies_to,verification_steps,possible_risks,is_verified)",
      );
    if (!error && data) {
      const errors: KnownError[] = [];
      const refs = new Map<string, { errorId: string; fixId: string | null }>();
      for (const row of data as unknown as ErrorRow[]) {
        const mapped = rowToKnownError(row);
        if (mapped) {
          errors.push(mapped.error);
          refs.set(row.slug, { errorId: row.id, fixId: mapped.fixId });
        }
      }
      if (errors.length > 0) value = { errors, refs, source: "db" };
    }
  } catch {
    // keep the seed fallback
  }
  cache = { at: Date.now(), value };
  return value;
}
