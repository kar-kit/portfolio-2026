import type { MetadataRoute } from "next";
import { getLastUpdated } from "@/lib/github";
import { site } from "@/lib/site";
import { PART_SLUG } from "./_pc/seo";

// Only indexable, canonical URLs belong here. /plain is excluded on purpose: it is noindex.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const updated = await getLastUpdated();
  const lastModified = updated ? new Date(updated) : new Date();
  return [
    { url: site.url, lastModified, changeFrequency: "monthly", priority: 1 },
    ...Object.values(PART_SLUG).map((slug) => ({
      url: `${site.url}/${slug}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: slug === "projects" || slug === "about" ? 0.9 : 0.7,
    })),
  ];
}
