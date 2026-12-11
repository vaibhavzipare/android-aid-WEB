import { describe, expect, it } from "vitest";
import { filterErrors, relatedErrors, scoreError, tokenize } from "../../lib/errors-search";
import { SEED_ERRORS } from "../../lib/seed/errors";

describe("error search", () => {
  it("finds errors by title words and requires every token", () => {
    expect(filterErrors(SEED_ERRORS, { q: "duplicate class" }).items[0].slug).toBe("duplicate-class");
    expect(filterErrors(SEED_ERRORS, { q: "duplicate zzzzqq" }).total).toBe(0);
  });
  it("filters by category and severity, and paginates", () => {
    const rt = filterErrors(SEED_ERRORS, { category: "runtime" });
    expect(rt.items.every((e) => e.category === "runtime")).toBe(true);
    const hi = filterErrors(SEED_ERRORS, { severity: "high" });
    expect(hi.items.every((e) => e.severity === "high")).toBe(true);
    const all = filterErrors(SEED_ERRORS, { pageSize: 12 });
    expect(all.total).toBe(30);
    expect(all.pageCount).toBe(3);
    expect(filterErrors(SEED_ERRORS, { page: 99, pageSize: 12 }).page).toBe(3);
  });
  it("tokenizes safely and scores zero on no match", () => {
    expect(tokenize("  A   b ")).toEqual(["a", "b"]);
    expect(scoreError(SEED_ERRORS[0], ["qqqqzzzz"])).toBe(0);
  });
  it("suggests related errors from the same category or tags", () => {
    const d = SEED_ERRORS.find((e) => e.slug === "duplicate-class")!;
    const rel = relatedErrors(d, SEED_ERRORS);
    expect(rel.length).toBeGreaterThan(0);
    expect(rel.some((e) => e.slug === d.slug)).toBe(false);
  });
});
