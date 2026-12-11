import Link from "next/link";
import { Mascot } from "@/components/mascot";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-md space-y-4 px-4 py-20 text-center">
      <Mascot size={120} className="mx-auto" />
      <h1 className="text-2xl font-bold">Page not found</h1>
      <p className="text-muted-foreground">That page does not exist. Let us get you back to fixing errors.</p>
      <div className="flex justify-center gap-3">
        <Link href="/" className={buttonVariants({ variant: "outline" })}>Home</Link>
        <Link href="/diagnose" className={buttonVariants()}>Diagnose an error</Link>
      </div>
    </main>
  );
}
