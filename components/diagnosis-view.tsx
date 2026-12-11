"use client";

import { useMutation } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { AlertTriangle, Bookmark, BookmarkCheck, ExternalLink, ThumbsDown, ThumbsUp } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { CodeBlock } from "@/components/code-block";
import { ConfidenceMeter } from "@/components/confidence-meter";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { RelatedError } from "@/lib/api-types";
import type { DiagnosisResult } from "@/lib/diagnosis/types";

interface Props {
  diagnosisId: string | null;
  signedIn: boolean;
  result: DiagnosisResult;
  related: RelatedError[];
  initialWorked: boolean | null;
  initialSaved: boolean;
  notice?: string;
}

const SOURCE_LABEL = {
  rule: { text: "Verified database match", variant: "default" },
  ai: { text: "AI-assisted: double-check before applying", variant: "warning" },
  insufficient: { text: "Needs more context", variant: "danger" },
} as const;

async function call(url: string, method: string, body?: unknown) {
  const res = await fetch(url, { method, headers: { "content-type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(json.error ?? "Request failed"), { status: res.status });
  return json;
}

export function DiagnosisView({ diagnosisId, signedIn, result, related, initialWorked, initialSaved, notice }: Props) {
  const [worked, setWorked] = useState<boolean | null>(initialWorked);
  const [saved, setSaved] = useState(initialSaved);
  const [checked, setChecked] = useState<boolean[]>(() => result.verification_steps.map(() => false));
  const canPersist = signedIn && diagnosisId !== null;
  const source = SOURCE_LABEL[result.source];

  const feedback = useMutation({
    mutationFn: (w: boolean) => call("/api/feedback", "POST", { diagnosis_id: diagnosisId, worked: w }),
    onSuccess: (_d, w) => { setWorked(w); toast.success("Thanks for the feedback"); },
    onError: (e: Error & { status?: number }) => toast.error(e.message),
  });
  const save = useMutation({
    mutationFn: (next: boolean) => call(`/api/diagnoses/${diagnosisId}/save`, next ? "POST" : "DELETE"),
    onSuccess: (_d, next) => { setSaved(next); toast.success(next ? "Fix saved to your dashboard" : "Removed from saved fixes"); },
    onError: (e: Error) => toast.error(e.message),
  });

  const why = !canPersist ? "Log in to save fixes and send feedback. Guest results are not stored." : undefined;

  return (
    <article className="space-y-6">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline">{result.error_type}</Badge>
          <Badge variant={source.variant}>{source.text}</Badge>
        </div>
        <h1 className="text-3xl font-bold tracking-tight">{result.short_title}</h1>
        <ConfidenceMeter score={result.confidence_score} />
        {notice && <p className="text-sm text-muted-foreground">{notice}</p>}
      </header>

      <Card>
        <CardHeader><CardTitle>Likely cause</CardTitle></CardHeader>
        <CardContent><p className="leading-relaxed text-muted-foreground">{result.likely_cause}</p></CardContent>
      </Card>

      <section aria-labelledby="steps-h" className="space-y-3">
        <h2 id="steps-h" className="text-lg font-semibold">{result.source === "insufficient" ? "What to share next" : "Step-by-step fix"}</h2>
        <ol className="space-y-3">
          {result.repair_steps.map((step, i) => (
            <motion.li key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.05, 0.3) }}>
              <Card className="flex gap-4 p-4">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{i + 1}</span>
                <p className="leading-relaxed">{step}</p>
              </Card>
            </motion.li>
          ))}
        </ol>
      </section>

      {result.code_snippets.length > 0 && (
        <section aria-labelledby="code-h" className="space-y-3">
          <h2 id="code-h" className="text-lg font-semibold">Code</h2>
          {result.code_snippets.map((s, i) => <CodeBlock key={i} code={s.code} title={s.file} language={s.language} />)}
        </section>
      )}

      {result.terminal_commands.length > 0 && (
        <section aria-labelledby="cmd-h" className="space-y-3">
          <h2 id="cmd-h" className="text-lg font-semibold">Terminal commands</h2>
          {result.terminal_commands.map((c, i) => <CodeBlock key={i} code={c} title="terminal" />)}
        </section>
      )}

      {result.verification_steps.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Verify the fix</CardTitle></CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {result.verification_steps.map((v, i) => (
                <li key={i}>
                  <label className="flex cursor-pointer items-start gap-3 text-sm">
                    <input type="checkbox" className="mt-1 h-4 w-4 accent-[hsl(var(--primary))]" checked={checked[i] ?? false}
                      onChange={() => setChecked((c) => c.map((x, j) => (j === i ? !x : x)))} />
                    <span className={checked[i] ? "text-muted-foreground line-through" : ""}>{v}</span>
                  </label>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {result.possible_risks.length > 0 && (
        <Card className="border-amber-500/30">
          <CardHeader><CardTitle className="flex items-center gap-2 text-amber-500"><AlertTriangle className="h-4 w-4" /> Possible risks</CardTitle></CardHeader>
          <CardContent>
            <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">{result.possible_risks.map((r, i) => <li key={i}>{r}</li>)}</ul>
          </CardContent>
        </Card>
      )}

      {(related.length > 0 || result.official_documentation_links.length > 0) && (
        <div className="grid gap-4 sm:grid-cols-2">
          {related.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="text-base">Related errors</CardTitle></CardHeader>
              <CardContent><ul className="space-y-1.5 text-sm">{related.map((r) => (
                <li key={r.slug}><Link className="text-primary hover:underline" href={`/errors/${r.slug}`}>{r.title}</Link></li>
              ))}</ul></CardContent>
            </Card>
          )}
          {result.official_documentation_links.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="text-base">Official documentation</CardTitle></CardHeader>
              <CardContent><ul className="space-y-1.5 text-sm">{result.official_documentation_links.map((u) => (
                <li key={u}><a className="inline-flex items-center gap-1 text-primary hover:underline" href={u} target="_blank" rel="noopener noreferrer">
                  {new URL(u).hostname}<ExternalLink className="h-3 w-3" /></a></li>
              ))}</ul></CardContent>
            </Card>
          )}
        </div>
      )}

      <Card className="p-5">
        <p className="mb-3 text-sm font-medium">Did this fix your problem?</p>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant={worked === true ? "default" : "outline"} disabled={!canPersist || worked !== null || feedback.isPending}
            title={why} onClick={() => feedback.mutate(true)}><ThumbsUp className="h-4 w-4" /> This worked</Button>
          <Button type="button" variant={worked === false ? "destructive" : "outline"} disabled={!canPersist || worked !== null || feedback.isPending}
            title={why} onClick={() => feedback.mutate(false)}><ThumbsDown className="h-4 w-4" /> This did not work</Button>
          <Button type="button" variant="outline" disabled={!canPersist || save.isPending} title={why} onClick={() => save.mutate(!saved)}>
            {saved ? <BookmarkCheck className="h-4 w-4 text-primary" /> : <Bookmark className="h-4 w-4" />}
            {saved ? "Saved" : "Save fix"}
          </Button>
          <Link href="/diagnose" className={buttonVariants({ variant: "ghost" })}>Diagnose another error</Link>
        </div>
        {!canPersist && (
          <p className="mt-3 text-xs text-muted-foreground">
            {why} <Link href="/auth/login?next=/diagnose" className="text-primary hover:underline">Log in</Link>
          </p>
        )}
        {worked !== null && <p className="mt-3 text-xs text-muted-foreground">You marked this as {worked ? "working" : "not working"}.</p>}
      </Card>
    </article>
  );
}
