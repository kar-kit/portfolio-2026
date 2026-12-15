"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, OrbitControls } from "@react-three/drei";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ElementRef, type ReactNode } from "react";
import { CanvasTexture, MathUtils, Object3D, SRGBColorSpace, Vector3, type Group, type InstancedMesh } from "three";
import { INTRO_BEAT, INTRO_DROP_SECONDS, INTRO_OUTRO_SECONDS, INTRO_OUTRO_STEP, INTRO_SEQUENCE, MAX_DISTANCE, OVERVIEW_VIEW, PARTS, type PartId } from "./parts";

// Palette mirrors DESIGN.md. Flat colours, no glow or bloom: scarlet appears only on the
// part that is hovered or selected, so the accent keeps meaning "this is live".
const C = {
  tray: "#0f0d09",
  board: "#1e1b15",
  boardEdge: "#2c261b",
  dark: "#262218",
  darker: "#1a1812",
  black: "#0c0b08",
  mid: "#3a3326",
  rest: "#5a5040",
  metal: "#b8ad9b",
  accent: "#c1272d",
  accentStrong: "#e0524a",
  accentMuted: "#4a1a1a",
  ink: "#f2ece1",
} as const;

type Box = { size: [number, number, number]; pos?: [number, number, number]; color: string; rot?: [number, number, number] };

function B({ size, pos = [0, 0, 0], color, rot }: Box) {
  return (
    <mesh position={pos} rotation={rot}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.85} metalness={0.1} />
    </mesh>
  );
}

type Hot = { hot: boolean; reduced: boolean; photoUrl: string; introStep: number };

/* ───────────────────────────── parts ───────────────────────────── */

const CPU_ORDER = INTRO_SEQUENCE.indexOf("cpu");
const SOCKET_OPEN = 1.75; // radians: the retention frame stands open until the chip is seated
const SOCKET_PINS: [number, number][] = Array.from({ length: 14 * 14 }, (_, n) => [
  ((n % 14) - 6.5) * 0.16,
  (Math.floor(n / 14) - 6.5) * 0.16,
]);

