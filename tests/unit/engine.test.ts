import { describe, expect, it, vi } from "vitest";
import { diagnose, RULE_THRESHOLD } from "../../lib/diagnosis/diagnose";
import { SEED_ERRORS } from "../../lib/seed/errors";

const validAi = {
  error_type: "Build", short_title: "Odd failure", confidence_score: 0.95, likely_cause: "Something unusual.",
  repair_steps: ["Try this"], code_snippets: ["x = 1"], official_documentation_links: [],
};

describe("seed data", () => {
  it("has 30 errors with unique slugs and signatures", () => {
    expect(SEED_ERRORS).toHaveLength(30);
    expect(new Set(SEED_ERRORS.map((e) => e.slug)).size).toBe(30);
    expect(new Set(SEED_ERRORS.map((e) => e.signature)).size).toBe(30);
  });
  it("identifies every example as its own error with rule confidence", async () => {
    const misses: string[] = [];
    for (const e of SEED_ERRORS) {
      const out = await diagnose(e.example, {}, { errors: SEED_ERRORS });
      if (out.result.matched_slug !== e.slug || out.ruleScore < RULE_THRESHOLD) {
        misses.push(`${e.slug} -> ${out.result.matched_slug} (${out.ruleScore.toFixed(2)})`);
      }
    }
    expect(misses).toEqual([]);
  });
});

describe("diagnose", () => {
  it("gives >= 0.90 for an exact signature and does not call the AI", async () => {
    const callAi = vi.fn();
    const out = await diagnose("Duplicate class a.b.C found in modules x and y", {}, { errors: SEED_ERRORS, callAi });
    expect(out.result.matched_slug).toBe("duplicate-class");
    expect(out.result.confidence_score).toBeGreaterThanOrEqual(0.9);
    expect(callAi).not.toHaveBeenCalled();
  });
  it("calls the AI with sanitized text only for unknown errors and clamps confidence", async () => {
    const callAi = vi.fn().mockResolvedValue(validAi);
    const out = await diagnose("weird failure at C:\\Users\\SECRETNAME\\x\\Foo.kt", {}, { errors: SEED_ERRORS, callAi });
    expect(callAi).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(callAi.mock.calls[0][0])).not.toContain("SECRETNAME");
    expect(out.result.source).toBe("ai");
    expect(out.result.confidence_score).toBeLessThanOrEqual(0.69);
    expect(out.result.confidence_score).toBeGreaterThanOrEqual(0.4);
  });
  it("falls back safely when the AI response is invalid or throws", async () => {
    const bad = await diagnose("unknown thing", {}, { errors: SEED_ERRORS, callAi: async () => ({ nope: true }) });
    expect(bad.result.source).toBe("insufficient");
    expect(bad.result.confidence_score).toBeLessThan(0.4);
    const boom = await diagnose("unknown thing", {}, { errors: SEED_ERRORS, callAi: async () => { throw new Error("down"); } });
    expect(boom.result.source).toBe("insufficient");
  });
  it("works without an AI caller", async () => {
    const out = await diagnose("totally unknown", {}, { errors: SEED_ERRORS });
    expect(out.result.source).toBe("insufficient");
  });
});
