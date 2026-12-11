import { z } from "zod";

const blank = (v: unknown) => (typeof v === "string" && v.trim() === "" ? undefined : v);

export const ProfileSchema = z.object({
  username: z.preprocess(blank, z.string().trim().regex(/^[a-zA-Z0-9_]{3,30}$/, "Use 3-30 letters, numbers or underscores.").optional()),
  avatar_url: z.preprocess(
    blank,
    z.string().trim().max(300, "URL is too long.").url("Enter a valid URL.").refine((u) => u.startsWith("https://"), "Use an https:// URL.").optional(),
  ),
  experience_level: z.preprocess(blank, z.enum(["beginner", "intermediate", "advanced"]).optional()),
});