/** The empty socket: lives on the board from the start. Its frame swings shut once the chip drops in. */
function CpuSocket({ step, reduced }: { step: number; reduced: boolean }) {
  const hinge = useRef<Group>(null);
  const pins = useRef<InstancedMesh>(null);
  const t0 = useRef<number | null>(null);

  useLayoutEffect(() => {
    const m = pins.current;
    if (!m) return;
    const d = new Object3D();
    SOCKET_PINS.forEach(([x, z], i) => {
      d.position.set(x, 0.16, z);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame((state) => {
    const g = hinge.current;
    if (!g) return;
    if (step < CPU_ORDER) {
      g.rotation.z = SOCKET_OPEN;
      t0.current = null;
      return;
    }
    if (t0.current === null) t0.current = state.clock.elapsedTime;
    const t = reduced ? 99 : state.clock.elapsedTime - t0.current;
    const p = Math.min(1, Math.max(0, (t - 1.25) / 0.55));
    g.rotation.z = SOCKET_OPEN * (1 - p * p * (3 - 2 * p));
  });

  return (
    <group position={[-1.5, 0, -0.8]}>
      <B size={[3.3, 0.12, 3.3]} pos={[0, 0.06, 0]} color={C.boardEdge} />
      <B size={[2.6, 0.03, 2.6]} pos={[0, 0.135, 0]} color={C.black} />
      <instancedMesh ref={pins} args={[undefined, undefined, SOCKET_PINS.length]}>
        <boxGeometry args={[0.05, 0.06, 0.05]} />
        <meshStandardMaterial color={C.metal} roughness={0.5} metalness={0.5} />
      </instancedMesh>
      {/* Retention frame, hinged on the left edge. */}
      <group ref={hinge} position={[-1.55, 0.16, 0]} rotation={[0, 0, SOCKET_OPEN]}>
        <B size={[3.1, 0.05, 0.2]} pos={[1.55, 0, 1.45]} color={C.rest} />
        <B size={[3.1, 0.05, 0.2]} pos={[1.55, 0, -1.45]} color={C.rest} />
        <B size={[0.2, 0.05, 3.1]} pos={[0.1, 0, 0]} color={C.rest} />
        <B size={[0.2, 0.05, 3.1]} pos={[3.0, 0, 0]} color={C.rest} />
      </group>
    </group>
  );
}

/** Chip first, then the cooler on top, so the build reads in the order a real one goes together. */
function Cpu({ hot, reduced, introStep }: Hot) {
  const fins = useMemo(() => Array.from({ length: 9 }, (_, i) => -1.2 + i * 0.3), []);
  return (
    <group position={[-1.5, 0, -0.8]}>
      <DropIn order={CPU_ORDER} step={introStep} reduced={reduced} delay={0.2} duration={0.9} height={4}>
        <B size={[2.5, 0.06, 2.5]} pos={[0, 0.22, 0]} color={C.boardEdge} />
        <B size={[2.0, 0.12, 2.0]} pos={[0, 0.31, 0]} color={C.metal} />
        <B size={[0.2, 0.125, 0.2]} pos={[-0.8, 0.31, 0.8]} color={C.accentMuted} />
      </DropIn>
      <DropIn order={CPU_ORDER} step={introStep} reduced={reduced} delay={1.6} duration={1.0} height={5}>
        <B size={[3.0, 0.2, 3.0]} pos={[0, 0.5, 0]} color={C.dark} />
        {fins.map((z) => (
          <B key={z} size={[2.8, 1.1, 0.07]} pos={[0, 1.15, z]} color={C.mid} />
        ))}
        {/* Fan shroud, dressed like the GPU's: black recess, spinning blades, scarlet hub and trim. */}
        <B size={[3.0, 0.2, 3.0]} pos={[0, 1.8, 0]} color={C.darker} />
        <B size={[3.02, 0.05, 0.1]} pos={[0, 1.9, -1.45]} color={hot ? C.accent : C.rest} />
        <Fan x={0} y={1.91} hot={hot} reduced={reduced} />
      </DropIn>
    </group>
  );
}

function Ram({ hot }: Hot) {
  return (
    <group position={[2.3, 0, -1.2]}>
      {[0, 1, 2, 3].map((i) => (
        <group key={i} position={[i * 0.55, 0, 0]}>
          <B size={[0.3, 0.12, 4.6]} pos={[0, 0.06, 0]} color={C.boardEdge} />
          <B size={[0.12, 0.9, 4.4]} pos={[0, 0.57, 0]} color={C.dark} />
          <B size={[0.22, 0.8, 4.2]} pos={[0, 0.6, 0]} color={C.mid} />
          <B size={[0.24, 0.08, 4.2]} pos={[0, 1.04, 0]} color={hot ? C.accent : C.rest} />
          {[-1.4, -0.45, 0.5, 1.45].map((z) => (
            <B key={z} size={[0.28, 0.45, 0.7]} pos={[0, 0.6, z]} color={C.black} />
          ))}
        </group>
      ))}
    </group>
  );
}

function Ssd({ hot }: Hot) {
  return (
    <group position={[6.2, -0.35, 1.6]}>
      <B size={[2.4, 0.5, 3.4]} pos={[0, 0.25, 0]} color={C.dark} />
      <B size={[2.0, 0.03, 2.5]} pos={[0, 0.515, -0.3]} color={C.metal} />
      <B size={[2.0, 0.035, 0.28]} pos={[0, 0.54, -1.15]} color={hot ? C.accent : C.rest} />
      {[-0.55, -0.1, 0.35].map((z) => (
        <B key={z} size={[1.3, 0.035, 0.1]} pos={[-0.2, 0.54, z]} color={C.mid} />
      ))}
      <B size={[1.1, 0.14, 0.4]} pos={[0, 0.2, 1.8]} color={C.black} />
    </group>
  );
}

function Fan({ x, y = 1.36, hot, reduced }: { x: number; y?: number; hot: boolean; reduced: boolean }) {
  const rotor = useRef<Group>(null);
  const speed = useRef(1.6);
  useFrame((_, dt) => {
    if (!rotor.current || reduced) return;
    speed.current = MathUtils.damp(speed.current, hot ? 7 : 1.6, 3, dt);
    rotor.current.rotation.y += speed.current * dt;
  });
  return (
    <group position={[x, y, 0]}>
      <mesh position={[0, 0.005, 0]}>
        <cylinderGeometry args={[1.25, 1.25, 0.02, 40]} />
        <meshStandardMaterial color={C.black} roughness={0.9} />
      </mesh>
      <group ref={rotor}>
        {Array.from({ length: 7 }, (_, i) => (
          <group key={i} rotation={[0, (i / 7) * Math.PI * 2, 0]}>
            <mesh position={[0.62, 0.03, 0]} rotation={[0, 0.5, 0.18]}>
              <boxGeometry args={[0.8, 0.03, 0.34]} />
              <meshStandardMaterial color={C.mid} roughness={0.8} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 0.04, 0]}>
          <cylinderGeometry args={[0.3, 0.3, 0.08, 24]} />
          <meshStandardMaterial color={hot ? C.accent : C.accentMuted} roughness={0.7} />
        </mesh>
      </group>
    </group>
  );
}

function Gpu({ hot, reduced }: Hot) {
  return (
    <group position={[-2.0, 0, 2.6]}>
      <B size={[6.0, 0.22, 0.25]} pos={[0, 0.11, -1.35]} color={C.boardEdge} />
      <B size={[5.4, 0.5, 0.08]} pos={[0, 0.5, -1.4]} color={C.black} />
      <B size={[7.0, 0.06, 3.0]} pos={[0, 0.58, 0]} color={C.black} />
      <B size={[7.0, 0.7, 3.0]} pos={[0, 1.0, 0]} color={C.darker} />
      <B size={[7.02, 0.05, 0.1]} pos={[0, 1.36, -1.45]} color={hot ? C.accent : C.rest} />
      <B size={[0.9, 0.3, 0.5]} pos={[3.1, 1.4, 1.0]} color={C.black} />
      <Fan x={-1.75} hot={hot} reduced={reduced} />
      <Fan x={1.75} hot={hot} reduced={reduced} />
    </group>
  );
}

function Nic({ hot }: Hot) {
  return (
    <group position={[-4.6, 0, -3.0]}>
      <B size={[2.4, 0.12, 0.25]} pos={[0.1, 0.06, 0]} color={C.boardEdge} />
      <B size={[3.0, 0.1, 1.2]} pos={[0, 0.2, 0]} color={C.boardEdge} />
      <B size={[0.8, 0.5, 0.75]} pos={[-1.3, 0.5, 0]} color={C.metal} />
      <B size={[0.7, 0.3, 0.1]} pos={[-1.3, 0.55, 0]} color={C.black} />
      <B size={[0.9, 0.26, 0.8]} pos={[0.2, 0.37, 0]} color={C.mid} />
      <B size={[0.12, 0.06, 0.12]} pos={[-1.05, 0.28, 0.5]} color={hot ? C.accentStrong : C.rest} />
      <B size={[0.12, 0.06, 0.12]} pos={[-1.05, 0.28, -0.5]} color={hot ? C.accent : C.accentMuted} />
    </group>
  );
}

function IoShield({ hot }: Hot) {
  return (
    <group position={[-7.35, 0, 0.2]}>
      <B size={[0.25, 1.9, 7.2]} pos={[0, 0.95, 0]} color={C.black} />
      <B size={[0.27, 0.07, 7.2]} pos={[0, 1.9, 0]} color={hot ? C.accent : C.rest} />
      {[-2.8, -1.9, -1.0, -0.1].map((z) => (
        <group key={z}>
          <B size={[0.4, 0.35, 0.9]} pos={[-0.18, 1.35, z]} color={C.metal} />
          <B size={[0.12, 0.12, 0.7]} pos={[-0.4, 1.35, z]} color={C.black} />
        </group>
      ))}
      <B size={[0.4, 0.6, 0.75]} pos={[-0.18, 1.3, 1.1]} color={C.metal} />
      {[2.1, 2.7, 3.3].map((z, i) => (
        <mesh key={z} position={[-0.2, 1.3, z]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.16, 0.16, 0.3, 16]} />
          <meshStandardMaterial color={i === 0 && hot ? C.accent : C.mid} roughness={0.7} />
        </mesh>
      ))}
      <B size={[0.35, 0.3, 0.85]} pos={[-0.17, 0.55, -2.8]} color={C.dark} />
      <B size={[0.35, 0.3, 0.85]} pos={[-0.17, 0.55, -1.6]} color={C.dark} />
    </group>
  );
}

/** Not clickable: it adds realism, nothing else. Dimmed so it never competes with the parts. */
function Psu() {
  return (
    <group position={[6.4, -0.35, -3.2]}>
      <B size={[3.4, 2.2, 3.6]} pos={[0, 1.1, 0]} color={C.darker} />
      <mesh position={[0, 2.21, 0]}>
        <cylinderGeometry args={[1.2, 1.2, 0.02, 40]} />
        <meshStandardMaterial color={C.black} roughness={0.9} />
      </mesh>
      {[0.5, 0.9, 1.2].map((r) => (
        <mesh key={r} position={[0, 2.225, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[r, 0.02, 6, 48]} />
          <meshStandardMaterial color={C.mid} />
        </mesh>
      ))}
    </group>
  );
}

/** Deterministic "traces" so the board reads as a PCB without a texture file. */
function makeTraces() {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const pts: number[] = [];
  const seg = (x1: number, z1: number, x2: number, z2: number) => pts.push(x1, 0.003, z1, x2, 0.003, z2);
  for (let i = 0; i < 46; i++) {
    let x = -6.6 + rnd() * 10.2;
    let z = -4.1 + rnd() * 8.2;
    let horizontal = rnd() > 0.5;
    for (let s = 0; s < 3; s++) {
      const len = 0.6 + rnd() * 1.8;
      const nx = horizontal ? Math.min(3.6, Math.max(-6.6, x + (rnd() > 0.5 ? len : -len))) : x;
      const nz = horizontal ? z : Math.min(4.1, Math.max(-4.1, z + (rnd() > 0.5 ? len : -len)));
      seg(x, z, nx, nz);
      x = nx;
      z = nz;
      horizontal = !horizontal;
    }
  }
  return new Float32Array(pts);
}

/** Paints the hero (photo, name, motto, two headline numbers) onto a texture for the monitor. */
function paintScreen(canvas: HTMLCanvasElement, img: HTMLImageElement, mono: string): { x: number; y: number } {
  const W = (canvas.width = 2048);
  const H = (canvas.height = 1152);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#1a1812";
  ctx.fillRect(0, 0, W, H);

  // Photo on the right, cropped to cover, like the live hero.
  const px = W * 0.4;
  const pw = W - px;
  const scale = Math.max(pw / img.naturalWidth, H / img.naturalHeight);
  const sw = pw / scale;
  const sh = H / scale;
  ctx.drawImage(img, (img.naturalWidth - sw) / 2, Math.max(0, (img.naturalHeight - sh) * 0.3), sw, sh, px, 0, pw, H);

  // Functional scrim so the text stays legible over the photo (DESIGN.md: hero scrims only).
  const fade = ctx.createLinearGradient(px, 0, px + pw * 0.5, 0);
  fade.addColorStop(0, "rgba(26,24,18,1)");
  fade.addColorStop(1, "rgba(26,24,18,0)");
  ctx.fillStyle = fade;
  ctx.fillRect(px, 0, pw, H);
  const bottom = ctx.createLinearGradient(0, H * 0.72, 0, H);
  bottom.addColorStop(0, "rgba(22,20,15,0)");
  bottom.addColorStop(1, "rgba(22,20,15,0.95)");
  ctx.fillStyle = bottom;
  ctx.fillRect(0, H * 0.72, W, H * 0.28);

  const left = 110;
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#c1272d";
  ctx.beginPath();
  ctx.arc(left + 11, 180, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#b8ad9b";
  ctx.font = `500 38px ${mono}`;
  ctx.fillText("London or remote", left + 38, 193);

  ctx.fillStyle = "#f2ece1";
  ctx.font = `700 190px ${mono}`;
  ctx.fillText("Joey", left - 6, 410);
  ctx.fillText("Pang", left - 6, 585);

  ctx.font = `700 62px ${mono}`;
  ctx.fillText("Small, measured increments.", left, 705);
  ctx.fillStyle = "#b8ad9b";
  ctx.fillText("I don\u2019t cut corners.", left, 782);
  const caret = { x: left + ctx.measureText("I don\u2019t cut corners.").width + 18, y: 782 };

  ctx.font = `500 40px ${mono}`;
  ctx.fillText("Full-stack engineer \u00b7 First Class Honours", left, 880);
  ctx.fillText("BSc Computer Science \u00b7 Brunel, 2026", left, 934);

  ctx.fillStyle = "#f2ece1";
  ctx.font = `700 72px ${mono}`;
  ctx.fillText("1,188", left, 1060);
  ctx.fillText("5", left + 520, 1060);
  ctx.fillStyle = "#7a7060";
  ctx.font = `500 30px ${mono}`;
  ctx.fillText("automated tests", left + 235, 1058);
  ctx.fillText("client engagements", left + 580, 1058);
  return caret;
}

const BOOT_LINES: [string, string][] = [
  ["> boot joey-pang", ""],
  ["checking fundamentals ", "ok"],
  ["loading skills ", "ok"],
  ["mounting projects ", "ok"],
  ["starting homelab ", "ok"],
  ["opening contact ", "ready"],
  ["> welcome", ""],
];
const BOOT_TEXT_LEN = BOOT_LINES.reduce((n, [a, b]) => n + a.length + 12 + b.length, 0);
const BOOT_CPS = 42; // characters typed per second
const BOOT_SECONDS = BOOT_TEXT_LEN / BOOT_CPS + 0.7;
const FADE_SECONDS = 0.9;
const MONITOR_ORDER = INTRO_SEQUENCE.indexOf("me");

/** Draws the boot log, typed out up to `chars` characters. */
function paintBoot(ctx: CanvasRenderingContext2D, mono: string, chars: number, cursor: boolean) {
  ctx.fillStyle = "#16140f";
  ctx.fillRect(0, 0, 2048, 1152);
  ctx.textBaseline = "alphabetic";
  ctx.font = `500 46px ${mono}`;
  let left = chars;
  let y = 190;
  let endX = 110;
  let endY = y;
  for (const [text, status] of BOOT_LINES) {
    const dots = status ? ".".repeat(12) : "";
    const line = text + dots;
    const shown = Math.max(0, Math.min(line.length, left));
    ctx.fillStyle = text.startsWith(">") ? "#f2ece1" : "#b8ad9b";
    const part = line.slice(0, shown);
    ctx.fillText(part, 110, y);
    endX = 110 + ctx.measureText(part).width;
    endY = y;
    left -= line.length;
    if (status && left > 0) {
      const sShown = Math.min(status.length, left);
      ctx.fillStyle = "#c1272d";
      const w = ctx.measureText(line).width;
      const st = status.slice(0, sShown);
      ctx.fillText(st, 110 + w + 14, y);
      endX = 110 + w + 14 + ctx.measureText(st).width;
      left -= status.length;
    }
    if (shown < line.length || left <= 0) break;
    y += 84;
  }
  if (cursor) {
    ctx.fillStyle = "#f2ece1";
    ctx.fillRect(endX + 10, endY - 36, 22, 44);
  }
}

/** The screen boots (typed log), fades to the hero, then idles with a blinking caret. */
function Monitor({ hot, photoUrl, introStep, reduced }: Hot) {
  // The drawing surface lives in a ref (it is mutated every frame); the texture goes in state so the material picks it up.
  const screenRef = useRef<{ ctx: CanvasRenderingContext2D; tex: CanvasTexture; hero: HTMLCanvasElement } | null>(null);
  const [tex, setTex] = useState<CanvasTexture | null>(null);
  const assets = useRef({ fonts: false, hero: false, mono: "monospace", caret: { x: 0, y: 0 } });
  const t0 = useRef<number | null>(null);
  const lastKey = useRef("");

  useEffect(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 2048;
    canvas.height = 1152;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#16140f";
    ctx.fillRect(0, 0, 2048, 1152);
    const made = new CanvasTexture(canvas);
    made.colorSpace = SRGBColorSpace;
    made.anisotropy = 8;
    screenRef.current = { ctx, tex: made, hero: document.createElement("canvas") };
    const id = requestAnimationFrame(() => setTex(made));
    return () => {
      cancelAnimationFrame(id);
      screenRef.current = null;
      made.dispose();
    };
  }, []);

  useEffect(() => {
    let dead = false;
    const mono = getComputedStyle(document.documentElement).getPropertyValue("--font-plex-mono").trim() || "monospace";
    assets.current.mono = mono;
    const img = new Image();
    img.src = photoUrl;
    document.fonts
      .load(`500 46px ${mono}`)
      .then(() => document.fonts.load(`700 64px ${mono}`))
      .then(() => {
        if (!dead) assets.current.fonts = true;
      })
      .catch(() => {
        if (!dead) assets.current.fonts = true;
      });
    img
      .decode()
      .then(() => {
        if (dead) return;
        // The hero layer paints once and is composited every frame after the fade.
        const wait = () => {
          if (dead) return;
          if (!assets.current.fonts) return void setTimeout(wait, 50);
          if (!screenRef.current) return;
          assets.current.caret = paintScreen(screenRef.current.hero, img, mono);
          assets.current.hero = true;
        };
        wait();
      })
      .catch(() => {});
    return () => {
      dead = true;
    };
  }, [photoUrl]);

  useFrame((state) => {
    if (introStep < MONITOR_ORDER) {
      t0.current = null;
      lastKey.current = "";
      return;
    }
    const a = assets.current;
    if (!a.fonts) return;
    if (t0.current === null) t0.current = state.clock.elapsedTime;
    const t = reduced ? 1e6 : state.clock.elapsedTime - t0.current;
    const sc = screenRef.current;
    if (!sc) return;
    const { ctx, hero } = sc;
    const caretOn = Math.floor(t * 2) % 2 === 0;

    let key: string;
    if (t < BOOT_SECONDS - 0.7) {
      const chars = Math.floor(t * BOOT_CPS);
      key = `b${chars}${caretOn}`;
      if (key === lastKey.current) return;
      paintBoot(ctx, a.mono, chars, caretOn);
    } else if (!a.hero) {
      // Hero layer isn't ready yet: hold on the finished log.
      key = `w${caretOn}`;
      if (key === lastKey.current) return;
      paintBoot(ctx, a.mono, BOOT_TEXT_LEN, caretOn);
    } else {
      const p = Math.min(1, (t - (BOOT_SECONDS - 0.7)) / FADE_SECONDS);
      if (p < 1) {
        key = `f${Math.round(p * 24)}`;
        if (key === lastKey.current) return;
        paintBoot(ctx, a.mono, BOOT_TEXT_LEN, false);
        ctx.globalAlpha = p;
        ctx.drawImage(hero, 0, 0);
        ctx.globalAlpha = 1;
      } else {
        key = `h${caretOn}`;
        if (key === lastKey.current) return;
        ctx.drawImage(hero, 0, 0);
        if (caretOn) {
          ctx.fillStyle = "#c1272d";
          ctx.fillRect(a.caret.x, a.caret.y - 50, 24, 56);
        }
      }
    }
    lastKey.current = key;
    sc.tex.needsUpdate = true;
  });

  return (
    <group position={[-1.5, 0, -7.6]}>
      <B size={[3.4, 0.12, 1.9]} pos={[0, -0.29, 0]} color={C.dark} />
      <B size={[0.6, 1.5, 0.3]} pos={[0, 0.5, -0.1]} color={C.darker} />
      <B size={[10.2, 5.9, 0.36]} pos={[0, 4.05, 0]} color={C.black} />
      <B size={[10.22, 0.07, 0.38]} pos={[0, 1.13, 0]} color={hot ? C.accent : C.rest} />
      <mesh position={[0, 4.05, 0.19]}>
        <planeGeometry args={[9.6, 5.4]} />
        {/* Different keys force a new material when the texture arrives: three.js doesn't recompile a
            material whose `map` goes from empty to set, so the screen would stay flat. */}
        {tex ? (
          <meshBasicMaterial key="screen" map={tex} toneMapped={false} />
        ) : (
          <meshBasicMaterial key="off" color={C.darker} />
        )}
      </mesh>
    </group>
  );
}

/** A loaded bar, red 25 kg plates: the one piece of the build that has nothing to do with computers. */
function Barbell() {
  const plates = [0, 1].flatMap((k) => [-1, 1].map((side) => ({ x: side * (3.4 + k * 0.17), k })));
  return (
    <group position={[-1.5, 0.25, 4.85]}>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.05, 0.05, 9.4, 12]} />
        <meshStandardMaterial color={C.metal} roughness={0.5} metalness={0.5} />
      </mesh>
      {plates.map(({ x, k }) => (
        <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.6 - k * 0.12, 0.6 - k * 0.12, 0.15, 32]} />
          <meshStandardMaterial color={k === 0 ? C.accent : C.accentMuted} roughness={0.8} />
        </mesh>
      ))}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 3.75, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.1, 0.1, 0.1, 16]} />
          <meshStandardMaterial color={C.metal} roughness={0.5} metalness={0.5} />
        </mesh>
      ))}
    </group>
  );
}

