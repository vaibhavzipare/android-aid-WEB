import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Android Aid collects, uses and protects your data.",
  alternates: { canonical: "/privacy" },
};

const CONTACT = "vaibhavzipare@gmail.com";

export default function Page() {
  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-12 leading-relaxed">
      <h1 className="text-3xl font-bold tracking-tight">Privacy Policy</h1>
      <p className="text-sm text-muted-foreground">Last updated: December 11, 2026</p>
      <p>
        Android Aid (&ldquo;we&rdquo;, &ldquo;the service&rdquo;) helps Android developers diagnose build and runtime errors. This policy explains what
        data we collect and how we use it.
      </p>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Information we collect</h2>
        <ul className="list-disc space-y-1 pl-6">
          <li><strong>GitHub account details.</strong> When you sign in with GitHub we receive your email address, username and profile picture. We never see your GitHub password.</li>
          <li><strong>Error logs you submit.</strong> The text you paste into the diagnosis tool, and the diagnosis we generate from it.</li>
          <li><strong>Your activity.</strong> Saved fixes, &ldquo;worked / did not work&rdquo; feedback, and optional profile fields (username, experience level).</li>
          <li><strong>Basic technical data.</strong> Standard server logs such as IP address and request time, used for security and rate limiting.</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">How we use it</h2>
        <ul className="list-disc space-y-1 pl-6">
          <li>To sign you in and keep your diagnosis history and saved fixes.</li>
          <li>To generate diagnoses and improve the accuracy of our error library using feedback.</li>
          <li>To prevent abuse and keep the service secure.</li>
        </ul>
        <p>We do not sell your personal information and we do not use it for advertising.</p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Error logs and AI processing</h2>
        <p>
          Before a log is analysed we automatically remove file paths, usernames, API keys, tokens, passwords and email addresses. If the error is not in
          our library, the cleaned text may be sent to Google&rsquo;s Gemini API to generate a suggested fix. Please still avoid pasting secrets or
          confidential code.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Service providers</h2>
        <p>We rely on these providers to run the service, and they process data on our behalf:</p>
        <ul className="list-disc space-y-1 pl-6">
          <li><strong>Supabase</strong> for authentication and database storage.</li>
          <li><strong>GitHub</strong> for GitHub sign-in.</li>
          <li><strong>Google</strong> for the Gemini API.</li>
          <li><strong>Vercel</strong> for hosting.</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Cookies</h2>
        <p>We use only essential cookies that keep you signed in. We do not use advertising or tracking cookies.</p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Retention and deletion</h2>
        <p>
          We keep your data while your account exists. You can delete individual diagnoses from your dashboard. To delete your account and all associated
          data, email us at <a className="text-primary hover:underline" href={`mailto:${CONTACT}`}>{CONTACT}</a> and we will remove it.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Your rights</h2>
        <p>You can ask us to access, correct or delete your personal data at any time by contacting us below.</p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Children</h2>
        <p>The service is not directed at children under 13 and we do not knowingly collect their data.</p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Changes to this policy</h2>
        <p>If we change this policy we will update the date above. Continued use of the service means you accept the updated policy.</p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Contact</h2>
        <p>Questions? Email <a className="text-primary hover:underline" href={`mailto:${CONTACT}`}>{CONTACT}</a>.</p>
      </section>

      <p className="text-sm"><Link href="/terms" className="text-primary hover:underline">Terms of Service</Link></p>
    </main>
  );
}
