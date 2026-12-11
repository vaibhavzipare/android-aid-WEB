import Link from "next/link";
import { Mascot } from "@/components/mascot";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-3xl space-y-4 px-4 py-16 text-center">
      <Mascot size={96} className="mx-auto" />
      <h1 className="text-2xl font-bold">We could not find that error</h1>
      <p className="text-muted-foreground">It may have been renamed. Browse the library or paste your error for a direct diagnosis.</p>
      <div className="flex justify-center gap-3">
        <Link href="/errors" className={buttonVariants({ variant: "outline" })}>Browse errors</Link>
        <Link href="/diagnose" className={buttonVariants()}>Diagnose my error</Link>
      </div>
    </main>
  );
}
