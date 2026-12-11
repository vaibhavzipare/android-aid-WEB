import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "./rate-limit";

/** Per-IP rate limit for public GET endpoints. Returns a 429 response, or null when allowed. */
export function guard(req: Request, scope: string, limit = 120): NextResponse | null {
  const r = rateLimit(`${scope}:${clientIp(req)}`, limit, 60_000);
  return r.ok
    ? null
    : NextResponse.json({ error: "Too many requests." }, { status: 429, headers: { "Retry-After": String(r.retryAfter) } });
}

export const PUBLIC_CACHE = { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" };
