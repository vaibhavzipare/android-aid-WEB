import { NextResponse } from "next/server";
import { z } from "zod";
import { guard, PUBLIC_CACHE } from "@/lib/api-guard";
import { CategorySlugSchema, SeveritySchema } from "@/lib/diagnosis/types";
import { listErrors } from "@/lib/errors-repo";

export const dynamic = "force-dynamic";

const blank = (v: unknown) => (v === "" ? undefined : v);
const Query = z.object({
  q: z.preprocess(blank, z.string().trim().max(100).optional()),
  category: z.preprocess(blank, CategorySlugSchema.optional()),
  severity: z.preprocess(blank, SeveritySchema.optional()),
  page: z.preprocess(blank, z.coerce.number().int().min(1).max(1000).default(1)),
  pageSize: z.preprocess(blank, z.coerce.number().int().min(1).max(50).default(12)),
});

export async function GET(req: Request) {
  const limited = guard(req, "errors");
  if (limited) return limited;
  const parsed = Query.safeParse(Object.fromEntries(new URL(req.url).searchParams));
  if (!parsed.success) return NextResponse.json({ error: "Invalid query parameters.", details: parsed.error.flatten() }, { status: 400 });
  return NextResponse.json(await listErrors(parsed.data), { headers: PUBLIC_CACHE });
}
