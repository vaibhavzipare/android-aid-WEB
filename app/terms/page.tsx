import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The terms for using Android Aid.",
  alternates: { canonical: "/terms" },
};

const CONTACT = "vaibhavzipare@gmail.com";

export default function Page() {
  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-12 leading-relaxed">
      <h1 className="text-3xl font-bold tracking-tight">Terms of Service</h1>
      <p className="text-sm text-muted-foreground">Last updated: December 11, 2026</p>
      <p>By using Android Aid you agree to these terms. If you do not agree, please do not use the service.</p>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">The service</h2>
        <p>Android Aid provides error explanations and suggested fixes for Android development problems, including AI-generated suggestions.</p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Your account</h2>
        <p>You sign in with GitHub. You are responsible for activity on your account and for keeping your GitHub account secure.</p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Acceptable use</h2>
        <ul className="list-disc space-y-1 pl-6">
          <li>Do not abuse, overload or attempt to disrupt the service, or bypass rate limits.</li>
          <li>Do not submit content that is unlawful or that you do not have the right to share.</li>
          <li>Do not paste passwords, API keys or other secrets into the diagnosis tool.</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">No guarantee of accuracy</h2>
        <p>
          Fixes are suggestions, not guarantees. AI-generated answers can be wrong. Review any change before applying it, and back up your project. You use
          the suggestions at your own risk.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Your content</h2>
        <p>
          You keep ownership of the logs you submit. You give us permission to process them to provide the service and to improve it using anonymous
          feedback.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Availability and changes</h2>
        <p>The service is provided &ldquo;as is&rdquo; without warranties. We may change, suspend or discontinue it, or terminate accounts that break these terms.</p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Limitation of liability</h2>
        <p>To the extent permitted by law, we are not liable for any indirect or consequential loss arising from your use of the service.</p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Contact</h2>
        <p>Questions? Email <a className="text-primary hover:underline" href={`mailto:${CONTACT}`}>{CONTACT}</a>.</p>
      </section>

      <p className="text-sm"><Link href="/privacy" className="text-primary hover:underline">Privacy Policy</Link></p>
    </main>
  );
}
