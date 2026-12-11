import { Badge } from "@/components/ui/badge";

const MAP = {
  low: { v: "outline", t: "Low" }, medium: { v: "default", t: "Medium" },
  high: { v: "warning", t: "High" }, critical: { v: "danger", t: "Critical" },
} as const;

export function SeverityBadge({ severity }: { severity: keyof typeof MAP }) {
  return <Badge variant={MAP[severity].v}>{MAP[severity].t} severity</Badge>;
}
