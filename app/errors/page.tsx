import type { Metadata } from "next";
import Link from "next/link";
import { z } from "zod";
import { ErrorCard } from "@/components/error-card";
import { ErrorSearchBox } from "@/components/error-search-box";
import { Mascot } from "@/components/mascot";
import { buttonVariants } from "@/components/ui/button";
import { CATEGORY_LABELS, CategorySlugSchema, SeveritySchema } from "@/lib/diagnosis/types";
import { listErrors } from "@/lib/errors-repo";

export const dynamic = "force-dynamic";

const ParamsSchema = z.object({
  q: z.string().trim().max(100).optional().catch(undefined),
  category: CategorySlugSchema.optional().catch(undefined),
  severity: SeveritySchema.optional().catch(undefined),
  page: z.coerce.number().int().min(1).max(1000).catch(1),
});
type Search = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const parse = (sp: Search) =>
  ParamsSchema.parse({ q: first(sp.q), category: first(sp.category), severity: first(sp.severity), page: first(sp.page) });

export function generateMetadata({ searchParams }: { searchParams: Search }): Metadata {
  const p = parse(searchParams);
  const filtered = Boolean(p.q || p.category || p.severity || p.page > 1);
  return {
    title: "Android error library",
    description: "Common Android Studio, Gradle, manifest, runtime and emulator errors with verified step-by-step fixes.",
    alternates: { canonical: "/errors" },
    robots: filtered ? { index: false, follow: true } : undefined,
  };
}

function href(p: { q?: string; category?: string; severity?: string; page?: number }) {
  const u = new URLSearchParams();
  if (p.q) u.set("q", p.q);
  if (p.category) u.set("category", p.category);
  if (p.severity) u.set("severity", p.severity);
  if (p.page && p.page > 1) u.set("page", String(p.page));
  const s = u.toString();
  return s ? `/errors?${s}` : "/errors";
}

const chip = (active: boolean) =>
  `rounded-full border px-3 py-1 text-sm transition-colors ${active ? "border-primary bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground"}`;

export default async function ErrorsPage({ searchParams }: { searchParams: Search }) {
  const p = parse(searchParams);
  const { items, total, page, pageCount } = await listErrors({ q: p.q, category: p.category, severity: p.severity, page: p.page });
  const hasFilters = Boolean(p.q || p.category || p.severity);

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight">Android error library</h1>
      <p className="mb-6 mt-2 text-muted-foreground">Verified fixes for the most common Android Studio, Gradle and runtime errors.</p>

      <ErrorSearchBox defaultValue={p.q} category={p.category} severity={p.severity} />

      <div className="mt-5 space-y-3">
        <nav aria-label="Filter by category" className="flex flex-wrap gap-2">
          <Link href={href({ q: p.q, severity: p.severity })} className={chip(!p.category)}>All categories</Link>
          {CategorySlugSchema.options.map((c) => (
            <Link key={c} href={href({ q: p.q, category: c, severity: p.severity })} className={chip(p.category === c)}>{CATEGORY_LABELS[c]}</Link>
          ))}
        </nav>
        <nav aria-label="Filter by severity" className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted-foreground">Severity:</span>
          <Link href={href({ q: p.q, category: p.category })} className={chip(!p.severity)}>Any</Link>
          {SeveritySchema.options.map((s) => (
            <Link key={s} href={href({ q: p.q, category: p.category, severity: s })} className={`${chip(p.severity === s)} capitalize`}>{s}</Link>
          ))}
        </nav>
      </div>

      <p className="mb-4 mt-6 text-sm text-muted-foreground" aria-live="polite">
        {total} {total === 1 ? "error" : "errors"}{p.q ? <> matching &quot;{p.q}&quot;</> : null}
      </p>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed p-10 text-center">
          <Mascot size={72} className="mx-auto mb-3" />
          <h2 className="text-lg font-semibold">No errors match your search</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Try fewer words, or paste your exact error into the diagnosis tool and we will analyze it directly.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            {hasFilters && <Link href="/errors" className={buttonVariants({ variant: "outline" })}>Clear filters</Link>}
            <Link href="/diagnose" className={buttonVariants()}>Diagnose my error</Link>
          </div>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {items.map((e) => <li key={e.slug}><ErrorCard error={e} /></li>)}
        </ul>
      )}

      {pageCount > 1 && (
        <nav aria-label="Pagination" className="mt-8 flex items-center justify-between">
          {page > 1 ? <Link href={href({ ...p, page: page - 1 })} rel="prev" className={buttonVariants({ variant: "outline" })}>Previous</Link> : <span />}
          <span className="text-sm text-muted-foreground">Page {page} of {pageCount}</span>
          {page < pageCount ? <Link href={href({ ...p, page: page + 1 })} rel="next" className={buttonVariants({ variant: "outline" })}>Next</Link> : <span />}
        </nav>
      )}
    </main>
  );
}
