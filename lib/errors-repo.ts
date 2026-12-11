import type { ErrorListResponse, ErrorSummary } from "./api-types";
import { loadKnownErrors } from "./diagnosis/load-errors";
import { CATEGORY_LABELS, type KnownError } from "./diagnosis/types";
import { filterErrors, relatedErrors, type ListOptions } from "./errors-search";

export function toSummary(e: KnownError): ErrorSummary {
  return {
    slug: e.slug, title: e.title, category: e.category, categoryLabel: CATEGORY_LABELS[e.category],
    severity: e.severity, summary: e.summary, tags: e.tags,
  };
}

export async function listErrors(opts: ListOptions): Promise<ErrorListResponse> {
  const { errors } = await loadKnownErrors();
  const r = filterErrors(errors, opts);
  return { items: r.items.map(toSummary), total: r.total, page: r.page, pageCount: r.pageCount };
}

export async function getErrorWithRelated(slug: string) {
  const { errors } = await loadKnownErrors();
  const error = errors.find((e) => e.slug === slug);
  return error ? { error, related: relatedErrors(error, errors) } : null;
}

export async function allErrorSlugs(): Promise<string[]> {
  return (await loadKnownErrors()).errors.map((e) => e.slug);
}
