import { NextResponse } from "next/server";
import { z } from "zod";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const BodySchema = z.object({
  diagnosis_id: z.string().uuid(),
  worked: z.boolean(),
  comment: z.string().trim().max(500).optional(),
});

export async function POST(req: Request) {
  const limit = rateLimit(`feedback:${clientIp(req)}`, 30, 60_000);
  if (!limit.ok) return NextResponse.json({ error: "Too many requests." }, { status: 429, headers: { "Retry-After": String(limit.retryAfter) } });

  const parsed = BodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid feedback." }, { status: 400 });

  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "Log in to send feedback." }, { status: 401 });

  const { error } = await supabase.from("feedback").insert({
    diagnosis_id: parsed.data.diagnosis_id,
    user_id: auth.user.id,
    worked: parsed.data.worked,
    comment: parsed.data.comment ?? null,
  });
  if (error?.code === "23505") return NextResponse.json({ error: "You already gave feedback on this diagnosis." }, { status: 409 });
  if (error) return NextResponse.json({ error: "Could not save feedback." }, { status: error.code === "42501" ? 403 : 500 });
  return NextResponse.json({ ok: true, worked: parsed.data.worked }, { status: 201 });
}
