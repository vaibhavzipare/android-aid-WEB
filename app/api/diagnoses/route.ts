import { NextResponse } from "next/server";
import { z } from "zod";
import { guard } from "@/lib/api-guard";
import { fetchHistory } from "@/lib/dashboard-data";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const Query = z.object({
  page: z.coerce.number().int().min(1).max(1000).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(10),
});

/** The signed-in user's diagnosis history (private, never cached). */
export async function GET(req: Request) {
  const limited = guard(req, "diagnoses", 60);
  if (limited) return limited;
  const parsed = Query.safeParse(Object.fromEntries(new URL(req.url).searchParams));
  if (!parsed.success) return NextResponse.json({ error: "Invalid query parameters." }, { status: 400 });

  const supabase = createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return NextResponse.json({ error: "Log in to view your history." }, { status: 401 });
  try {
    const history = await fetchHistory(supabase, data.user.id, parsed.data.page, parsed.data.pageSize);
    return NextResponse.json(history, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return NextResponse.json({ error: "Could not load your history." }, { status: 500 });
  }
}
