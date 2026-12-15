import Link from "next/link";
import type { ReactNode } from "react";
import { Stat, Tags } from "@/app/_components/ui";

// Panels that only exist on this route. The rest (About, case studies, homelab, GitHub, contact)
// are the live site's own section components, rendered by page.tsx, so there is one copy of the words.

// lib/cv.ts reads the filesystem, so the client bundle gets the path as a constant and the
// server tells it (via `hasCv`) whether the file actually exists.
const CV_HREF = "/joey-pang-cv.pdf";

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-line pt-5">
      <h3 className="mb-3 font-mono text-[13px] text-ink-3">{title}</h3>
      {children}
    </section>
  );
}

function Lead({ children }: { children: ReactNode }) {
  return <p className="text-lg leading-snug text-pretty text-ink">{children}</p>;
}

/* ───────────── CPU: core ───────────── */
export function CpuPanel({ hasCv }: { hasCv: boolean }) {
  return (
    <div className="flex max-w-[680px] flex-col gap-6">
      <Lead>
        Full-stack engineer, ready for a graduate role that ships to real users. BSc Computer Science, First Class
        Honours, Brunel University London, 2026.
      </Lead>
      <div className="grid grid-cols-2 gap-5">
        <Stat size="lg" value="1,188" label="automated tests · SticksNBoulders" />
        <Stat size="lg" value="5" label="active client engagements · WebSprint" />
      </div>
      <Block title="How I work">
        <ul className="flex flex-col gap-3 text-[15px] text-ink-2">
          <li>
            <span className="text-ink">Tests come before features.</span> Most of what I&apos;ve shipped has had a real
            user on the other end, so it has to keep working.
          </li>
          <li>
            <span className="text-ink">Infrastructure stays boring.</span> I only run what I understand end to end.
          </li>
          <li>
            <span className="text-ink">AI output gets checked, not trusted.</span> It&apos;s a collaborator, and I
            review what it hands back.
          </li>
        </ul>
      </Block>
      <Block title="Looking for">
        <p className="text-[15px] text-ink-2">Graduate and junior software engineer roles. London or remote.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          {hasCv && (
            <a
              href={CV_HREF}
              download
              className="inline-flex h-11 items-center rounded-control bg-accent px-5 text-[15px] font-medium text-ink hover:bg-accent-strong hover:text-ink"
            >
              Download CV (PDF)
            </a>
          )}
          <Link
            href="/plain"
            className="inline-flex h-11 items-center rounded-control border border-line px-5 text-[15px] font-medium text-ink hover:bg-raised hover:text-ink"
          >
            Plain version of this site
          </Link>
        </div>
      </Block>
    </div>
  );
}

/* ───────────── RAM: skills ───────────── */
const SKILLS: [string, string[]][] = [
  ["Languages", ["Python", "TypeScript", "JavaScript", "Java", "C#"]],
  ["Frameworks", ["React", "Next.js", "Angular", "React Native", "Flask", "Express", "Node.js"]],
  ["Databases", ["MySQL", "PostgreSQL", "MongoDB", "Firebase"]],
  ["Cloud & DevOps", ["GitHub Actions", "CI/CD", "Docker", "Proxmox", "GCP", "AWS", "Cloudflare Zero Trust", "Linux"]],
  ["Tools", ["FastAPI", "Git", "Jest", "pytest", "Sanity CMS", "Ollama", "Figma", "Jira"]],
  ["AI / ML", ["Claude API", "OpenAI API", "Local LLM inference", "Multi-model task routing", "Tool-calling", "Structured output extraction"]],
];

export function RamPanel() {
  return (
    <div className="flex max-w-[760px] flex-col gap-6">
      <Lead>What I keep close, grouped the way I reach for it.</Lead>
      <div className="flex flex-col gap-5">
        {SKILLS.map(([group, items]) => (
          <div key={group} className="border-t border-line pt-4">
            <div className="font-mono text-[13px] text-accent">{group}</div>
            <Tags items={items} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ───────────── SSD: achievements (the case studies follow it) ───────────── */
const ACHIEVEMENTS = [
  "First Class Honours, BSc Computer Science, Brunel University London (2026)",
  "Podium at Summer Slam, British Powerlifting (July 2026)",
  "Retained 3 of 4 paying clients for an average of 14 months, longest 23",
  "Average build time of about 1.6 weeks per client site",
];

export function Achievements() {
  return (
    <Block title="Achievements">
      <ul className="flex max-w-[760px] flex-col gap-2.5 text-[15px] text-ink-2">
        {ACHIEVEMENTS.map((a) => (
          <li key={a} className="flex gap-3">
            <span aria-hidden className="mt-2.5 h-px w-3 flex-none bg-accent" />
            {a}
          </li>
        ))}
      </ul>
    </Block>
  );
}
