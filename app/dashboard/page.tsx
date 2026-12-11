import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { DeleteDiagnosisButton, UnsaveButton } from "@/components/dashboard-actions";
import { Mascot } from "@/components/mascot";
import { ProfileForm } from "@/components/profile-form";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { fetchCounts, fetchFeedback, fetchHistory, fetchSaved } from "@/lib/dashboard-data";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Dashboard", robots: { index: false, follow: false } };

const TABS = [
  { id: "history", label: "History" }, { id: "saved", label: "Saved fixes" },
  { id: "feedback", label: "Feedback" }, { id: "profile", label: "Profile" },
] as const;
type Tab = (typeof TABS)[number]["id"];

const fmt = (iso: string) => new Date(iso).toLocaleDateString("en", { year: "numeric", month: "short", day: "numeric" });
const pct = (n: number | null) => (n === null ? "n/a" : `${Math.round(n * 100)}%`);

function Empty({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-xl border border-dashed p-10 text-center">
      <Mascot size={64} className="mx-auto mb-3" />
      <h2 className="font-semibold">{title}</h2>
      <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">{body}</p>
      <Link href="/diagnose" className={`${buttonVariants()} mt-4`}>Diagnose an error</Link>
    </div>
  );
}

export default async function DashboardPage({ searchParams }: { searchParams: { tab?: string; page?: string } }) {
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/auth/login?next=/dashboard");
  const user = auth.user;

  const tab: Tab = TABS.some((t) => t.id === searchParams.tab) ? (searchParams.tab as Tab) : "history";
  const page = Math.max(1, Math.min(1000, parseInt(searchParams.page ?? "1", 10) || 1));

  let loadError = false;
  let counts = { diagnoses: 0, saved: 0, feedback: 0 };
  let content: React.ReactNode = null;
  try {
    counts = await fetchCounts(supabase, user.id);
    if (tab === "history") {
      const h = await fetchHistory(supabase, user.id, page);
      content = h.items.length === 0 ? (
        <Empty title="No diagnoses yet" body="Diagnose an error while logged in and it will show up here." />
      ) : (
        <>
          <ul className="space-y-3">
            {h.items.map((d) => (
              <li key={d.id}>
                <Card className="flex items-center justify-between gap-3 p-4">
                  <Link href={`/diagnose/${d.id}`} className="min-w-0 flex-1">
                    <p className="truncate font-medium hover:text-primary">{d.title}</p>
                    <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <span>{fmt(d.createdAt)}</span><Badge variant="outline">{d.errorType}</Badge>
                      <span>Confidence {pct(d.confidence)}</span>
                      {d.wasHelpful !== null && <Badge variant={d.wasHelpful ? "default" : "danger"}>{d.wasHelpful ? "Worked" : "Did not work"}</Badge>}
                    </p>
                  </Link>
                  <DeleteDiagnosisButton id={d.id} />
                </Card>
              </li>
            ))}
          </ul>
          {h.pageCount > 1 && (
            <nav aria-label="Pagination" className="mt-6 flex items-center justify-between">
              {h.page > 1 ? <Link href={`/dashboard?tab=history&page=${h.page - 1}`} className={buttonVariants({ variant: "outline" })}>Previous</Link> : <span />}
              <span className="text-sm text-muted-foreground">Page {h.page} of {h.pageCount}</span>
              {h.page < h.pageCount ? <Link href={`/dashboard?tab=history&page=${h.page + 1}`} className={buttonVariants({ variant: "outline" })}>Next</Link> : <span />}
            </nav>
          )}
        </>
      );
    } else if (tab === "saved") {
      const saved = await fetchSaved(supabase, user.id);
      content = saved.length === 0 ? (
        <Empty title="No saved fixes" body="Press Save fix on a diagnosis result to keep it here." />
      ) : (
        <ul className="space-y-3">
          {saved.map((s) => (
            <li key={s.id}>
              <Card className="flex items-center justify-between gap-3 p-4">
                <Link href={`/diagnose/${s.diagnosisId}`} className="min-w-0 flex-1">
                  <p className="truncate font-medium hover:text-primary">{s.title}</p>
                  <p className="mt-1 text-xs text-muted-foreground">Saved {fmt(s.createdAt)} · {s.errorType} · Confidence {pct(s.confidence)}</p>
                </Link>
                <UnsaveButton diagnosisId={s.diagnosisId} />
              </Card>
            </li>
          ))}
        </ul>
      );
    } else if (tab === "feedback") {
      const items = await fetchFeedback(supabase, user.id);
      content = items.length === 0 ? (
        <Empty title="No feedback yet" body="Tell us whether a fix worked from the diagnosis result page." />
      ) : (
        <ul className="space-y-3">
          {items.map((f) => (
            <li key={f.id}>
              <Card className="p-4">
                <div className="flex items-center justify-between gap-3">
                  {f.diagnosisId ? <Link href={`/diagnose/${f.diagnosisId}`} className="truncate font-medium hover:text-primary">{f.title}</Link> : <span className="truncate font-medium">{f.title}</span>}
                  <Badge variant={f.worked ? "default" : "danger"}>{f.worked ? "Worked" : "Did not work"}</Badge>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{fmt(f.createdAt)}</p>
                {f.comment && <p className="mt-2 text-sm text-muted-foreground">{f.comment}</p>}
              </Card>
            </li>
          ))}
        </ul>
      );
    } else {
      const { data: p } = await supabase.from("profiles").select("username,avatar_url,experience_level").eq("id", user.id).maybeSingle();
      content = <ProfileForm userId={user.id} email={user.email ?? ""} username={p?.username ?? ""} avatarUrl={p?.avatar_url ?? ""} level={p?.experience_level ?? ""} />;
    }
  } catch {
    loadError = true;
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
      <p className="mb-6 mt-1 text-sm text-muted-foreground">{user.email}</p>

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        {([["Diagnoses", counts.diagnoses], ["Saved fixes", counts.saved], ["Feedback given", counts.feedback]] as const).map(([label, n]) => (
          <Card key={label} className="p-4"><p className="text-2xl font-bold">{n}</p><p className="text-sm text-muted-foreground">{label}</p></Card>
        ))}
      </div>

      <nav aria-label="Dashboard sections" className="mb-6 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Link key={t.id} href={`/dashboard?tab=${t.id}`} aria-current={tab === t.id ? "page" : undefined}
            className={`rounded-full border px-4 py-1.5 text-sm ${tab === t.id ? "border-primary bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground"}`}>
            {t.label}
          </Link>
        ))}
      </nav>

      {loadError ? (
        <div role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm">Could not load this section. Please refresh the page.</div>
      ) : content}
    </main>
  );
}
