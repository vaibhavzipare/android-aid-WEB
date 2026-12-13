"use client";

import { useMutation } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Loader2, ShieldCheck, Trash2, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import type { DiagnoseResponse } from "@/lib/api-types";
import type { Environment } from "@/lib/diagnosis/types";
import { EXAMPLE_ERRORS } from "@/lib/examples";

const MAX_CHARS = 100_000;
const MAX_FILE_BYTES = 1_000_000;

interface EnvForm {
  agpVersion: string; gradleVersion: string; kotlinVersion: string; jdkVersion: string;
  compileSdk: string; minSdk: string; targetSdk: string; language: string; ui: string;
}
const EMPTY_ENV: EnvForm = {
  agpVersion: "", gradleVersion: "", kotlinVersion: "", jdkVersion: "",
  compileSdk: "", minSdk: "", targetSdk: "", language: "", ui: "",
};

function toEnvironment(f: EnvForm): Environment {
  const num = (v: string) => (v.trim() && Number.isFinite(Number(v)) ? Math.round(Number(v)) : undefined);
  const str = (v: string) => v.trim() || undefined;
  return {
    agpVersion: str(f.agpVersion), gradleVersion: str(f.gradleVersion), kotlinVersion: str(f.kotlinVersion),
    jdkVersion: str(f.jdkVersion), compileSdk: num(f.compileSdk), minSdk: num(f.minSdk), targetSdk: num(f.targetSdk),
    language: f.language === "kotlin" || f.language === "java" ? f.language : undefined,
    ui: f.ui === "xml" || f.ui === "compose" ? f.ui : undefined,
  };
}