function Board({ introStep, reduced }: { introStep: number; reduced: boolean }) {
  const positions = useMemo(() => makeTraces(), []);

  return (
    <group>
      <B size={[17, 0.3, 15]} pos={[0, -0.5, -2]} color={C.tray} />
      <B size={[11, 0.2, 9]} pos={[-1.5, -0.1, 0]} color={C.board} />
      {[
        [-6.6, -4.1],
        [3.6, -4.1],
        [-6.6, 4.1],
        [3.6, 4.1],
      ].map(([x, z]) => (
        <mesh key={`${x},${z}`} position={[x, -0.25, z]}>
          <cylinderGeometry args={[0.18, 0.18, 0.2, 12]} />
          <meshStandardMaterial color={C.metal} roughness={0.6} metalness={0.3} />
        </mesh>
      ))}
      <lineSegments position={[0, 0, 0]}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color={C.mid} />
      </lineSegments>
      {/* VRM heatsink and chipset: decoration */}
      <B size={[0.5, 0.7, 2.6]} pos={[-4.3, 0.35, -0.8]} color={C.dark} />
      <B size={[0.5, 0.7, 2.6]} pos={[-1.5, 0.35, -3.3]} color={C.dark} rot={[0, Math.PI / 2, 0]} />
      <B size={[1.2, 0.3, 1.2]} pos={[1.0, 0.15, -0.1]} color={C.mid} />
      <CpuSocket step={introStep} reduced={reduced} />
      <Psu />
      <Barbell />
    </group>
  );
}

