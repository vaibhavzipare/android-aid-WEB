// Usage: npm run seed   (needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local)
import { createClient } from "@supabase/supabase-js";
import { CATEGORY_LABELS } from "../lib/diagnosis/types";
import { SEED_CATEGORIES, SEED_ERRORS } from "../lib/seed/errors";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}
const db = createClient(url, key, { auth: { persistSession: false } });

async function main() {
  const { data: cats, error: catErr } = await db
    .from("error_categories").upsert(SEED_CATEGORIES, { onConflict: "slug" }).select("id,slug");
  if (catErr || !cats) throw catErr ?? new Error("no categories returned");
  const categoryId = new Map(cats.map((c) => [c.slug as string, c.id as string]));

  for (const e of SEED_ERRORS) {
    const { data, error } = await db.from("android_errors").upsert(
      {
        slug: e.slug, title: e.title, category_id: categoryId.get(e.category),
        error_type: CATEGORY_LABELS[e.category], raw_pattern: e.patterns,
        normalized_signature: e.signature, summary: e.summary, cause: e.cause,
        severity: e.severity, tags: e.tags, official_docs_url: e.docsUrl, example_error: e.example,
      },
      { onConflict: "slug" },
    ).select("id").single();
    if (error || !data) throw error ?? new Error(`failed: ${e.slug}`);

    await db.from("fixes").delete().eq("error_id", data.id);
    const { error: fixErr } = await db.from("fixes").insert({
      error_id: data.id, title: `Fix: ${e.title}`, description: e.summary, steps: e.steps,
      code_snippet: e.code?.content ?? null, commands: e.commands,
      applies_to: e.code ? { file: e.code.file ?? null, language: e.code.language } : {},
      confidence_score: 0.95, is_verified: true, is_ai_generated: false,
      verification_steps: e.verification, possible_risks: e.risks,
    });
    if (fixErr) throw fixErr;
    console.log("seeded", e.slug);
  }
  console.log(`Done: ${SEED_ERRORS.length} errors.`);
}
main().catch((e) => { console.error(e); process.exit(1); });
