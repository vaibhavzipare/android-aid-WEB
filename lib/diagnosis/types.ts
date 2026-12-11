import { z } from "zod";

export const SeveritySchema = z.enum(["low", "medium", "high", "critical"]);
export type Severity = z.infer<typeof SeveritySchema>;
export const CategorySlugSchema = z.enum([
  "gradle-build", "dependencies", "manifest", "runtime", "device-adb",
  "kotlin-compose", "release-build", "libraries", "performance",
]);
export type CategorySlug = z.infer<typeof CategorySlugSchema>;

export const CATEGORY_LABELS: Record<CategorySlug, string> = {
  "gradle-build": "Gradle & Build",
  dependencies: "Dependencies",
  manifest: "Manifest",
  runtime: "Runtime crash",
  "device-adb": "Device & ADB",
  "kotlin-compose": "Kotlin & Compose",
  "release-build": "R8 & Release build",
  libraries: "Library setup",
  performance: "Performance",
};

/** A curated, verified error. `patterns` are case-insensitive regex sources. */
export const KnownErrorSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(3),
  category: CategorySlugSchema,
  severity: SeveritySchema,
  patterns: z.array(z.string()).min(1),
  signature: z.string().min(3),
  summary: z.string().min(10),
  cause: z.string().min(10),
  steps: z.array(z.string()).min(1),
  commands: z.array(z.string()).default([]),
  code: z.object({ file: z.string().optional(), language: z.string(), content: z.string() }).optional(),
  verification: z.array(z.string()).min(1),
  risks: z.array(z.string()).default([]),
  tags: z.array(z.string()).min(1),
  docsUrl: z.string().url(),
  example: z.string().min(10),
});
export type KnownError = z.infer<typeof KnownErrorSchema>;
export type KnownErrorInput = z.input<typeof KnownErrorSchema>;

export const EnvironmentSchema = z
  .object({
    agpVersion: z.string().max(32).optional(),
    gradleVersion: z.string().max(32).optional(),
    kotlinVersion: z.string().max(32).optional(),
    jdkVersion: z.string().max(32).optional(),
    compileSdk: z.number().int().min(1).max(99).optional(),
    minSdk: z.number().int().min(1).max(99).optional(),
    targetSdk: z.number().int().min(1).max(99).optional(),
    language: z.enum(["kotlin", "java"]).optional(),
    ui: z.enum(["xml", "compose"]).optional(),
  })
  .default({});
export type Environment = z.infer<typeof EnvironmentSchema>;

const CodeSnippetSchema = z.object({
  file: z.string().optional(),
  language: z.string().optional(),
  code: z.string(),
});
// Gemini sometimes returns plain strings for snippets; accept both.
const SnippetOrString = z.union([CodeSnippetSchema, z.string().transform((code) => ({ code, file: undefined as string | undefined, language: undefined as string | undefined }))]);

/** Shape the AI must return (also the shape of every diagnosis result). */
export const AiResponseSchema = z.object({
  error_type: z.string().min(1),
  short_title: z.string().min(1),
  confidence_score: z.number().min(0).max(1),
  likely_cause: z.string().min(1),
  affected_files: z.array(z.string()).default([]),
  repair_steps: z.array(z.string()).min(1),
  code_snippets: z.array(SnippetOrString).default([]),
  terminal_commands: z.array(z.string()).default([]),
  verification_steps: z.array(z.string()).default([]),
  possible_risks: z.array(z.string()).default([]),
  related_search_queries: z.array(z.string()).default([]),
  official_documentation_links: z.array(z.string().url()).default([]),
});
export type AiResponse = z.infer<typeof AiResponseSchema>;

export type DiagnosisSource = "rule" | "ai" | "insufficient";
export type DiagnosisResult = AiResponse & {
  source: DiagnosisSource;
  matched_slug: string | null;
  related_slugs: string[];
};

export const DiagnosisResultSchema = AiResponseSchema.extend({
  source: z.enum(["rule", "ai", "insufficient"]),
  matched_slug: z.string().nullable(),
  related_slugs: z.array(z.string()),
});
