import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

async function context(params: { id: string }) {
  const id = z.string().uuid().safeParse(params.id);
  if (!id.success) return { res: NextResponse.json({ error: "Invalid diagnosis id." }, { status: 400 }) };
  const supabase = createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { res: NextResponse.json({ error: "Log in to save fixes." }, { status: 401 }) };
  return { supabase, userId: data.user.id, diagnosisId: id.data };
}

/** Save a fix (idempotent). */
export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const c = await context(params);
  if ("res" in c) return c.res;
  const { error } = await c.supabase.from("saved_fixes").insert({ user_id: c.userId, diagnosis_id: c.diagnosisId });
  if (error && error.code !== "23505") {
    return NextResponse.json({ error: "Could not save this fix." }, { status: error.code === "42501" ? 403 : 500 });
  }
  return NextResponse.json({ saved: true }, { status: 200 });
}

/** Remove a saved fix. */
export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const c = await context(params);
  if ("res" in c) return c.res;
  const { error } = await c.supabase.from("saved_fixes").delete().eq("user_id", c.userId).eq("diagnosis_id", c.diagnosisId);
  if (error) return NextResponse.json({ error: "Could not remove this saved fix." }, { status: 500 });
  return NextResponse.json({ saved: false }, { status: 200 });
}
