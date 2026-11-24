"use client";

import { useEffect, useRef, type RefObject } from "react";

/**
 * The shared "painted sky" used on every page: a gradient sky, stars, a sun or
 * moon, drifting clouds and layered hills, all with scroll parallax. Each page
 * gets its own time of day, so the site reads as one journey from sunset to
 * night. Renders absolutely-positioned layers; the parent supplies the fixed
 * container (and anything drawn on top, like the starlings).
 */

export type SkyVariant = "home" | "about" | "research" | "projects";

export type ScrollProgress = { target: number; current: number };

type SkyConfig = {
  gradient: string;
  /** deeper colours that fade in as the page scrolls */
  dusk: string;
  duskMax: number;
  starsBase: number;
  starsGain: number;
  starsMask: string;
  body: "sun" | "glow" | "moon";
  /** vh the sun/moon travels over a full scroll (positive = sinks) */
  bodyShift: number;
  hillsBack: string;
  hillsFront: string;
  clouds: { back: [string, string]; front: string };
};

const SKIES: Record<SkyVariant, SkyConfig> = {
  // golden hour: the landing page
  home: {
    gradient:
      "linear-gradient(to bottom, #2f2f78 0%, #5b3f96 24%, #9a4f9d 46%, #d9638f 64%, #f58a5c 78%, #fcb869 88%, #ffe08a 100%)",
    dusk: "linear-gradient(to bottom, #1a1450 0%, #3a1f6e 40%, #7a2f7e 75%, #a8406a 100%)",
    duskMax: 0.5,
    starsBase: 0.3,
    starsGain: 0.5,
    starsMask: "linear-gradient(to bottom, black 10%, transparent 45%)",
    body: "sun",
    bodyShift: 16,
    hillsBack: "#3a1a52",
    hillsFront: "#1c0b30",
    clouds: {
      back: ["bg-[#b45bd6]/30", "bg-[#ffb35c]/35"],
      front: "bg-[#ff7a6b]/40",
    },
  },
  // softer, slightly later light for the biography
  about: {
    gradient:
      "linear-gradient(to bottom, #26256a 0%, #4a3785 26%, #7d4896 50%, #b95488 72%, #e0705f 90%, #f29a65 100%)",
    dusk: "linear-gradient(to bottom, #151043 0%, #2e1a60 45%, #5c2a72 80%, #8a3566 100%)",
    duskMax: 0.55,
    starsBase: 0.4,
    starsGain: 0.45,
    starsMask: "linear-gradient(to bottom, black 10%, transparent 55%)",
    body: "sun",
    bodyShift: 14,
    hillsBack: "#33174b",
    hillsFront: "#190a2b",
    clouds: {
      back: ["bg-[#a050c8]/25", "bg-[#f0905a]/25"],
      front: "bg-[#e86a7a]/30",
    },
  },
  // twilight: the sun has just gone, only its glow is left
  research: {
    gradient:
      "linear-gradient(to bottom, #15123f 0%, #281c63 28%, #502872 54%, #8e3678 76%, #c4546c 92%, #e07a63 100%)",
    dusk: "linear-gradient(to bottom, #0c0830 0%, #1c1250 45%, #3a1d68 80%, #5f2a72 100%)",
    duskMax: 0.55,
    starsBase: 0.55,
    starsGain: 0.4,
    starsMask: "linear-gradient(to bottom, black 10%, transparent 65%)",
    body: "glow",
    bodyShift: 0,
    hillsBack: "#2a1248",
    hillsFront: "#140726",
    clouds: {
      back: ["bg-[#8a45c0]/25", "bg-[#d4607a]/20"],
      front: "bg-[#c4506c]/25",
    },
  },
  // night: moon, bright stars, a last faint glow on the horizon
  projects: {
    gradient:
      "linear-gradient(to bottom, #07051c 0%, #110c3d 34%, #221458 60%, #3d1c66 82%, #5b2a72 100%)",
    dusk: "linear-gradient(to bottom, #04030f 0%, #0b0730 50%, #1a0f48 100%)",
    duskMax: 0.4,
    starsBase: 0.75,
    starsGain: 0.25,
    starsMask: "linear-gradient(to bottom, black 15%, transparent 85%)",
    body: "moon",
    bodyShift: -6,
    hillsBack: "#1e0f3a",
    hillsFront: "#0b0420",
    clouds: {
      back: ["bg-[#5a3fb0]/15", "bg-[#7a3a9a]/15"],
      front: "bg-[#6a3aa0]/15",
    },
  },
};

