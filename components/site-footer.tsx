import Image from "next/image";
import Link from "next/link";

const LINKS = [
  { href: "/diagnose", label: "Diagnose" },
  { href: "/errors", label: "Error library" },
  { href: "/developer", label: "Developer" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
];

export function SiteFooter() {
  return (
    <footer className="border-t bg-card/50">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-6 py-8 text-sm text-muted-foreground">
        <div className="flex items-center gap-3">
          <Image src="/brand/logo-sm.png" alt="" width={28} height={28} className="h-7 w-7" />
          <p>Android Aid. Less debugging. More building.</p>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2" aria-label="Footer">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="transition-colors hover:text-foreground">{l.label}</Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
