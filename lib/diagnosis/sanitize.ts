export interface SanitizeResult {
  text: string;
  redactions: number;
  truncated: boolean;
}

const ANSI = /\u001b\[[0-9;]*[A-Za-z]/g;
const SECRETS: RegExp[] = [
  /AIza[0-9A-Za-z_-]{30,}/g, // Google API keys
  /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g, // JWT
  /\bgh[pousr]_[A-Za-z0-9]{20,}/g, // GitHub tokens
  /\bxox[abprs]-[A-Za-z0-9-]{10,}/g, // Slack tokens
  /\bAKIA[0-9A-Z]{16}\b/g, // AWS access key id
  /\b(?:sk|pk|rk)[-_][A-Za-z0-9_-]{16,}/g, // sk-... style keys
];
const BEARER = /(Bearer\s+)[A-Za-z0-9._~+/=-]{12,}/gi;
const KEY_VALUE =
  /\b((?:api[_-]?key|apikey|access[_-]?token|auth[_-]?token|token|secret|password|passwd|storepass|keypass|keyPassword|storePassword)\s*[=:]\s*)["']?[^\s"',;]+["']?/gi;
const EMAIL = /[\w.+-]+@[\w-]+\.[\w.-]+/g;
const WIN_PATH = /(?:file:\/\/\/)?[A-Za-z]:[\\/][^\s:*?"<>|'()]*/g;
const UNIX_PATH = /(?<![\w.:-])(?:file:\/\/)?\/(?:Users|home|var|opt|tmp|mnt|root|srv)\/[^\s:*?"<>|'()]*/g;

const baseName = (p: string): string => p.split(/[\\/]/).filter(Boolean).pop() ?? "";

/** Strips paths, usernames, secrets and noise; keeps file names and the error itself. */
export function sanitizeLog(raw: string, maxChars = 6000): SanitizeResult {
  let redactions = 0;
  let text = raw.replace(ANSI, "").replace(/\r\n?/g, "\n");

  const swap = (re: RegExp, to: (m: string, g1?: string) => string) => {
    text = text.replace(re, (m: string, g1?: string) => {
      redactions++;
      return to(m, g1);
    });
  };

  for (const re of SECRETS) swap(re, () => "<redacted>");
  swap(BEARER, (_m, g1) => `${g1 ?? ""}<redacted>`);
  swap(KEY_VALUE, (_m, g1) => `${g1 ?? ""}<redacted>`);
  swap(EMAIL, () => "<email>");
  swap(WIN_PATH, (m) => `<path>/${baseName(m.replace(/^file:\/\/\//, ""))}`);
  swap(UNIX_PATH, (m) => `<path>/${baseName(m)}`);

  // Drop consecutive duplicates and lines repeated more than 3 times.
  const seen = new Map<string, number>();
  const out: string[] = [];
  let prev: string | null = null;
  for (const line of text.split("\n")) {
    const l = line.trimEnd();
    if (l === "") {
      if (out.length && out[out.length - 1] !== "") out.push("");
      continue;
    }
    if (l === prev) continue;
    prev = l;
    const n = (seen.get(l) ?? 0) + 1;
    seen.set(l, n);
    if (n <= 3) out.push(l);
  }
  let joined = out.join("\n").trim();

  let truncated = false;
  if (joined.length > maxChars) {
    const head = joined.slice(0, Math.floor(maxChars * 0.55));
    const tail = joined.slice(joined.length - Math.floor(maxChars * 0.35));
    joined = `${head}\n... [${joined.length - head.length - tail.length} characters truncated] ...\n${tail}`;
    truncated = true;
  }
  return { text: joined, redactions, truncated };
}
