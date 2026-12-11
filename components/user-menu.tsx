"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

/** Auth-aware header links. Client-side so public pages can stay statically generated. */
export function UserMenu() {
  const router = useRouter();
  const [supabase] = useState(() => createClient());
  const [state, setState] = useState<"loading" | "in" | "out">("loading");

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setState(data.user ? "in" : "out")).catch(() => setState("out"));
    const { data } = supabase.auth.onAuthStateChange((_e, session) => setState(session ? "in" : "out"));
    return () => data.subscription.unsubscribe();
  }, [supabase]);

  async function signOut() {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  if (state === "loading") return <span className="h-4 w-20 animate-pulse rounded bg-muted" aria-hidden />;
  if (state === "out") return <Link href="/auth/login" className="hover:text-foreground">Login</Link>;
  return (
    <>
      <Link href="/dashboard" className="hover:text-foreground">Dashboard</Link>
      <button type="button" onClick={signOut} className="hover:text-foreground">Sign out</button>
    </>
  );
}
