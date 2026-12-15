import { About } from "@/app/_components/About";
import { CaseStudies } from "@/app/_components/CaseStudies";
import { Contact } from "@/app/_components/Contact";
import { Footer } from "@/app/_components/Footer";
import { GithubActivity } from "@/app/_components/GithubActivity";
import { Header } from "@/app/_components/Header";
import { Hero } from "@/app/_components/Hero";
import { Homelab } from "@/app/_components/Homelab";
import type { Metadata } from "next";

// The classic scrolling page. The PC at / is the homepage now; this stays as a plain, fast, text-first version.
export const metadata: Metadata = {
  title: "Plain version",
  robots: { index: false, follow: true },
  // No canonical: pairing noindex with a canonical to another URL sends Google mixed signals.
  alternates: { canonical: null },
};

// GitHub data is re-fetched at most hourly.
export const revalidate = 3600;

export default function Home() {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-20 rounded-control bg-accent px-4 py-2 text-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3 hover:text-ink"
      >
        Skip to content
      </a>
      <Header />
      <main id="main">
        <Hero />
        <About />
        <CaseStudies />
        <Homelab />
        <GithubActivity />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
