export function confidenceBand(score: number): { label: string; bar: string } {
  if (score >= 0.9) return { label: "Exact database match", bar: "bg-primary" };
  if (score >= 0.7) return { label: "Strong likely match", bar: "bg-primary/80" };
  if (score >= 0.4) return { label: "AI-assisted diagnosis", bar: "bg-amber-500" };
  return { label: "More context needed", bar: "bg-red-500" };
}

export function ConfidenceMeter({ score }: { score: number }) {
  const pct = Math.round(score * 100);
  const band = confidenceBand(score);
  return (
    <div role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Confidence" className="w-full max-w-sm">
      <div className="mb-1 flex justify-between text-xs text-muted-foreground">
        <span>{band.label}</span>
        <span className="font-mono">{pct}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div className={`h-full rounded-full ${band.bar} transition-all`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
