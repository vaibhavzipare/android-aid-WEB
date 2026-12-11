import { describe, expect, it } from "vitest";
import { sanitizeLog } from "../../lib/diagnosis/sanitize";

describe("sanitizeLog", () => {
  it("removes Windows user paths but keeps the file name", () => {
    const { text } = sanitizeLog("Error in C:\\Users\\VAIBHAV\\proj\\app\\build.gradle:5");
    expect(text).not.toContain("VAIBHAV");
    expect(text).toContain("build.gradle");
  });
  it("removes unix home paths", () => {
    const { text } = sanitizeLog("at /Users/john/dev/app/Main.kt:12 and /home/jane/x/Y.java");
    expect(text).not.toMatch(/john|jane/);
    expect(text).toContain("Main.kt");
  });
  it("redacts keys, tokens and passwords", () => {
    const raw = "key AIzaSyA1234567890abcdefghijklmnopqrstuv\ntoken ghp_abcdefghijklmnopqrstuvwxyz0123\nstorePassword=hunter2\nAuthorization: Bearer abcdefghijklmnop12345";
    const { text, redactions } = sanitizeLog(raw);
    expect(text).not.toMatch(/AIza|ghp_|hunter2|abcdefghijklmnop12345/);
    expect(redactions).toBeGreaterThanOrEqual(4);
  });
  it("collapses repeated lines and truncates long logs", () => {
    const repeated = Array(50).fill("same line").join("\n");
    expect(sanitizeLog(repeated).text.split("\n").length).toBe(1);
    const long = Array.from({ length: 2000 }, (_, i) => `line ${i} of the log`).join("\n");
    const r = sanitizeLog(long, 1000);
    expect(r.truncated).toBe(true);
    expect(r.text.length).toBeLessThan(1200);
  });
});