const STARS = [
  "radial-gradient(1.4px 1.4px at 8% 9%, #fff, transparent)",
  "radial-gradient(1px 1px at 17% 22%, #fff, transparent)",
  "radial-gradient(1.4px 1.4px at 29% 6%, #fff, transparent)",
  "radial-gradient(1px 1px at 38% 17%, #fff, transparent)",
  "radial-gradient(1.2px 1.2px at 52% 11%, #fff, transparent)",
  "radial-gradient(1px 1px at 61% 26%, #fff, transparent)",
  "radial-gradient(1.4px 1.4px at 72% 8%, #fff, transparent)",
  "radial-gradient(1px 1px at 81% 19%, #fff, transparent)",
  "radial-gradient(1.2px 1.2px at 91% 12%, #fff, transparent)",
  "radial-gradient(1px 1px at 45% 31%, #fff, transparent)",
  "radial-gradient(1px 1px at 12% 34%, #fff, transparent)",
  "radial-gradient(1px 1px at 95% 33%, #fff, transparent)",
  "radial-gradient(1.2px 1.2px at 24% 44%, #fff, transparent)",
  "radial-gradient(1px 1px at 67% 41%, #fff, transparent)",
  "radial-gradient(1.4px 1.4px at 86% 47%, #fff, transparent)",
  "radial-gradient(1px 1px at 5% 54%, #fff, transparent)",
  "radial-gradient(1px 1px at 35% 58%, #fff, transparent)",
  "radial-gradient(1.2px 1.2px at 56% 52%, #fff, transparent)",
  "radial-gradient(1px 1px at 77% 62%, #fff, transparent)",
  "radial-gradient(1px 1px at 92% 70%, #fff, transparent)",
].join(",");

export const GRAIN_URL =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>\")";

export function Grain() {
  return (
    <div
      className="absolute inset-0 opacity-[0.03] mix-blend-overlay"
      style={{ backgroundImage: GRAIN_URL }}
    />
  );
}

