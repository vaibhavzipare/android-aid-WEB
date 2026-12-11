import type { CategorySlug } from "./types";

export type CategoryGuess = CategorySlug | "unknown";

export interface Signals {
  category: CategoryGuess;
  exceptionClass: string | null;
  message: string | null;
  dependencies: string[];
  module: string | null;
  frames: string[];
}

// Ordered: first match wins. Covers Gradle, sync, dependency, manifest, stack trace,
// Logcat, ADB, emulator and Compose errors.
const CATEGORY_RULES: [CategorySlug, RegExp][] = [
  ["device-adb", /\badb\b|emulator|\bavd\b|device (offline|unauthorized)|install_failed|no devices\/emulators/i],
  ["manifest", /manifest merger|androidmanifest|uses-sdk|android:exported/i],
  ["release-build", /\br8\b|proguard|minify/i],
  ["performance", /\banr\b|application not responding|leakcanary|has leaked|outofmemory/i],
  ["kotlin-compose", /compose compiler|@composable|kotlincompilerextensionversion|compositionlocal|platform declaration clash|kotlin metadata|smart cast/i],
  ["libraries", /firebase|play-services|retrofit|okhttp|\broom\b|\bhilt\b|dagger|sslhandshake/i],
  ["dependencies", /duplicate class|could not resolve|version conflict|configuration ':/i],
  ["gradle-build", /gradle|execution failed for task|sync failed|\bjdk\b|java \d+|class file major version|minsdk|compilesdk/i],
  ["runtime", /exception|fatal exception|\berror\b|\n\s+at\s+\S+\(/i],
];

const EXCEPTION = /(Caused by:\s*)?((?:[a-z_]\w*\.)+[A-Z][\w$]*(?:Exception|Error))\b(?::\s*([^\n]*))?/g;
const COORD = /\b([a-z][\w-]*(?:\.[\w-]+)+):([\w.-]+)(?::([\w.+-]+))?/g;
const FRAME = /^\s*at\s+[\w.$<>]+\(.*\)\s*$/gm;
const TASK_MODULE =
  /task\s+'?:([\w-]+):|:([\w-]+):(?:compile|merge|process|check|dex|minify|transform|kapt|ksp|lint|package)\w*/;

export function extractSignals(text: string): Signals {
  const category = CATEGORY_RULES.find(([, re]) => re.test(text))?.[0] ?? "unknown";

  let first: { cls: string; msg: string | null } | null = null;
  let lastCaused: { cls: string; msg: string | null } | null = null;
  for (const m of text.matchAll(EXCEPTION)) {
    const hit = { cls: m[2], msg: m[3]?.trim() || null };
    first ??= hit;
    if (m[1]) lastCaused = hit;
  }
  const root = lastCaused ?? first;

  const deps = new Set<string>();
  for (const m of text.matchAll(COORD)) {
    if (/[a-z]/i.test(m[2])) deps.add(m[3] ? `${m[1]}:${m[2]}:${m[3]}` : `${m[1]}:${m[2]}`);
    if (deps.size >= 8) break;
  }

  const modMatch = TASK_MODULE.exec(text);
  const frames = (text.match(FRAME) ?? []).map((f) => f.trim()).slice(0, 6);

  return {
    category,
    exceptionClass: root?.cls ?? null,
    message: root?.msg ?? null,
    dependencies: [...deps],
    module: modMatch ? (modMatch[1] ?? modMatch[2] ?? null) : null,
    frames,
  };
}
