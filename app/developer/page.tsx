import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Github, Instagram, Linkedin, Mail } from "lucide-react";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { DEVELOPER } from "@/lib/developer";

export const metadata: Metadata = {
  title: "About the developer",
  description: `Meet ${DEVELOPER.name}, the developer behind Android Aid, and find ways to get in touch.`,
  alternates: { canonical: "/developer" },
};

const CONTACTS = [
  { label: "LinkedIn", value: DEVELOPER.linkedin.label, href: DEVELOPER.linkedin.url, Icon: Linkedin },
  { label: "Instagram", value: `@${DEVELOPER.instagram.handle}`, href: DEVELOPER.instagram.url, Icon: Instagram },
  { label: "GitHub", value: `@${DEVELOPER.github.handle}`, href: DEVELOPER.github.url, Icon: Github },
  { label: "Email", value: DEVELOPER.email, href: `mailto:${DEVELOPER.email}`, Icon: Mail },
] as const;

export default function Page() {
  return (
    <main className="mx-auto max-w-3xl space-y-10 px-4 py-12">
      <header className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
        <Image src="/brand/logo.png" alt="" width={96} height={96} className="h-24 w-24" />
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">{DEVELOPER.name}</h1>
          <p className="text-muted-foreground">{DEVELOPER.role}</p>
        </div>
      </header>

      <section className="space-y-3 leading-relaxed">
        <h2 className="text-xl font-semibold">About Android Aid</h2>
        <p>
          Android Aid helps Android developers fix build and runtime errors faster. Paste a Gradle, Logcat, stack trace or ADB error and get a clear,
          step-by-step fix. Known errors come from a curated library, and AI only steps in when there is no confident match.
        </p>
        <p>Have feedback, found a wrong fix, or want to work together? Reach out on any of the channels below.</p>
      </section>

      <section className="space-y-4" aria-labelledby="contact">
        <h2 id="contact" className="text-xl font-semibold">Get in touch</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {CONTACTS.map(({ label, value, href, Icon }) => (
            <li key={label}>
              <Card className="transition-colors hover:border-primary/50">
                <a
                  href={href}
                  {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer me" } : {})}
                  className="flex items-center gap-4 p-4"
                >
                  <Icon className="h-6 w-6 shrink-0 text-primary" aria-hidden />
                  <span className="min-w-0">
                    <span className="block text-sm text-muted-foreground">{label}</span>
                    <span className="block truncate font-medium">{value}</span>
                  </span>
                </a>
              </Card>
            </li>
          ))}
        </ul>
      </section>

      <div>
        <Link href="/diagnose" className={buttonVariants()}>Try Android Aid</Link>
      </div>
    </main>
  );
}