export default function SkyScene({
  variant,
  progress,
}: {
  variant: SkyVariant;
  /** Shared scroll progress (0-1); this component eases it every frame */
  progress: RefObject<ScrollProgress>;
}) {
  const cfg = SKIES[variant];

  // parallax layers
  const duskEl = useRef<HTMLDivElement>(null);
  const starsEl = useRef<HTMLDivElement>(null);
  const bodyEl = useRef<HTMLDivElement>(null);
  const cloudsBackEl = useRef<HTMLDivElement>(null);
  const cloudsFrontEl = useRef<HTMLDivElement>(null);
  const hillsBackEl = useRef<SVGSVGElement>(null);
  const hillsFrontEl = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const move = (el: HTMLElement | SVGElement | null, vh: number) => {
      if (el) el.style.transform = `translate3d(0, ${vh.toFixed(2)}vh, 0)`;
    };
    const apply = (p: number) => {
      move(starsEl.current, -p * 3);
      move(bodyEl.current, p * cfg.bodyShift);
      move(cloudsBackEl.current, -p * 8);
      move(cloudsFrontEl.current, -p * 16);
      move(hillsBackEl.current, -p * 6);
      move(hillsFrontEl.current, -p * 12);
      if (duskEl.current)
        duskEl.current.style.opacity = (p * cfg.duskMax).toFixed(3);
      if (starsEl.current)
        starsEl.current.style.opacity = (cfg.starsBase + p * cfg.starsGain).toFixed(3);
    };

    apply(0);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Ease towards the scroll position, and sleep when there's nothing to do
    let raf = 0;
    const frame = () => {
      raf = 0;
      const s = progress.current;
      s.current += (s.target - s.current) * 0.12;
      if (Math.abs(s.target - s.current) < 0.0005) s.current = s.target;
      apply(s.current);
      if (s.current !== s.target) raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    // pages scroll inside their <main>, and scroll events don't bubble, so
    // listen in the capture phase on window
    const onScroll = (e: Event) => {
      const el = e.target;
      if (el instanceof HTMLElement && el.tagName === "MAIN") {
        const max = el.scrollHeight - el.clientHeight;
        progress.current.target = max > 0 ? Math.min(1, el.scrollTop / max) : 0;
        wake();
      }
    };
    window.addEventListener("scroll", onScroll, { capture: true, passive: true });
    wake();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll, { capture: true });
    };
  }, [cfg, progress]);

  return (
    <>
      {/* sky */}
      <div className="absolute inset-0" style={{ backgroundImage: cfg.gradient }} />

      {/* deeper colour that fades in as you scroll */}
      <div
        ref={duskEl}
        className="absolute inset-0 opacity-0"
        style={{ backgroundImage: cfg.dusk }}
      />

      {/* stars */}
      <div
        ref={starsEl}
        className="absolute inset-0"
        style={{
          opacity: cfg.starsBase,
          backgroundImage: STARS,
          WebkitMaskImage: cfg.starsMask,
          maskImage: cfg.starsMask,
        }}
      />

      {/* sun / glow / moon */}
      <div ref={bodyEl} className="absolute inset-0">
        {cfg.body === "sun" && (
          <div className="absolute left-1/2 top-[80%] w-[16vmin] h-[16vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#fff1c4] shadow-[0_0_60px_30px_rgba(255,190,90,0.6),0_0_220px_110px_rgba(255,110,90,0.35)]" />
        )}
        {cfg.body === "glow" && (
          <div className="absolute left-1/2 top-[88%] w-[90vmin] h-[40vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,150,90,0.55),rgba(220,80,100,0.25)_45%,transparent_72%)]" />
        )}
        {cfg.body === "moon" && (
          <div className="absolute left-[78%] top-[22%] w-[9vmin] h-[9vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#f3eeff] shadow-[0_0_40px_14px_rgba(200,190,255,0.45),0_0_140px_60px_rgba(150,120,255,0.2)]" />
        )}
      </div>

      {/* slow-drifting streaks of cloud */}
      <div ref={cloudsBackEl} className="absolute inset-0">
        <div
          className={`cloud-drift absolute left-[5%] top-[44%] w-[55%] h-[8vh] rounded-full blur-3xl [animation-duration:150s] ${cfg.clouds.back[0]}`}
        />
        <div
          className={`cloud-drift absolute left-[30%] top-[68%] w-[60%] h-[6vh] rounded-full blur-2xl [animation-duration:120s] [animation-direction:alternate-reverse] ${cfg.clouds.back[1]}`}
        />
      </div>
      <div ref={cloudsFrontEl} className="absolute inset-0">
        <div
          className={`cloud-drift absolute -left-[10%] top-[58%] w-[70%] h-[7vh] rounded-full blur-2xl ${cfg.clouds.front}`}
        />
      </div>

      {/* silhouetted hills (extend below the screen so they can rise) */}
      <svg
        ref={hillsBackEl}
        viewBox="0 0 1440 440"
        preserveAspectRatio="none"
        className="absolute -bottom-[15vh] left-0 w-full h-[31vh]"
      >
        <path
          d="M0,120 C180,60 320,150 520,100 C720,50 860,140 1060,90 C1220,50 1340,100 1440,80 L1440,440 L0,440 Z"
          fill={cfg.hillsBack}
        />
      </svg>
      <svg
        ref={hillsFrontEl}
        viewBox="0 0 1440 440"
        preserveAspectRatio="none"
        className="absolute -bottom-[15vh] left-0 w-full h-[31vh]"
      >
        <path
          d="M0,160 C220,120 380,190 600,150 C820,110 980,190 1180,150 C1300,128 1380,150 1440,140 L1440,440 L0,440 Z"
          fill={cfg.hillsFront}
        />
      </svg>
    </>
  );
}
