import { describe, expect, it } from "vitest";
import { safeNext } from "../../lib/auth";
import { describeResult } from "../../lib/dashboard-data";
import { ProfileSchema } from "../../lib/validation";

describe("safeNext", () => {
  it("allows same-site paths and blocks open redirects", () => {
    expect(safeNext("/diagnose/abc")).toBe("/diagnose/abc");
    for (const bad of ["//evil.com", "https://evil.com", "/\\evil.com", "javascript:alert(1)", "/ok\nSet-Cookie: x", "", null, undefined]) {
      expect(safeNext(bad as string | null | undefined)).toBe("/dashboard");
    }
  });
});

describe("validation", () => {
  it("validates profile fields and treats blanks as empty", () => {
    expect(ProfileSchema.safeParse({ username: "", avatar_url: "", experience_level: "" }).success).toBe(true);
    expect(ProfileSchema.safeParse({ username: "ab" }).success).toBe(false);
    expect(ProfileSchema.safeParse({ username: "good_name1" }).success).toBe(true);
    expect(ProfileSchema.safeParse({ avatar_url: "http://x.com/a.png" }).success).toBe(false);
    expect(ProfileSchema.safeParse({ avatar_url: "https://x.com/a.png" }).success).toBe(true);
    expect(ProfileSchema.safeParse({ experience_level: "guru" }).success).toBe(false);
  });
  it("falls back gracefully for malformed stored results", () => {
    expect(describeResult({ nope: 1 }).title).toBe("Diagnosis");
    expect(describeResult(null).errorType).toBe("Unknown");
  });
});
