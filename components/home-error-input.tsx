"use client";

import { ClipboardPaste, Search, UploadCloud, Zap } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { EXAMPLE_ERRORS } from "@/lib/examples";

const MAX_CHARS = 100_000;
const MAX_FILE_BYTES = 1_000_000;
export const PREFILL_KEY = "aa:prefill";

export function HomeErrorInput() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");

  function go() {
    if (text.trim().length < 5) return void toast.error("Paste an error first (at least a few characters).");
    try { sessionStorage.setItem(PREFILL_KEY, text.slice(0, MAX_CHARS)); } catch { /* storage unavailable */ }
    router.push("/diagnose");
  }

  async function pasteClipboard() {
    try {
      const t = await navigator.clipboard.readText();
      if (t) setText(t.slice(0, MAX_CHARS));
    } catch {
      toast.error("Couldn't read the clipboard. Paste with Ctrl/Cmd+V instead.");
    }
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!/\.(log|txt)$/i.test(file.name)) return void toast.error("Please choose a .log or .txt file.");
    if (file.size > MAX_FILE_BYTES) return void toast.error("File is too large (max 1 MB).");
    setText((await file.text()).slice(0, MAX_CHARS));
    toast.success(`Loaded ${file.name}`);
  }

  return (
    <div className="overflow-hidden rounded-xl border bg-background">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-card px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-border" aria-hidden /><span className="h-2.5 w-2.5 rounded-full bg-border" aria-hidden /><span className="h-2.5 w-2.5 rounded-full bg-border" aria-hidden />
          <span className="ml-2 font-mono text-xs text-muted-foreground">android-studio-console.log</span>
        </div>
        <div className="flex items-center gap-1">
          <Button type="button" variant="ghost" size="sm" onClick={pasteClipboard}><ClipboardPaste className="h-3.5 w-3.5" /> Paste from clipboard</Button>
          <input ref={fileRef} type="file" accept=".log,.txt,text/plain" className="sr-only" onChange={onFile} aria-label="Upload a .log or .txt file" />
          <Button type="button" variant="ghost" size="sm" onClick={() => fileRef.current?.click()}><UploadCloud className="h-3.5 w-3.5" /> Upload error log</Button>
        </div>
      </div>
      <label htmlFor="home-error-input" className="sr-only">Paste your Android error</label>
      <textarea
        id="home-error-input"
        value={text}
        maxLength={MAX_CHARS}
        onChange={(e) => setText(e.target.value)}
        rows={6}
        spellCheck={false}
        placeholder="Paste your Gradle build failure, Logcat exception, Manifest merger error, or ADB output here…"
        className="block w-full resize-y bg-background p-4 font-mono text-[13px] leading-relaxed placeholder:text-muted-foreground focus:outline-none"
      />
      <div className="flex flex-wrap items-center justify-between gap-3 border-t bg-card px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted-foreground">Try an example:</span>
          {EXAMPLE_ERRORS.slice(0, 3).map((ex) => (
            <Button key={ex.label} type="button" variant="outline" size="sm" onClick={() => setText(ex.text)}>
              <Zap className="h-3 w-3 text-primary" aria-hidden /> {ex.label}
            </Button>
          ))}
        </div>
        <Button type="button" onClick={go}><Search className="h-4 w-4" aria-hidden /> Diagnose</Button>
      </div>
    </div>
  );
}