/* ───────────────────────── interaction ───────────────────────── */

const COMPONENTS: Record<PartId, (p: Hot) => ReactNode> = {
  me: Monitor,
  cpu: Cpu,
  ram: Ram,
  ssd: Ssd,
  gpu: Gpu,
  nic: Nic,
  io: IoShield,
};

/** Label anchor above each part, in scene units. */
const LABEL_AT: Record<PartId, [number, number, number]> = {
  me: [-1.5, 7.5, -7.6],
  cpu: [-1.5, 2.8, -0.8],
  ram: [3.4, 1.7, -3.4],
  ssd: [6.2, 1.5, 1.6],
  gpu: [-2.0, 2.3, 2.6],
  nic: [-4.6, 1.3, -3.0],
  io: [-7.6, 2.5, 0.2],
};

/** Drops its children in from above the first frame `step` reaches `order`; hidden until then. */
function DropIn({
  order,
  step,
  reduced,
  delay = 0,
  duration = INTRO_DROP_SECONDS,
  height = 9,
  children,
}: {
  order: number;
  step: number;
  reduced: boolean;
  delay?: number;
  duration?: number;
  height?: number;
  children: ReactNode;
}) {
  const ref = useRef<Group>(null);
  const t0 = useRef<number | null>(null);
  useFrame((state) => {
    const g = ref.current;
    if (!g) return;
    if (step < order) {
      g.visible = false;
      t0.current = null;
      return;
    }
    if (t0.current === null) t0.current = state.clock.elapsedTime;
    const elapsed = state.clock.elapsedTime - t0.current - delay;
    if (!reduced && elapsed < 0) {
      g.visible = false;
      return;
    }
    g.visible = true;
    const p = reduced ? 1 : Math.min(1, elapsed / duration);
    g.position.y = Math.pow(1 - p, 3) * height;
  });
  return <group ref={ref}>{children}</group>;
}

