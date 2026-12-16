import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
import { Providers } from "@/components/providers";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

// Fonts are bundled with the app (app/fonts) so builds never depend on fetching from Google.
const sans = localFont({ src: "./fonts/inter-latin-wght-normal.woff2", weight: "100 900", variable: "--font-sans", display: "swap" });
const display = localFont({ src: "./fonts/space-grotesk-latin-wght-normal.woff2", weight: "300 700", variable: "--font-display", display: "swap" });
const mono = localFont({ src: "./fonts/jetbrains-mono-latin-wght-normal.woff2", weight: "100 800", variable: "--font-mono", display: "swap" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Android Aid: Fix Android errors faster", template: "%s | Android Aid" },
  description:
    "Paste a Gradle, Logcat, dependency, manifest or runtime error and get a clear step-by-step fix.",
  openGraph: { type: "website", siteName: "Android Aid" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark scroll-smooth" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem("aa-theme");document.documentElement.classList.toggle("dark",t?t==="dark":true)}catch(e){}`,
          }}
        />
      </head>
      <body className={`${sans.variable} ${display.variable} ${mono.variable} flex min-h-screen flex-col font-sans`}>
        <Providers>
          <SiteHeader />
          <div className="flex-1">{children}</div>
          <SiteFooter />
        </Providers>
        <Providers>
  <SiteHeader />
  <div className="flex-1">{children}</div>
  <SiteFooter />
</Providers>
<Analytics />
      </body>
    </html>
  );
}
