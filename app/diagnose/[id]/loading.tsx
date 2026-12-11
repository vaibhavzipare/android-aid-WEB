export default function Loading() {
  return (
    <main className="mx-auto max-w-3xl space-y-4 px-4 py-10" aria-busy>
      <div className="h-8 w-1/2 animate-pulse rounded bg-muted" />
      <div className="h-24 animate-pulse rounded-xl bg-muted" />
      <div className="h-24 animate-pulse rounded-xl bg-muted" />
    </main>
  );
}
