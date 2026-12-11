"use client";

import { Button } from "@/components/ui/button";

export default function ResultError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto max-w-3xl space-y-4 px-4 py-10">
      <h1 className="text-2xl font-bold">Could not load this diagnosis</h1>
      <p className="text-muted-foreground">Something went wrong while loading the result. Please try again.</p>
      <Button onClick={reset}>Try again</Button>
    </main>
  );
}
