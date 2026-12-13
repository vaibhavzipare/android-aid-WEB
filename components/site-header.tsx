import Image from "next/image";
import Link from "next/link";
import { Menu } from "lucide-react";
import { NavLinks } from "@/components/nav-links";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";
import { buttonVariants } from "@/components/ui/button";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-6 px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2.5 font-display text-[17px] font-semibold" aria-label="Android Aid home">
          <Image src="/brand/logo-sm.png" alt="" width={32} height={32} priority className="h-8 w-8" />
          <span className="hidden min-[400px]:inline">Android Aid</span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Primary">
          <NavLinks />
        </nav>

        <div className="flex shrink-0 items-center gap-2.5">
          <ThemeToggle />
          <div className="hidden items-center gap-4 text-sm text-muted-foreground md:flex"><UserMenu /></div>
          <Link href="/diagnose" className={buttonVariants({ size: "sm", className: "hidden sm:inline-flex" })}>Diagnose an Error</Link>

          <details className="group relative md:hidden">
            <summary
              aria-label="Open menu"
              className="flex h-9 w-9 cursor-pointer list-none items-center justify-center rounded-md border bg-card text-muted-foreground [&::-webkit-details-marker]:hidden"
            >
              <Menu className="h-[18px] w-[18px]" aria-hidden />
            </summary>
            <div className="absolute right-0 top-11 w-56 rounded-lg border bg-background p-3 shadow-lg">
              <nav className="flex flex-col gap-3" aria-label="Mobile">
                <NavLinks linkClassName="py-1" />
                <div className="flex gap-4 border-t pt-3 text-sm text-muted-foreground"><UserMenu /></div>
                <Link href="/diagnose" className={buttonVariants({ size: "sm" })}>Diagnose an Error</Link>
              </nav>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