/** Runs the intro clock and reports which beat we're on. */
function IntroDriver({ playing, onStep, onDone }: { playing: boolean; onStep: (n: number) => void; onDone: () => void }) {
  const t = useRef(0);
  const last = useRef(-1);
  const finished = useRef(false);
  useEffect(() => {
    t.current = 0;
    last.current = -1;
    finished.current = false;
  }, [playing]);
  useFrame((_, dt) => {
    if (!playing || finished.current) return;
    t.current += Math.min(dt, 0.1);
    const step = Math.min(INTRO_OUTRO_STEP, Math.floor(t.current / INTRO_BEAT));
    if (step !== last.current) {
      last.current = step;
      onStep(step);
    }
    if (t.current >= INTRO_OUTRO_STEP * INTRO_BEAT + INTRO_OUTRO_SECONDS) {
      finished.current = true;
      onDone();
    }
  });
  return null;
}

function Interactive({
  id,
  selected,
  hovered,
  onHover,
  onSelect,
  reduced,
  photoUrl,
  introStep,
}: {
  id: PartId;
  selected: PartId | null;
  hovered: PartId | null;
  onHover: (id: PartId | null) => void;
  onSelect: (id: PartId) => void;
  reduced: boolean;
  photoUrl: string;
  introStep: number;
}) {
  const ref = useRef<Group>(null);
  const hot = selected === id || hovered === id;
  const Part = COMPONENTS[id];
  const part = PARTS.find((p) => p.id === id)!;
  const order = INTRO_SEQUENCE.indexOf(id);

  useFrame((_, dt) => {
    const g = ref.current;
    if (!g) return;
    const lift = hot ? 0.3 : 0;
    g.position.y = reduced ? lift : MathUtils.damp(g.position.y, lift, 9, dt);
  });

  return (
    <>
      <DropIn order={order} step={introStep} reduced={reduced} height={id === "cpu" ? 0 : 9}>
      <group
        ref={ref}
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover(id);
        }}
        onPointerOut={() => onHover(null)}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(id);
        }}
      >
        <Part hot={hot} reduced={reduced} photoUrl={photoUrl} introStep={introStep} />
      </group>
      </DropIn>
      {introStep >= order && (
      <Html position={LABEL_AT[id]} center zIndexRange={[10, 0]} style={{ pointerEvents: "none" }}>
        <div
          className={`rounded-control border px-2 py-0.5 font-mono text-[11px] leading-tight whitespace-nowrap select-none ${
            hot ? "border-accent bg-accent text-ink" : "border-line bg-canvas/85 text-ink-2"
          }`}
        >
          {part.label}
          <span className={hot ? "text-ink" : "text-ink-3"}> · {part.role}</span>
        </div>
      </Html>
      )}
    </>
  );
}

