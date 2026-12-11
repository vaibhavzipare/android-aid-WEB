import { CopyButton } from "@/components/copy-button";

export function CodeBlock({ code, title, language }: { code: string; title?: string; language?: string }) {
  return (
    <div className="overflow-hidden rounded-lg border bg-muted/40">
      <div className="flex items-center justify-between gap-2 border-b px-3 py-1.5">
        <span className="truncate font-mono text-xs text-muted-foreground">
          {title ?? "snippet"}
          {language ? ` · ${language}` : ""}
        </span>
        <CopyButton text={code} />
      </div>
      <pre className="overflow-x-auto p-3 font-mono text-sm leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}
