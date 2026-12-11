import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { DiagnosisView } from "@/components/diagnosis-view";
import { LocalResult } from "@/components/local-result";
import { DiagnosisResultSchema } from "@/lib/diagnosis/types";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Diagnosis result", robots: { index: false, follow: false } };

export default async function ResultPage({ params }: { params: { id: string } }) {
  if (params.id === "local") {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10">
        <LocalResult />
      </main>
    );
  }
  if (!z.string().uuid().safeParse(params.id).success) notFound();

  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect(`/auth/login?next=/diagnose/${params.id}`);

  // RLS guarantees users can only read their own diagnoses.
  const { data: row } = await supabase.from("diagnoses").select("id,result,was_helpful").eq("id", params.id).maybeSingle();
  if (!row) notFound();
  const parsed = DiagnosisResultSchema.safeParse(row.result);
  if (!parsed.success) notFound();
  const result = parsed.data;

  const [{ data: savedRow }, { data: relatedRows }] = await Promise.all([
    supabase.from("saved_fixes").select("id").eq("diagnosis_id", params.id).maybeSingle(),
    result.related_slugs.length
      ? supabase.from("android_errors").select("slug,title").in("slug", result.related_slugs)
      : Promise.resolve({ data: [] as { slug: string; title: string }[] }),
  ]);

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <DiagnosisView
        diagnosisId={params.id}
        signedIn
        result={result}
        related={(relatedRows ?? []) as { slug: string; title: string }[]}
        initialWorked={row.was_helpful}
        initialSaved={Boolean(savedRow)}
      />
    </main>
  );
}
