import { redirect } from "next/navigation";
import { safeNext } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** Google handles both login and sign-up, so old /auth/register links go to the login page. */
export default function Page({ searchParams }: { searchParams: { next?: string } }) {
  const next = safeNext(searchParams.next);
  redirect(next === "/dashboard" ? "/auth/login" : `/auth/login?next=${encodeURIComponent(next)}`);
}