/** Eases the camera to the selected part, and shifts the view so the part stays clear of the panel. */
function CameraRig({
  focus,
  panelOpen,
  locked,
  controls,
  reduced,
}: {
  focus: PartId | null;
  panelOpen: boolean;
  locked: boolean;
  controls: React.RefObject<ElementRef<typeof OrbitControls> | null>;
  reduced: boolean;
}) {
  const { camera, size } = useThree();
  const goalPos = useRef(new Vector3(...OVERVIEW_VIEW.position));
  const goalTarget = useRef(new Vector3(...OVERVIEW_VIEW.target));
  const offset = useRef({ x: 0, y: 0 });
  const userOrbiting = useRef(false);

  const aspect = size.width / size.height;
  const desktopPanel = size.width >= 768;
  const panelFrac = desktopPanel ? Math.min(1000, 0.64 * size.width) / size.width : 0;
  // Narrow viewports need the camera further back to keep the whole board in frame.
  const back = aspect < 0.8 ? 1.75 : aspect < 1.2 ? 1.4 : 1;

  useEffect(() => {
    const view = focus ? PARTS.find((p) => p.id === focus)!.view : OVERVIEW_VIEW;
    const target = new Vector3(...view.target);
    goalTarget.current.copy(target);
    goalPos.current.copy(target).add(new Vector3(...view.position).sub(target).multiplyScalar(back));
    userOrbiting.current = false;
  }, [focus, back]);

  useFrame((_, dt) => {
    const c = controls.current;
    if (!c) return;
    const k = reduced ? 1 : 1 - Math.exp(-(locked ? 1.8 : 4.5) * dt);
    if (!userOrbiting.current) {
      camera.position.lerp(goalPos.current, k);
      c.target.lerp(goalTarget.current, k);
    }
    const wantX = panelOpen && desktopPanel ? (panelFrac / 2) * size.width : 0;
    const wantY = panelOpen && !desktopPanel ? 0.36 * size.height : 0;
    offset.current.x += (wantX - offset.current.x) * k;
    offset.current.y += (wantY - offset.current.y) * k;
    if (Math.abs(offset.current.x) + Math.abs(offset.current.y) < 0.01) {
      camera.clearViewOffset();
    } else {
      camera.setViewOffset(size.width, size.height, offset.current.x, offset.current.y, size.width, size.height);
    }
    c.update();
  });

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enabled={!locked}
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      minDistance={4}
      maxDistance={MAX_DISTANCE * back}
      minPolarAngle={0.25}
      maxPolarAngle={1.38}
      onStart={() => {
        userOrbiting.current = true;
      }}
    />
  );
}

