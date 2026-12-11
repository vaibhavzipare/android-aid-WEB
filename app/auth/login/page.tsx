  import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { safeNext } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Log in", robots: { index: false, follow: false } };

export default async function Page({ searchParams }: { searchParams: { next?: string; error?: string } }) {
  const next = safeNext(searchParams.next);
  const { data } = await createClient().auth.getUser();
  if (data.user) redirect(next);
  return (
    <main className="mx-auto max-w-sm px-4 py-14">
      <h1 className="text-2xl font-bold tracking-tight">Log in</h1>
      <p className="mb-6 mt-1 text-sm text-muted-foreground">Access your diagnosis history and saved fixes.</p>
      {searchParams.error === "callback" && (
        <p role="alert" className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm">That sign-in link is invalid or has expired. Please try again.</p>
      )}
      <AuthForm next={next} />
    </main>
  );
}
