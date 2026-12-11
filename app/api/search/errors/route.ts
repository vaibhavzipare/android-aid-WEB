import { NextResponse } from "next/server";
import { z } from "zod";
import { guard, PUBLIC_CACHE } from "@/lib/api-guard";
import { listErrors } from "@/lib/errors-repo";

export const dynamic = "force-dynamic";

const Query = z.object({
  q: z.string().trim().min(2, "Type at least 2 characters.").max(100),
  limit: z.coerce.number().int().min(1).max(10).default(6),
});

/** Lightweight suggestions for the search box. */
export async function GET(req: Request) {
  const limited = guard(req, "search", 180);
  if (limited) return limited;
  const parsed = Query.safeParse(Object.fromEntries(new URL(req.url).searchParams));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid query." }, { status: 400 });
  const { items, total } = await listErrors({ q: parsed.data.q, pageSize: parsed.data.limit });
  return NextResponse.json(
    { items: items.map(({ slug, title, categoryLabel, severity }) => ({ slug, title, categoryLabel, severity })), total },
    { headers: PUBLIC_CACHE },
  );
}
