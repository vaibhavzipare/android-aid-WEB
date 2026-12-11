import type { MetadataRoute } from "next";
import { publicEnv } from "@/lib/env";
import { allErrorSlugs } from "@/lib/errors-repo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = publicEnv.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  const slugs = await allErrorSlugs();
  return [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/diagnose`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/errors`, changeFrequency: "weekly", priority: 0.8 },
    ...slugs.map((slug) => ({ url: `${base}/errors/${slug}`, changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
