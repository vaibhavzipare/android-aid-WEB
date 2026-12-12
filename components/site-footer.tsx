import Image from "next/image";
import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-sm text-muted-foreground">
        <div className="flex items-center gap-3">
          <Image src="/brand/logo-sm.png" alt="" width={28} height={28} className="h-7 w-7" />
          <p>Android Aid. Built to help Android developers fix errors faster.</p>
        </div>
        <nav className="flex gap-5" aria-label="Footer">
          <Link href="/diagnose" className="hover:text-foreground">Diagnose</Link>
          <Link href="/errors" className="hover:text-foreground">Error library</Link>
          <Link href="/developer" className="hover:text-foreground">Developer</Link>
          <Link href="/privacy" className="hover:text-foreground">Privacy</Link>
          <Link href="/terms" className="hover:text-foreground">Terms</Link>
        </nav>
      </div>
    </footer>
  );
}
