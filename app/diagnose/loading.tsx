export default function Loading() {
  return (
    <main className="mx-auto max-w-4xl space-y-4 px-4 py-10" aria-busy>
      <div className="h-9 w-2/3 animate-pulse rounded bg-muted" />
      <div className="h-72 animate-pulse rounded-xl bg-muted" />
    </main>
  );
}
