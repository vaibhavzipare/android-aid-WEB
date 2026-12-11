import type { DiagnosisResult } from "./diagnosis/types";

export interface RelatedError { slug: string; title: string }

export interface DiagnoseResponse {
  /** Saved diagnosis id, or null for guests (result is shown but not stored). */
  id: string | null;
  saved: boolean;
  result: DiagnosisResult;
  related: RelatedError[];
  redactions: number;
  notice?: string;
}

export interface ApiErrorBody { error: string; details?: unknown }

export interface ErrorSummary {
  slug: string; title: string; category: string; categoryLabel: string;
  severity: "low" | "medium" | "high" | "critical"; summary: string; tags: string[];
}
export interface ErrorListResponse { items: ErrorSummary[]; total: number; page: number; pageCount: number }
