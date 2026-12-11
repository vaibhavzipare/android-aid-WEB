import { describe, expect, it } from "vitest";
import { rowToKnownError, type ErrorRow } from "../../lib/diagnosis/load-errors";

const row: ErrorRow = {
  id: "e1", slug: "x-error", title: "X error", raw_pattern: ["x error"], normalized_signature: "x error",
  summary: "A short summary of x.", cause: "A longer cause for x.", severity: "low", tags: ["x"],
  official_docs_url: "https://developer.android.com/x", example_error: "x error happened here",
  error_categories: { slug: "runtime" },
  fixes: [{ id: "f1", steps: ["do a thing"], code_snippet: "val a = 1", commands: ["ls"], applies_to: { file: "A.kt", language: "kotlin" },
    verification_steps: ["it works"], possible_risks: [], is_verified: true }],
};

describe("rowToKnownError", () => {
  it("maps a database row to a KnownError", () => {
    const m = rowToKnownError(row);
    expect(m?.fixId).toBe("f1");
    expect(m?.error.category).toBe("runtime");
    expect(m?.error.code?.file).toBe("A.kt");
  });
  it("skips rows that fail validation", () => {
    expect(rowToKnownError({ ...row, error_categories: { slug: "nonsense" } })).toBeNull();
    expect(rowToKnownError({ ...row, fixes: [] })).toBeNull();
  });
});
