"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DiagnosisView } from "@/components/diagnosis-view";
import { buttonVariants } from "@/components/ui/button";
import type { DiagnoseResponse } from "@/lib/api-types";
import { DiagnosisResultSchema } from "@/lib/diagnosis/types";

/** Guest result: kept only in this browser tab (sessionStorage), never stored on the server. */
export function LocalResult() {
  const [data, setData] = useState<DiagnoseResponse | null | undefined>(undefined);
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("aa:last");
      const parsed = raw ? (JSON.parse(raw) as DiagnoseResponse) : null;
      const ok = parsed && DiagnosisResultSchema.safeParse(parsed.result).success;
      setData(ok ? parsed : null);
    } catch {
      setData(null);
    }
  }, []);

  if (data === undefined) return <div className="h-40 animate-pulse rounded-xl bg-muted" aria-label="Loading result" />;
  if (data === null) {
    return (
      <div className="space-y-3">
        <p className="text-muted-foreground">No recent diagnosis found in this tab.</p>
        <Link href="/diagnose" className={buttonVariants()}>Diagnose an error</Link>
      </div>
    );
  }
  return <DiagnosisView diagnosisId={null} signedIn={false} result={data.result} related={data.related} initialWorked={null} initialSaved={false} notice={data.notice} />;
}
