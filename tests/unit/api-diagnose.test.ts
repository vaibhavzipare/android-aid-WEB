import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/supabase/server", () => ({
  createClient: () => ({ auth: { getUser: async () => ({ data: { user: null } }) } }),
}));
vi.mock("@/lib/diagnosis/load-errors", async () => {
  const { SEED_ERRORS } = await import("@/lib/seed/errors");
  return { loadKnownErrors: async () => ({ errors: SEED_ERRORS, refs: new Map(), source: "seed" }) };
});

import { POST } from "@/app/api/diagnose/route";
import { resetRateLimits } from "@/lib/rate-limit";

const req = (body: unknown, ip = "1.1.1.1") =>
  new Request("http://localhost/api/diagnose", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": ip },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });

describe("POST /api/diagnose", () => {
  beforeEach(() => resetRateLimits());

  it("diagnoses a known error for a guest without saving", async () => {
    const res = await POST(req({ input: "Execution failed for task ':app:checkDebugDuplicateClasses'. Duplicate class a.B found in modules x and y" }));
    const json = await res.json();
    expect(res.status).toBe(200);
    expect(json.id).toBeNull();
    expect(json.result.matched_slug).toBe("duplicate-class");
    expect(json.result.confidence_score).toBeGreaterThanOrEqual(0.9);
  });
  it("removes paths and secrets and reports redactions", async () => {
    const res = await POST(req({ input: "java.lang.NullPointerException at C:\\Users\\SECRETNAME\\a\\B.kt password=hunter2" }));
    const json = await res.json();
    expect(json.redactions).toBeGreaterThan(0);
    expect(JSON.stringify(json)).not.toMatch(/SECRETNAME|hunter2/);
  });
  it("rejects invalid bodies with 400", async () => {
    expect((await POST(req("not json"))).status).toBe(400);
    expect((await POST(req({ input: "" }))).status).toBe(400);
    expect((await POST(req({ input: "x".repeat(100_001) }))).status).toBe(400);
  });
  it("returns the safe fallback (no AI configured) for unknown errors", async () => {
    const json = await (await POST(req({ input: "something completely unknown happened" }))).json();
    expect(json.result.source).toBe("insufficient");
    expect(json.notice).toMatch(/not configured/i);
  });
  it("rate limits with 429 and Retry-After", async () => {
    let last: Response | null = null;
    for (let i = 0; i < 16; i++) last = await POST(req({ input: "adb: error: no devices/emulators found" }, "9.9.9.9"));
    expect(last?.status).toBe(429);
    expect(last?.headers.get("Retry-After")).toBeTruthy();
  });
});
