"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export const NAV = [
  { href: "/", label: "Home" },
  { href: "/errors", label: "Error Library" },
  { href: "/diagnose", label: "Diagnose" },
  { href: "/developer", label: "Developer" },
] as const;

export function NavLinks({ className, linkClassName }: { className?: string; linkClassName?: string }) {
  const path = usePathname();
  return (
    <>
      {NAV.map(({ href, label }) => {
        const active = href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn("text-sm font-medium transition-colors", active ? "text-foreground" : "text-muted-foreground hover:text-foreground", linkClassName, className)}
          >
            {label}
          </Link>
        );
      })}
    </>
  );
}
