import type { SupabaseClient } from "@supabase/supabase-js";
import { DiagnosisResultSchema } from "./diagnosis/types";

export function describeResult(raw: unknown) {
  const p = DiagnosisResultSchema.safeParse(raw);
  return p.success
    ? { title: p.data.short_title, errorType: p.data.error_type, source: p.data.source }
    : { title: "Diagnosis", errorType: "Unknown", source: "rule" as const };
}

const one = <T>(v: T | T[] | null | undefined): T | null => (Array.isArray(v) ? (v[0] ?? null) : (v ?? null));

export interface HistoryItem {
  id: string; createdAt: string; title: string; errorType: string; source: string;
  confidence: number | null; status: string; wasHelpful: boolean | null;
}
export interface SavedItem { id: string; createdAt: string; diagnosisId: string; title: string; errorType: string; confidence: number | null }
export interface FeedbackItem { id: string; createdAt: string; worked: boolean; comment: string | null; diagnosisId: string | null; title: string }

export async function fetchHistory(db: SupabaseClient, userId: string, page: number, pageSize = 10) {
  const from = (page - 1) * pageSize;
  const { data, count, error } = await db
    .from("diagnoses")
    .select("id,created_at,confidence_score,status,was_helpful,result", { count: "exact" })
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .range(from, from + pageSize - 1);
  if (error) throw error;
  const items: HistoryItem[] = (data ?? []).map((r) => ({
    id: r.id as string, createdAt: r.created_at as string, confidence: r.confidence_score as number | null,
    status: r.status as string, wasHelpful: r.was_helpful as boolean | null, ...describeResult(r.result),
  }));
  const total = count ?? 0;
  return { items, total, page, pageCount: Math.max(1, Math.ceil(total / pageSize)) };
}

export async function fetchSaved(db: SupabaseClient, userId: string): Promise<SavedItem[]> {
  const { data, error } = await db
    .from("saved_fixes").select("id,created_at,diagnoses(id,confidence_score,result)")
    .eq("user_id", userId).order("created_at", { ascending: false }).limit(50);
  if (error) throw error;
  return (data ?? []).flatMap((r) => {
    const d = one(r.diagnoses as unknown as { id: string; confidence_score: number | null; result: unknown } | null);
    if (!d) return [];
    const info = describeResult(d.result);
    return [{ id: r.id as string, createdAt: r.created_at as string, diagnosisId: d.id, title: info.title, errorType: info.errorType, confidence: d.confidence_score }];
  });
}

export async function fetchFeedback(db: SupabaseClient, userId: string): Promise<FeedbackItem[]> {
  const { data, error } = await db
    .from("feedback").select("id,worked,comment,created_at,diagnoses(id,result)")
    .eq("user_id", userId).order("created_at", { ascending: false }).limit(50);
  if (error) throw error;
  return (data ?? []).map((r) => {
    const d = one(r.diagnoses as unknown as { id: string; result: unknown } | null);
    return {
      id: r.id as string, createdAt: r.created_at as string, worked: r.worked as boolean,
      comment: r.comment as string | null, diagnosisId: d?.id ?? null, title: describeResult(d?.result).title,
    };
  });
}

export async function fetchCounts(db: SupabaseClient, userId: string) {
  const count = async (table: string) => {
    const { count: n } = await db.from(table).select("id", { count: "exact", head: true }).eq("user_id", userId);
    return n ?? 0;
  };
  const [diagnoses, saved, feedback] = await Promise.all([count("diagnoses"), count("saved_fixes"), count("feedback")]);
  return { diagnoses, saved, feedback };
}
