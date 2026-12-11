export default function Loading() {
  return (
    <main className="mx-auto max-w-4xl space-y-4 px-4 py-10" aria-busy>
      <div className="h-9 w-1/3 animate-pulse rounded bg-muted" />
      <div className="grid gap-3 sm:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="h-20 animate-pulse rounded-xl bg-muted" />)}</div>
      <div className="h-64 animate-pulse rounded-xl bg-muted" />
    </main>
  );
}
