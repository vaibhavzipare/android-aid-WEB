import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { SeverityBadge } from "@/components/severity-badge";
import type { ErrorSummary } from "@/lib/api-types";

export function ErrorCard({ error }: { error: ErrorSummary }) {
  return (
    <Link href={`/errors/${error.slug}`} className="group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <Card className="h-full p-5 transition group-hover:-translate-y-0.5 group-hover:border-primary/50">
        <div className="mb-3 flex flex-wrap gap-2">
          <Badge variant="outline">{error.categoryLabel}</Badge>
          <SeverityBadge severity={error.severity} />
        </div>
        <h2 className="mb-1.5 font-semibold leading-snug group-hover:text-primary">{error.title}</h2>
        <p className="line-clamp-2 text-sm text-muted-foreground">{error.summary}</p>
      </Card>
    </Link>
  );
}
