import Image from "next/image";
import Link from "next/link";
import { UserMenu } from "@/components/user-menu";
import { buttonVariants } from "@/components/ui/button";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
      <nav className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4" aria-label="Main">
        <Link href="/" className="flex items-center gap-2.5 font-semibold" aria-label="Android Aid home">
          <Image src="/brand/logo-sm.png" alt="" width={32} height={32} priority className="h-8 w-8" />
          <span className="hidden tracking-tight min-[400px]:inline">Android Aid</span>
        </Link>
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <Link href="/errors" className="hover:text-foreground">Errors</Link>
          <UserMenu />
          <Link href="/diagnose" className={buttonVariants({ size: "sm" })}>Diagnose</Link>
        </div>
      </nav>
    </header>
  );
}
