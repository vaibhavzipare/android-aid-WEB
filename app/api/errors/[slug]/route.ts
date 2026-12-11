import { NextResponse } from "next/server";
import { z } from "zod";
import { guard, PUBLIC_CACHE } from "@/lib/api-guard";
import { CATEGORY_LABELS } from "@/lib/diagnosis/types";
import { getErrorWithRelated, toSummary } from "@/lib/errors-repo";

export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: { slug: string } }) {
  const limited = guard(req, "error-detail");
  if (limited) return limited;
  if (!z.string().regex(/^[a-z0-9-]{1,100}$/).safeParse(params.slug).success) {
    return NextResponse.json({ error: "Invalid slug." }, { status: 400 });
  }
  const found = await getErrorWithRelated(params.slug);
  if (!found) return NextResponse.json({ error: "Error not found." }, { status: 404 });
  return NextResponse.json(
    { ...found.error, categoryLabel: CATEGORY_LABELS[found.error.category], related: found.related.map(toSummary) },
    { headers: PUBLIC_CACHE },
  );
}
