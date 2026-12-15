"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import heroPhoto from "@/public/images/hero/joey-hero.png";
import { INTRO_COPY, INTRO_OUTRO_STEP, INTRO_SEQUENCE, PARTS, type IntroId, type PartId } from "./parts";
import { PART_SEO, partFromPath, pathFor } from "./seo";

const Scene = dynamic(() => import("./Scene"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center font-mono text-sm text-ink-3">Assembling the build…</div>
  ),
});

/** If WebGL is unavailable the 3D view fails; the component list and panels still work. */
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) {
      return (
        <div className="flex h-full items-center justify-center px-6 text-center font-mono text-sm text-ink-3">
          The 3D view needs WebGL, which this browser isn&apos;t providing. Use the component list instead.
        </div>
      );
    }
    return this.props.children;
  }
}

function subscribeReduced(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function useReducedMotion() {
  return useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

// The panels hold the live site's own section components, which were written for a full-width page.
// These overrides drop their page-level chrome (oversized numerals, gutters, section padding, top
// borders) so they sit inside a panel without touching the components themselves.
const EMBED =
  "[&_.numeral]:hidden [&_.gutter]:px-0! [&_section>div]:px-0! [&_section>div]:py-8! [&_section]:border-t-0! [&_h2]:text-[clamp(28px,3vw,40px)]! [&_section>div]:max-w-none!";

export function PcBuild({
  panels,
  hasCv,
  initialPart,
}: {
  panels: Record<PartId, ReactNode>;
  hasCv: boolean;
  /** The part this URL is about. Deep links open it directly and skip the intro. */
  initialPart: PartId | null;
}) {
  const [selected, setSelected] = useState<PartId | null>(initialPart);
  const [hovered, setHovered] = useState<PartId | null>(null);
  // Keep the last part rendered while the panel slides out, so the content doesn't vanish mid-transition.
  const [shown, setShown] = useState<PartId>(initialPart ?? "me");
  const reduced = useReducedMotion();
  // The build intro plays on every load. People who prefer reduced motion skip it (they can still replay it).
  const [introDone, setIntroDone] = useState(initialPart !== null);
  const [forced, setForced] = useState(false);
  const [step, setStep] = useState(0);
  const playing = !introDone && (forced || !reduced);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  // Each part has its own URL. The address bar and tab title follow the selection, and Back/Forward work.
  const show = (id: PartId | null) => {
    setSelected(id);
    if (id) setShown(id);
    document.title = PART_SEO[id ?? "home"].title;
  };

  const select = (id: PartId | null) => {
    show(id);
    const path = pathFor(id);
    if (window.location.pathname !== path) window.history.pushState(null, "", path);
  };

  useEffect(() => {
    const onPop = () => {
      const id = partFromPath(window.location.pathname);
      setSelected(id);
      if (id) setShown(id);
      document.title = PART_SEO[id ?? "home"].title;
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const finishIntro = () => {
    setIntroDone(true);
    setForced(false);
  };

  const replayIntro = () => {
    select(null);
    setStep(0);
    setIntroDone(false);
    setForced(true);
  };

  useEffect(() => {
    if (!selected) return;
    bodyRef.current?.scrollTo({ top: 0 });
    headingRef.current?.focus({ preventScroll: true });
  }, [selected]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (playing) {
        setIntroDone(true);
        setForced(false);
      } else {
        select(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing]);

  const part = PARTS.find((p) => p.id === shown)!;
  const open = selected !== null;
  const beat: IntroId | null = playing && step < INTRO_OUTRO_STEP ? INTRO_SEQUENCE[step] : null;
  // The camera follows the intro's current part; the board and closing beats use the overview.
  const focus: PartId | null = playing ? (beat && beat !== "board" ? beat : null) : selected;

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-sunken">
      <div
        className={`absolute inset-0 ${playing ? "pointer-events-none" : ""}`}
        role="img"
        aria-label="Interactive 3D model of a PC with Joey Pang's photo on its monitor. Each component is a section of the portfolio. Use the component list to browse."
      >
        <SceneBoundary>
          <Scene
            selected={selected}
            focus={focus}
            introStep={playing ? step : Number.POSITIVE_INFINITY}
            introPlaying={playing}
            onIntroStep={setStep}
            onIntroDone={finishIntro}
            hovered={hovered}
            onHover={setHovered}
            onSelect={select}
            onBackground={() => select(null)}
            reduced={reduced}
            photoUrl={heroPhoto.src}
          />
        </SceneBoundary>
      </div>

      {/* Contact is always one click away, on top of the scene and every panel. */}
      <div className="absolute top-4 right-4 z-40 flex items-center gap-2 md:top-5 md:right-[clamp(16px,2vw,28px)]">
        {hasCv && (
          <a
            href="/joey-pang-cv.pdf"
            download
            className="inline-flex h-10 items-center rounded-control border border-line bg-canvas px-3.5 font-mono text-[13px] font-medium text-ink hover:bg-raised hover:text-ink"
          >
            CV
          </a>
        )}
        <button
          type="button"
          onClick={() => {
            if (playing) finishIntro();
            select("io");
          }}
          className="inline-flex h-10 items-center rounded-control bg-accent px-4 font-mono text-[13px] font-medium text-ink hover:bg-accent-strong"
        >
          Contact me
        </button>
      </div>

      <div className="pointer-events-none absolute inset-0 flex flex-col">
        <header className="gutter pt-6">
          <h1 className="font-mono text-[clamp(28px,3.4vw,52px)] leading-none font-bold tracking-[-0.05em]">Joey Pang</h1>
          <p className="mt-2 font-mono text-[13px] text-ink-2">Graduate full-stack software engineer · London</p>
          <Link
            href="/plain"
            className="pointer-events-auto mt-3 inline-flex font-mono text-[13px] underline-offset-4 hover:underline"
          >
            Plain version
          </Link>
          {!playing && (
            <button
              type="button"
              onClick={replayIntro}
              className="pointer-events-auto mt-3 ml-5 inline-flex font-mono text-[13px] text-ink-2 underline-offset-4 hover:text-ink hover:underline"
            >
              Replay the build
            </button>
          )}
        </header>

        <nav
          aria-label="PC components"
          className={`pointer-events-auto mt-auto flex gap-2 overflow-x-auto border-t border-line bg-canvas p-3 md:mt-8 md:ml-[clamp(20px,3.5vw,56px)] md:w-[250px] md:flex-col md:overflow-visible md:border-t-0 md:bg-transparent md:p-0 ${
            playing ? "hidden!" : open ? "md:hidden!" : ""
          }`}
        >
          {PARTS.map((p) => {
            const active = selected === p.id;
            return (
              <Link
                key={p.id}
                href={pathFor(p.id)}
                prefetch={false}
                aria-current={active ? "page" : undefined}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                  e.preventDefault();
                  select(active ? null : p.id);
                }}
                onPointerEnter={() => setHovered(p.id)}
                onPointerLeave={() => setHovered(null)}
                onFocus={() => setHovered(p.id)}
                onBlur={() => setHovered(null)}
                className={`flex-none rounded-control border px-3.5 py-2 text-left font-mono transition-colors motion-reduce:transition-none md:w-full md:bg-canvas/90 ${
                  active ? "border-accent bg-raised" : hovered === p.id ? "border-ink-3 bg-raised" : "border-line bg-canvas"
                }`}
              >
                <span className="text-[13px] font-bold text-ink">{p.label}</span>
                <span className="text-[13px] text-ink-3"> · {p.role}</span>
                <span className="mt-0.5 hidden text-[12px] text-ink-3 md:block">{p.blurb}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {playing && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center p-4 md:justify-start md:p-[clamp(20px,3.5vw,56px)]">
          <div
            key={step}
            role="status"
            aria-live="polite"
            className="pointer-events-auto w-full max-w-[520px] rounded-card border border-line bg-canvas p-5 transition-opacity duration-300 starting:opacity-0 motion-reduce:transition-none"
          >
            {beat ? (
              <>
                <div className="font-mono text-[12px] text-accent">
                  {step + 1} / {INTRO_SEQUENCE.length} · {INTRO_COPY[beat].label}
                </div>
                <p className="mt-2 font-mono text-[clamp(18px,1.8vw,24px)] leading-tight font-bold tracking-[-0.03em]">
                  {INTRO_COPY[beat].what}
                </p>
                <p className="mt-1.5 text-[15px] text-pretty text-ink-2">{INTRO_COPY[beat].me}</p>
              </>
            ) : (
              <p className="font-mono text-[clamp(18px,1.8vw,24px)] leading-tight font-bold tracking-[-0.03em]">
                Built. Click any part to open it.
              </p>
            )}
            <div className="mt-4 flex items-center justify-between gap-4">
              <div aria-hidden className="flex gap-1">
                {INTRO_SEQUENCE.map((id, i) => (
                  <span key={id} className={`h-1 w-5 rounded-full ${i <= step ? "bg-accent" : "bg-line"}`} />
                ))}
              </div>
              <button
                type="button"
                onClick={finishIntro}
                className="rounded-control border border-line px-3 py-1 font-mono text-[12px] text-ink-2 hover:bg-raised hover:text-ink"
              >
                Skip · Esc
              </button>
            </div>
          </div>
        </div>
      )}

      {!open && !playing && (
        <p className="pointer-events-none absolute right-0 bottom-20 left-0 text-center font-mono text-[12px] text-ink-3 md:bottom-6">
          Click a component, or drag to rotate
        </p>
      )}

      <aside
        aria-label={`${part.label}, ${part.role}`}
        aria-hidden={!open}
        inert={!open}
        className={`absolute z-30 flex flex-col border-line bg-canvas transition-transform duration-300 ease-out motion-reduce:transition-none max-md:inset-x-0 max-md:bottom-[58px] max-md:h-[64dvh] max-md:border-t md:top-0 md:right-0 md:h-full md:w-[min(1000px,64vw)] md:border-l ${
          open ? "translate-x-0 translate-y-0" : "max-md:translate-y-[120%] md:translate-x-full"
        }`}
      >
        <div className="flex flex-none items-center gap-2 border-b border-line bg-canvas py-3 pl-[clamp(16px,2vw,28px)] pr-[clamp(16px,2vw,28px)] md:pr-[200px]">
          <nav aria-label="Sections" className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto">
            {PARTS.map((p) => (
              <Link
                key={p.id}
                href={pathFor(p.id)}
                prefetch={false}
                aria-current={shown === p.id ? "page" : undefined}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                  e.preventDefault();
                  select(p.id);
                }}
                className={`flex-none rounded-control border px-2.5 py-1 font-mono text-[12px] ${
                  shown === p.id
                    ? "border-accent bg-raised text-ink"
                    : "border-transparent text-ink-3 hover:bg-raised hover:text-ink"
                }`}
              >
                {p.label}
              </Link>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => select(null)}
            className="flex-none rounded-control border border-line px-3 py-1 font-mono text-[12px] text-ink-2 hover:bg-raised hover:text-ink"
          >
            Back to PC · Esc
          </button>
        </div>
        <div ref={bodyRef} className="min-h-0 flex-1 overflow-y-auto">
          <div className="px-[clamp(20px,2.6vw,40px)] pt-8 pb-16">
            <div className="font-mono text-[13px] text-accent">{part.label}</div>
            <h2
              ref={headingRef}
              tabIndex={-1}
              className="mt-1 font-mono text-[clamp(30px,3.6vw,52px)] leading-none font-bold tracking-[-0.05em] outline-none"
            >
              {part.role}
            </h2>
            <div className={`mt-6 ${EMBED}`}>{panels[shown]}</div>
          </div>
        </div>
      </aside>
    </div>
  );
}
