export type PartId = "me" | "cpu" | "ram" | "ssd" | "gpu" | "nic" | "io";

export type Part = {
  id: PartId;
  /** Short hardware label shown on the 3D part and in the nav. */
  label: string;
  /** What it stands for in the portfolio. */
  role: string;
  /** One line under the label in the nav. */
  blurb: string;
  /** Camera position and look-at target for the close-up (scene units). */
  view: { position: [number, number, number]; target: [number, number, number] };
};

// Close-up views sit on the default camera's side of the board, so the part is never
// hidden behind another part or the panel.
export const PARTS: Part[] = [
  {
    id: "me",
    label: "ME",
    role: "About",
    blurb: "The person behind the build",
    view: { position: [-2.4, 6.4, 2.2], target: [-1.5, 3.4, -7.6] },
  },
  {
    id: "cpu",
    label: "CPU",
    role: "Core",
    blurb: "Who I am and how I work",
    view: { position: [-5.2, 6.2, 5.2], target: [-1.5, 0.6, -0.3] },
  },
  {
    id: "ram",
    label: "RAM",
    role: "Skills",
    blurb: "What I keep close",
    view: { position: [-0.8, 5.4, 4.2], target: [2.9, 0.6, -1.4] },
  },
  {
    id: "ssd",
    label: "SSD",
    role: "Projects & achievements",
    blurb: "What I've shipped and kept",
    view: { position: [2.6, 6.0, 7.2], target: [6.0, 0.4, 1.4] },
  },
  {
    id: "gpu",
    label: "GPU",
    role: "Visuals",
    blurb: "What I can show you",
    view: { position: [-6.2, 6.6, 8.6], target: [-1.2, 0.7, 2.8] },
  },
  {
    id: "nic",
    label: "NIC",
    role: "Homelab",
    blurb: "How I connect things",
    view: { position: [-8.4, 5.6, 1.4], target: [-3.8, 0.3, -3.2] },
  },
  {
    id: "io",
    label: "I/O",
    role: "Contact",
    blurb: "How to reach me",
    view: { position: [-11.4, 5.2, 3.4], target: [-6.4, 0.9, 0.2] },
  },
];

// The default view sits at the furthest the camera can go, so the whole build is in frame from the start.
export const MAX_DISTANCE = 28;
export const OVERVIEW_VIEW = { position: [-12, 14.4, 18.9] as [number, number, number], target: [0, 0.8, -2.4] as [number, number, number] };

/* ───────────── intro: the build sequence ───────────── */

export type IntroId = "board" | PartId;

/** Build order, like assembling a real PC: board first, monitor last (power on). */
export const INTRO_SEQUENCE: IntroId[] = ["board", "cpu", "ram", "gpu", "ssd", "nic", "io", "me"];

/** Seconds each beat holds. This is the one knob for the intro's length. */
export const INTRO_BEAT = 2.8;
/** Seconds a part takes to drop into place. */
export const INTRO_DROP_SECONDS = 1.4;
/** Steps 0..7 are the beats; step 8 is the closing line. */
export const INTRO_OUTRO_STEP = INTRO_SEQUENCE.length;
export const INTRO_OUTRO_SECONDS = 2.2;

export const INTRO_COPY: Record<IntroId, { label: string; what: string; me: string }> = {
  board: {
    label: "Motherboard",
    what: "Fundamentals first.",
    me: "Everything else I build sits on them, and I only run what I understand end to end.",
  },
  cpu: {
    label: "CPU",
    what: "Where I do the thinking.",
    me: "Full-stack engineering, tested before it ships. 1,188 automated tests on one project.",
  },
  ram: {
    label: "RAM",
    what: "What I keep close.",
    me: "TypeScript, Python, Next.js, FastAPI, Docker and local LLMs.",
  },
  gpu: {
    label: "GPU",
    what: "What I can show you.",
    me: "Live GitHub activity, pulled from the API and never hardcoded.",
  },
  ssd: {
    label: "SSD",
    what: "What I've shipped and kept.",
    me: "Three case studies, five active client engagements and a First from Brunel.",
  },
  nic: {
    label: "NIC",
    what: "How I connect things.",
    me: "A Proxmox homelab I built and run myself.",
  },
  io: {
    label: "I/O",
    what: "How to reach me.",
    me: "The Contact button, top right, is always one click away. I reply within two working days.",
  },
  me: {
    label: "Display",
    what: "And this is who's behind it.",
    me: "Joey Pang, graduate full-stack engineer, London or remote.",
  },
};
