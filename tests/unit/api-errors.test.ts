import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/diagnosis/load-errors", async () => {
  const { SEED_ERRORS } = await import("@/lib/seed/errors");
  return { loadKnownErrors: async () => ({ errors: SEED_ERRORS, refs: new Map(), source: "seed" }) };
});

import { GET as listGET } from "@/app/api/errors/route";
import { GET as detailGET } from "@/app/api/errors/[slug]/route";
import { GET as searchGET } from "@/app/api/search/errors/route";
import { resetRateLimits } from "@/lib/rate-limit";

const get = (path: string, ip = "2.2.2.2") => new Request(`http://localhost${path}`, { headers: { "x-forwarded-for": ip } });

describe("public error APIs", () => {
  beforeEach(() => resetRateLimits());

  it("lists, filters and paginates", async () => {
    const all = await (await listGET(get("/api/errors?pageSize=5"))).json();
    expect(all.items).toHaveLength(5);
    expect(all.total).toBe(30);
    const rt = await (await listGET(get("/api/errors?category=runtime"))).json();
    expect(rt.items.every((i: { category: string }) => i.category === "runtime")).toBe(true);
    const blank = await listGET(get("/api/errors?category=&severity=&q="));
    expect(blank.status).toBe(200);
  });
  it("rejects invalid params with 400", async () => {
    expect((await listGET(get("/api/errors?category=nope"))).status).toBe(400);
    expect((await listGET(get("/api/errors?page=0"))).status).toBe(400);
  });
  it("returns one error with related, 404 for unknown, 400 for bad slug", async () => {
    const ok = await detailGET(get("/api/errors/duplicate-class"), { params: { slug: "duplicate-class" } });
    const json = await ok.json();
    expect(ok.status).toBe(200);
    expect(json.slug).toBe("duplicate-class");
    expect(json.related.length).toBeGreaterThan(0);
    expect((await detailGET(get("/x"), { params: { slug: "does-not-exist" } })).status).toBe(404);
    expect((await detailGET(get("/x"), { params: { slug: "Bad Slug!" } })).status).toBe(400);
  });
  it("search suggestions need 2+ characters", async () => {
    expect((await searchGET(get("/api/search/errors?q=a"))).status).toBe(400);
    const json = await (await searchGET(get("/api/search/errors?q=anr&limit=3"))).json();
    expect(json.items.some((i: { slug: string }) => i.slug === "anr-application-not-responding")).toBe(true);
  });
  it("rate limits public GETs", async () => {
    let last: Response | null = null;
    for (let i = 0; i < 125; i++) last = await listGET(get("/api/errors", "7.7.7.7"));
    expect(last?.status).toBe(429);
  });
});
