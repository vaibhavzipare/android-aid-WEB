"use client";

import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Suggestion { slug: string; title: string; categoryLabel: string }

export function ErrorSearchBox({ defaultValue = "", category, severity }: { defaultValue?: string; category?: string; severity?: string }) {
  const [q, setQ] = useState(defaultValue);
  const [debounced, setDebounced] = useState(defaultValue.trim());
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(q.trim()), 250);
    return () => clearTimeout(t);
  }, [q]);

  const { data } = useQuery<{ items: Suggestion[]; total: number }>({
    queryKey: ["error-suggest", debounced],
    enabled: debounced.length >= 2,
    queryFn: async () => {
      const res = await fetch(`/api/search/errors?q=${encodeURIComponent(debounced)}`);
      if (!res.ok) throw new Error("Search failed");
      return res.json();
    },
  });
  const show = open && debounced.length >= 2 && (data?.items.length ?? 0) > 0;

  return (
    <form action="/errors" method="get" role="search" className="relative flex gap-2">
      {category && <input type="hidden" name="category" value={category} />}
      {severity && <input type="hidden" name="severity" value={severity} />}
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" aria-hidden />
        <Input name="q" value={q} onChange={(e) => setQ(e.target.value)} onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)} className="pl-9" placeholder="Search errors, e.g. duplicate class, ANR, manifest"
          aria-label="Search the error library" autoComplete="off" maxLength={100} />
        {show && (
          <ul className="absolute z-10 mt-1 w-full overflow-hidden rounded-lg border bg-card shadow-lg" aria-label="Suggestions">
            {data?.items.map((s) => (
              <li key={s.slug}>
                <Link href={`/errors/${s.slug}`} className="flex items-center justify-between gap-3 px-3 py-2 text-sm hover:bg-accent">
                  <span>{s.title}</span><span className="text-xs text-muted-foreground">{s.categoryLabel}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
      <Button type="submit">Search</Button>
    </form>
  );
}
