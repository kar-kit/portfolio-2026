import Link from "next/link";
import type { Metadata } from "next";
import { About } from "@/app/_components/About";
import { CaseStudies } from "@/app/_components/CaseStudies";
import { Contact } from "@/app/_components/Contact";
import { GithubActivity } from "@/app/_components/GithubActivity";
import { Homelab } from "@/app/_components/Homelab";
import { hasCv } from "@/lib/cv";
import { jsonLd } from "@/lib/jsonld";
import { site } from "@/lib/site";
import { Achievements, CpuPanel, RamPanel } from "./Panels";
import { PcBuild } from "./PcBuild";
import { PART_SEO, pathFor } from "./seo";
import type { PartId } from "./parts";

/** Per-URL metadata: its own title, description, canonical and share card text. */
export function partMetadata(part: PartId | null): Metadata {
  const seo = PART_SEO[part ?? "home"];
  const path = pathFor(part);
  return {
    title: { absolute: seo.title },
    description: seo.description,
    alternates: { canonical: path },
    openGraph: {
      type: "profile",
      firstName: "Joey",
      lastName: "Pang",
      locale: site.locale,
      url: path,
      siteName: site.name,
      title: seo.title,
      description: seo.description,
      // Declared explicitly: a page-level openGraph block replaces the inherited one, image included.
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${site.name}: ${site.motto}` }],
    },
    twitter: { card: "summary_large_image", title: seo.title, description: seo.description, images: ["/twitter-image"] },
  };
}

/** The PC, opened on `part` (or closed, for the homepage). Each panel is the live site's own section. */
export function PcPage({ part }: { part: PartId | null }) {
  const panels = {
    me: <About />,
    cpu: <CpuPanel hasCv={hasCv} />,
    ram: <RamPanel />,
    ssd: (
      <>
        <Achievements />
        <CaseStudies />
      </>
    ),
    gpu: <GithubActivity />,
    nic: <Homelab />,
    io: <Contact />,
  };
  return (
    <main>
      {part === null && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      )}
      <PcBuild panels={panels} hasCv={hasCv} initialPart={part} />
      <noscript>
        <p className="gutter py-6 font-mono text-sm">
          This page is an interactive 3D view and needs JavaScript. <Link href="/plain">Read the plain version.</Link>
        </p>
      </noscript>
    </main>
  );
}
