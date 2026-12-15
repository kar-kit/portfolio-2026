import type { PartId } from "./parts";

// One real URL per part, so each section can be crawled, linked, shared and ranked on its own.
export const PART_SLUG: Record<PartId, string> = {
  me: "about",
  cpu: "profile",
  ram: "skills",
  ssd: "projects",
  gpu: "github",
  nic: "homelab",
  io: "contact",
};

export const SLUG_PART = Object.fromEntries(Object.entries(PART_SLUG).map(([id, slug]) => [slug, id])) as Record<
  string,
  PartId
>;

export const pathFor = (id: PartId | null) => (id ? `/${PART_SLUG[id]}` : "/");
export const partFromPath = (path: string): PartId | null => SLUG_PART[path.replace(/^\/|\/$/g, "")] ?? null;

// Titles stay under about 60 characters and descriptions between 120 and 160, so Google shows them whole.
// Every claim is already on the site or the CV.
export const PART_SEO: Record<PartId | "home", { title: string; description: string }> = {
  home: {
    title: "Joey Pang | Graduate Full-Stack Software Engineer, London",
    description:
      "Graduate full-stack software engineer in London, open to junior roles. First Class BSc Computer Science (Brunel). TypeScript, Next.js, Python, FastAPI, Docker.",
  },
  me: {
    title: "About Joey Pang | First Class Computer Science Graduate",
    description:
      "First Class BSc Computer Science graduate from Brunel University London. I build tested, self-hosted systems for real users. Open to graduate engineering roles.",
  },
  cpu: {
    title: "How I Work | Joey Pang, Graduate Software Engineer",
    description:
      "Tests before features, infrastructure I understand end to end, and AI output that gets checked. How Joey Pang works as a graduate full-stack engineer in London.",
  },
  ram: {
    title: "TypeScript, Python & Next.js Skills | Joey Pang",
    description:
      "Joey Pang's skills: TypeScript, Python, React, Next.js, FastAPI, Docker, Proxmox, PostgreSQL, MongoDB, CI/CD and local LLM inference with Ollama.",
  },
  ssd: {
    title: "Projects & Case Studies | Joey Pang, Full-Stack Developer",
    description:
      "Case studies: WebSprint (client sites and self-hosted AI), MemoAI (LLM flashcards research) and SticksNBoulders (powerlifting coaching platform, 1,188 tests).",
  },
  gpu: {
    title: "GitHub Activity | Joey Pang",
    description:
      "Live GitHub activity and pinned repositories for Joey Pang: SticksNBoulders, MemoAI and this portfolio. Pulled from the GitHub API and refreshed hourly.",
  },
  nic: {
    title: "Homelab: Proxmox, Docker & Local LLMs | Joey Pang",
    description:
      "A self-hosted Proxmox homelab with a GPU-passthrough LLM VM, Docker, Tailscale, Cloudflare Tunnels and TrueNAS storage, built and run by Joey Pang.",
  },
  io: {
    title: "Contact Joey Pang | Graduate Full-Stack Engineer",
    description:
      "Get in touch about graduate and junior software engineer roles in London or remote. Joey Pang replies within two working days.",
  },
};