export default function Scene({
  selected,
  focus,
  introStep,
  introPlaying,
  onIntroStep,
  onIntroDone,
  hovered,
  onHover,
  onSelect,
  onBackground,
  reduced,
  photoUrl,
}: {
  selected: PartId | null;
  /** Part the camera should frame: the intro's current part, else the selected one. */
  focus: PartId | null;
  /** Current intro beat, or Infinity once the build is complete. */
  introStep: number;
  introPlaying: boolean;
  onIntroStep: (n: number) => void;
  onIntroDone: () => void;
  hovered: PartId | null;
  onHover: (id: PartId | null) => void;
  onSelect: (id: PartId) => void;
  onBackground: () => void;
  reduced: boolean;
  photoUrl: string;
}) {
  const controls = useRef<ElementRef<typeof OrbitControls> | null>(null);

  useEffect(() => {
    document.body.style.cursor = hovered ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hovered]);

  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: OVERVIEW_VIEW.position, fov: 32, near: 0.1, far: 120 }}
      onPointerMissed={onBackground}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={1.15} />
      <hemisphereLight args={["#f2ece1", "#16140f", 0.5]} />
      <directionalLight position={[6, 12, 8]} intensity={1.7} />
      <directionalLight position={[-8, 5, -4]} intensity={0.45} />
      <DropIn order={0} step={introStep} reduced={reduced}>
        <Board introStep={introStep} reduced={reduced} />
      </DropIn>
      {PARTS.map((p) => (
        <Interactive
          key={p.id}
          id={p.id}
          selected={selected}
          hovered={hovered}
          onHover={onHover}
          onSelect={onSelect}
          reduced={reduced}
          photoUrl={photoUrl}
          introStep={introStep}
        />
      ))}
      <IntroDriver playing={introPlaying} onStep={onIntroStep} onDone={onIntroDone} />
      <CameraRig focus={focus} panelOpen={selected !== null} locked={introPlaying} controls={controls} reduced={reduced} />
    </Canvas>
  );
}
