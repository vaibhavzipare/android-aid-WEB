import type { CategorySlug, KnownError, Severity } from "./diagnosis/types";

export const PAGE_SIZE = 12;
const SEVERITY_ORDER: Record<Severity, number> = { critical: 0, high: 1, medium: 2, low: 3 };

export interface ListOptions {
  q?: string;
  category?: CategorySlug;
  severity?: Severity;
  page?: number;
  pageSize?: number;
}

export const tokenize = (q?: string): string[] =>
  (q ?? "").toLowerCase().split(/\s+/).map((t) => t.trim()).filter(Boolean).slice(0, 8);

/** 0 = no match. Every token must match somewhere; title and signature weigh most. */
export function scoreError(e: KnownError, tokens: string[]): number {
  if (tokens.length === 0) return 1;
  const f = {
    title: e.title.toLowerCase(), slug: e.slug, sig: e.signature.toLowerCase(), tags: e.tags.join(" ").toLowerCase(),
    summary: e.summary.toLowerCase(), cause: e.cause.toLowerCase(), example: e.example.toLowerCase(),
  };
  let total = 0;
  for (const t of tokens) {
    let s = 0;
    if (f.title.includes(t)) s += 5;
    if (f.sig.includes(t)) s += 4;
    if (f.tags.includes(t)) s += 3;
    if (f.slug.includes(t)) s += 3;
    if (f.summary.includes(t)) s += 2;
    if (f.cause.includes(t) || f.example.includes(t)) s += 1;
    if (s === 0) return 0;
    total += s;
  }
  return total;
}

export function filterErrors(errors: KnownError[], opts: ListOptions) {
  const tokens = tokenize(opts.q);
  const rows = errors
    .filter((e) => (!opts.category || e.category === opts.category) && (!opts.severity || e.severity === opts.severity))
    .map((e) => ({ e, s: scoreError(e, tokens) }))
    .filter((r) => r.s > 0)
    .sort((a, b) =>
      tokens.length
        ? b.s - a.s || a.e.title.localeCompare(b.e.title)
        : SEVERITY_ORDER[a.e.severity] - SEVERITY_ORDER[b.e.severity] || a.e.title.localeCompare(b.e.title),
    );
  const pageSize = opts.pageSize ?? PAGE_SIZE;
  const total = rows.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, opts.page ?? 1), pageCount);
  return { items: rows.slice((page - 1) * pageSize, page * pageSize).map((r) => r.e), total, page, pageCount };
}

export function relatedErrors(target: KnownError, all: KnownError[], limit = 4): KnownError[] {
  return all
    .filter((e) => e.slug !== target.slug)
    .map((e) => ({
      e,
      s: (e.category === target.category ? 3 : 0) + 2 * e.tags.filter((t) => target.tags.includes(t)).length,
    }))
    .filter((r) => r.s > 0)
    .sort((a, b) => b.s - a.s || a.e.title.localeCompare(b.e.title))
    .slice(0, limit)
    .map((r) => r.e);
}
