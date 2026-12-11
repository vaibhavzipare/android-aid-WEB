import Image from "next/image";
import { cn } from "@/lib/utils";

/** Decorative Android Aid mascot (small, static). */
export function Mascot({ size = 96, className }: { size?: number; className?: string }) {
  return <Image src="/brand/logo-sm.png" alt="" aria-hidden width={size} height={size} className={cn("h-auto", className)} style={{ width: size }} />;
}
