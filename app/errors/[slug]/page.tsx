import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CodeBlock } from "@/components/code-block";
import { JsonLd } from "@/components/json-ld";
import { SeverityBadge } from "@/components/severity-badge";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CATEGORY_LABELS } from "@/lib/diagnosis/types";
import { allErrorSlugs, getErrorWithRelated } from "@/lib/errors-repo";

export const revalidate = 3600;

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export async function generateStaticParams() {
  return (await allErrorSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const found = await getErrorWithRelated(params.slug);
  if (!found) return { title: "Error not found", robots: { index: false } };
  const { error } = found;
  const title = `${error.title}: cause and step-by-step fix`;
  return {
    title,
    description: error.summary,
    keywords: error.tags,
    alternates: { canonical: `/errors/${error.slug}` },
    openGraph: { type: "article", title, description: error.summary, url: `/errors/${error.slug}` },
  };
}

export default async function ErrorDetailPage({ params }: { params: { slug: string } }) {
  const found = await getErrorWithRelated(params.slug);
  if (!found) notFound();
  const { error, related } = found;
  const category = CATEGORY_LABELS[error.category];
  const url = `${SITE}/errors/${error.slug}`;

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "TechArticle", headline: error.title, description: error.summary,
        url, mainEntityOfPage: url, inLanguage: "en", articleSection: category, keywords: error.tags.join(", "),
        about: { "@type": "SoftwareApplication", name: "Android", applicationCategory: "MobileApplication" },
        publisher: { "@type": "Organization", name: "Android Aid" },
      }} />
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Errors", item: `${SITE}/errors` },
          { "@type": "ListItem", position: 2, name: category, item: `${SITE}/errors?category=${error.category}` },
          { "@type": "ListItem", position: 3, name: error.title, item: url },
        ],
      }} />

      <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted-foreground">
        <Link href="/errors" className="hover:text-foreground">Errors</Link> /{" "}
        <Link href={`/errors?category=${error.category}`} className="hover:text-foreground">{category}</Link>
      </nav>

      <article className="space-y-6">
        <header className="space-y-3">
          <div className="flex flex-wrap gap-2"><Badge variant="outline">{category}</Badge><SeverityBadge severity={error.severity} /></div>
          <h1 className="text-3xl font-bold tracking-tight">{error.title}</h1>
          <p className="text-lg text-muted-foreground">{error.summary}</p>
        </header>

        <Card><CardHeader><CardTitle>Why it happens</CardTitle></CardHeader>
          <CardContent><p className="leading-relaxed text-muted-foreground">{error.cause}</p></CardContent></Card>

        <section aria-labelledby="fix-h" className="space-y-3">
          <h2 id="fix-h" className="text-lg font-semibold">How to fix it</h2>
          <ol className="space-y-3">
            {error.steps.map((s, i) => (
              <li key={i}><Card className="flex gap-4 p-4">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{i + 1}</span>
                <p className="leading-relaxed">{s}</p>
              </Card></li>
            ))}
          </ol>
        </section>

        {error.code && (
          <section aria-labelledby="code-h" className="space-y-3">
            <h2 id="code-h" className="text-lg font-semibold">Code</h2>
            <CodeBlock code={error.code.content} title={error.code.file} language={error.code.language} />
          </section>
        )}
        {error.commands.length > 0 && (
          <section aria-labelledby="cmd-h" className="space-y-3">
            <h2 id="cmd-h" className="text-lg font-semibold">Terminal commands</h2>
            {error.commands.map((c, i) => <CodeBlock key={i} code={c} title="terminal" />)}
          </section>
        )}

        <Card><CardHeader><CardTitle>Verify the fix</CardTitle></CardHeader>
          <CardContent><ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">{error.verification.map((v, i) => <li key={i}>{v}</li>)}</ul></CardContent></Card>

        {error.risks.length > 0 && (
          <Card className="border-amber-500/30"><CardHeader><CardTitle className="text-amber-500">Possible risks</CardTitle></CardHeader>
            <CardContent><ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">{error.risks.map((r, i) => <li key={i}>{r}</li>)}</ul></CardContent></Card>
        )}

        <section aria-labelledby="ex-h" className="space-y-3">
          <h2 id="ex-h" className="text-lg font-semibold">Example error text</h2>
          <CodeBlock code={error.example} title="log" />
        </section>

        <div className="grid gap-4 sm:grid-cols-2">
          {related.length > 0 && (
            <Card><CardHeader><CardTitle className="text-base">Related errors</CardTitle></CardHeader>
              <CardContent><ul className="space-y-1.5 text-sm">{related.map((r) => (
                <li key={r.slug}><Link href={`/errors/${r.slug}`} className="text-primary hover:underline">{r.title}</Link></li>))}</ul></CardContent></Card>
          )}
          <Card><CardHeader><CardTitle className="text-base">Official documentation</CardTitle></CardHeader>
            <CardContent><a href={error.docsUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline">{new URL(error.docsUrl).hostname}</a></CardContent></Card>
        </div>

        <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div><p className="font-semibold">Is your error slightly different?</p>
            <p className="text-sm text-muted-foreground">Paste it and get a fix based on your exact log.</p></div>
          <Link href="/diagnose" className={buttonVariants({ size: "lg" })}>Diagnose my exact error</Link>
        </Card>
      </article>
    </main>
  );
}
