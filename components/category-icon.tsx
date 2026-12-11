import { Bug, Code2, FileText, Gauge, Hammer, Library, Package, Shield, Smartphone, type LucideIcon } from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  hammer: Hammer, package: Package, "file-text": FileText, bug: Bug, smartphone: Smartphone,
  code: Code2, shield: Shield, library: Library, gauge: Gauge,
};

export function CategoryIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name] ?? Bug;
  return <Icon className={className} aria-hidden />;
}
