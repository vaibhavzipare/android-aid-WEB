import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/diagnosis/load-errors", async () => {
  const { SEED_ERRORS } = await import("@/lib/seed/errors");
  return { loadKnownErrors: async () => ({ errors: SEED_ERRORS, refs: new Map(), source: "seed" }) };
});

import robots from "@/app/robots";
import sitemap from "@/app/sitemap";

describe("SEO files", () => {
  it("sitemap lists static pages and every error page", async () => {
    const urls = (await sitemap()).map((e) => e.url);
    expect(urls.filter((u) => u.includes("/errors/"))).toHaveLength(30);
    expect(urls.some((u) => u.endsWith("/diagnose"))).toBe(true);
  });
  it("robots blocks private areas and points to the sitemap", () => {
    const r = robots();
    const rule = Array.isArray(r.rules) ? r.rules[0] : r.rules;
    expect(rule.disallow).toEqual(expect.arrayContaining(["/api/", "/dashboard", "/auth/"]));
    expect(String(r.sitemap)).toMatch(/\/sitemap\.xml$/);
  });
});