export function DiagnoseForm() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [input, setInput] = useState("");
  const [env, setEnv] = useState<EnvForm>(EMPTY_ENV);

  // Text handed over from the homepage input box.
  useEffect(() => {
    try {
      const pre = sessionStorage.getItem("aa:prefill");
      if (pre) { setInput(pre.slice(0, MAX_CHARS)); sessionStorage.removeItem("aa:prefill"); }
    } catch { /* storage unavailable */ }
  }, []);

  const mutation = useMutation<DiagnoseResponse, Error, { input: string; environment: Environment }>({
    mutationFn: async (body) => {
      const res = await fetch("/api/diagnose", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) throw new Error(json?.error ?? `Request failed (${res.status})`);
      return json as DiagnoseResponse;
    },
    onSuccess: (data) => {
      if (data.id) {
        router.push(`/diagnose/${data.id}`);
      } else {
        sessionStorage.setItem("aa:last", JSON.stringify(data));
        router.push("/diagnose/local");
      }
    },
  });

  const canSubmit = input.trim().length >= 5 && !mutation.isPending;
  const setField = (k: keyof EnvForm) => (e: { target: { value: string } }) => setEnv((s) => ({ ...s, [k]: e.target.value }));

  function submit() {
    if (canSubmit) mutation.mutate({ input, environment: toEnvironment(env) });
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!/\.(log|txt)$/i.test(file.name)) return void toast.error("Please choose a .log or .txt file.");
    if (file.size > MAX_FILE_BYTES) return void toast.error("File is too large (max 1 MB).");
    const text = await file.text();
    setInput(text.slice(0, MAX_CHARS));
    toast.success(`Loaded ${file.name}`);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2" aria-label="Example errors">
        <span className="text-sm text-muted-foreground">Try an example:</span>
        {EXAMPLE_ERRORS.map((ex) => (
          <Button key={ex.label} type="button" variant="outline" size="sm" disabled={mutation.isPending} onClick={() => setInput(ex.text)}>
            {ex.label}
          </Button>
        ))}
      </div>

      <div>
        <label htmlFor="error-input" className="mb-1.5 block text-sm font-medium">
          Error, Gradle output, Logcat or stack trace
        </label>
        <Textarea
          id="error-input"
          value={input}
          maxLength={MAX_CHARS}
          disabled={mutation.isPending}
          onChange={(e) => setInput(e.target.value)}
          rows={14}
          spellCheck={false}
          placeholder="Paste your error here…"
          className="min-h-[280px] resize-y font-mono"
        />
        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="font-mono">{input.length.toLocaleString()} / {MAX_CHARS.toLocaleString()}</span>
          <div className="flex gap-2">
            <input ref={fileRef} type="file" accept=".log,.txt,text/plain" className="sr-only" onChange={onFile} aria-label="Upload a .log or .txt file" />
            <Button type="button" variant="outline" size="sm" disabled={mutation.isPending} onClick={() => fileRef.current?.click()}>
              <Upload className="h-3.5 w-3.5" /> Upload .log / .txt
            </Button>
            <Button type="button" variant="ghost" size="sm" disabled={!input || mutation.isPending} onClick={() => setInput("")}>
              <Trash2 className="h-3.5 w-3.5" /> Clear
            </Button>
          </div>
        </div>
      </div>

      <details className="rounded-xl border bg-card p-4">
        <summary className="cursor-pointer text-sm font-medium">Project environment (optional, improves accuracy)</summary>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {([
            ["agpVersion", "AGP version", "8.5.2"], ["gradleVersion", "Gradle version", "8.7"],
            ["kotlinVersion", "Kotlin version", "1.9.24"], ["jdkVersion", "JDK version", "17"],
          ] as const).map(([k, label, ph]) => (
            <div key={k}>
              <label htmlFor={k} className="mb-1 block text-xs text-muted-foreground">{label}</label>
              <Input id={k} value={env[k]} onChange={setField(k)} placeholder={ph} maxLength={32} disabled={mutation.isPending} />
            </div>
          ))}
          {([["compileSdk", "compileSdk", "34"], ["minSdk", "minSdk", "24"], ["targetSdk", "targetSdk", "34"]] as const).map(([k, label, ph]) => (
            <div key={k}>
              <label htmlFor={k} className="mb-1 block text-xs text-muted-foreground">{label}</label>
              <Input id={k} type="number" inputMode="numeric" min={1} max={99} value={env[k]} onChange={setField(k)} placeholder={ph} disabled={mutation.isPending} />
            </div>
          ))}
          <div>
            <label htmlFor="language" className="mb-1 block text-xs text-muted-foreground">Language</label>
            <Select id="language" value={env.language} onChange={setField("language")} disabled={mutation.isPending}>
              <option value="">Not specified</option><option value="kotlin">Kotlin</option><option value="java">Java</option>
            </Select>
          </div>
          <div>
            <label htmlFor="ui" className="mb-1 block text-xs text-muted-foreground">UI toolkit</label>
            <Select id="ui" value={env.ui} onChange={setField("ui")} disabled={mutation.isPending}>
              <option value="">Not specified</option><option value="xml">XML views</option><option value="compose">Jetpack Compose</option>
            </Select>
          </div>
        </div>
      </details>

      {mutation.isError && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm">
          <span>{mutation.error.message}</span>
          <Button type="button" variant="outline" size="sm" onClick={submit}>Retry</Button>
        </div>
      )}

      {mutation.isPending && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <Card className="space-y-3 p-5" aria-live="polite">
            <p className="flex items-center gap-2 text-sm font-medium"><Loader2 className="h-4 w-4 animate-spin text-primary" /> Analyzing your error…</p>
            <div className="h-3 w-2/3 animate-pulse rounded bg-muted" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
          </Card>
        </motion.div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <ShieldCheck className="h-4 w-4 text-primary" aria-hidden />
          Logs are sanitized before analysis. File paths, usernames and tokens are removed.
        </p>
        <Button type="button" size="lg" disabled={!canSubmit} onClick={submit} title={input.trim().length < 5 ? "Paste an error first" : undefined}>
          {mutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Diagnose Error
        </Button>
      </div>
    </div>
  );
}
