"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

/**
 * Four of the simulated fractal landscapes, each with one animal's 5,000-step
 * run replayed on it in a slow loop (extracted from the study's
 * agent_5000_steps page). The four runs share one clock so they can be
 * compared side by side. The trail follows the step-selection viewer's style:
 * an older path with a brighter recent one, drawn in the same palette.
 */

type Run = {
  id: string;
  side: number;
  steps: number;
  x: number[];
  y: number[];
  state: string; // 0 rest, 1 ranging, 2 searching, 3 foraging
  center: number[]; // centre of the habitat inside the home range
};

type Payload = { range: number; side: number; runs: Run[] };

const DATA_URL = "/data/fractal/runs.json";
const IMAGE_URL = (id: string) => `/data/fractal/${id}.jpg`;
const CANVAS = 480;
const TAU = Math.PI * 2;

// Playback: a slow, fixed pace, with resting skipped faster, looping
const POINTS_PER_SECOND = 90;
const REST_SPEEDUP = 3;
const END_HOLD_MS = 1200;
const RECENT = 70; // points of the trail drawn brighter and thicker

// Same palette as the step-selection viewer
const PAL = {
  rest: "#8f9ca8",
  outbound: "#5d8bf5",
  foraging: "#f2a22a",
  centre: "#ff5c8a",
};
const STATE_COLOUR: Record<string, string> = {
  "0": PAL.rest,
  "1": PAL.outbound,
  "2": PAL.outbound,
  "3": PAL.foraging,
};

const TITLE: Record<string, { title: string; sub: string }> = {
  "FRAC_ai0.96_sk000": {
    title: "Low aggregation",
    sub: "Low habitat barycentre skew",
  },
  "FRAC_ai0.99_sk000": {
    title: "High aggregation",
    sub: "Low habitat barycentre skew",
  },
  "FRAC_ai0.96_sk160": {
    title: "Low aggregation",
    sub: "High habitat barycentre skew",
  },
  "FRAC_ai0.99_sk160": {
    title: "High aggregation",
    sub: "High habitat barycentre skew",
  },
};

const subscribeReduced = (cb: () => void) => {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const reducedSnapshot = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function draw(
  ctx: CanvasRenderingContext2D,
  run: Run,
  img: HTMLImageElement | undefined,
  range: number,
  upto: number,
) {
  const n = run.x.length;
  const i = Math.max(0, Math.min(upto, n - 1));
  const k = CANVAS / run.side;
  const sx = (v: number) => v * k;
  const sy = (v: number) => (run.side - v) * k;

  ctx.clearRect(0, 0, CANVAS, CANVAS);
  ctx.fillStyle = "#20242b";
  ctx.fillRect(0, 0, CANVAS, CANVAS);
  if (img && img.complete) ctx.drawImage(img, 0, 0, CANVAS, CANVAS);

  // home range
  ctx.save();
  ctx.setLineDash([6, 5]);
  ctx.strokeStyle = "rgba(255,255,255,0.6)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(CANVAS / 2, CANVAS / 2, range * k, 0, TAU);
  ctx.stroke();
  ctx.restore();

  // habitat barycentre (centre of the habitat inside the home range)
  const cx = sx(run.center[0]);
  const cy = sy(run.center[1]);
  ctx.strokeStyle = PAL.centre;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 5, cy - 5);
  ctx.lineTo(cx + 5, cy + 5);
  ctx.moveTo(cx + 5, cy - 5);
  ctx.lineTo(cx - 5, cy + 5);
  ctx.stroke();

  // trail: older path batched by behaviour, the recent path brighter and thicker
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const oldEnd = Math.max(0, i - RECENT);
  ctx.globalAlpha = 0.9;
  ctx.lineWidth = 1.3;
  for (const code of ["1", "2", "3"]) {
    ctx.strokeStyle = STATE_COLOUR[code];
    ctx.beginPath();
    for (let j = 1; j <= oldEnd; j++) {
      if (run.state[j] !== code) continue;
      ctx.moveTo(sx(run.x[j - 1]), sy(run.y[j - 1]));
      ctx.lineTo(sx(run.x[j]), sy(run.y[j]));
    }
    ctx.stroke();
  }
  for (let j = oldEnd + 1; j <= i; j++) {
    if (run.state[j] === "0" && run.state[j - 1] === "0") continue;
    const t = 1 - (i - j) / RECENT;
    ctx.beginPath();
    ctx.moveTo(sx(run.x[j - 1]), sy(run.y[j - 1]));
    ctx.lineTo(sx(run.x[j]), sy(run.y[j]));
    ctx.strokeStyle = STATE_COLOUR[run.state[j]];
    ctx.globalAlpha = 0.9 + 0.1 * t;
    ctx.lineWidth = 1.5 + 1.5 * t;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // nest
  const nx = CANVAS / 2;
  const ny = CANVAS / 2;
  ctx.fillStyle = "#14212b";
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(nx, ny - 7);
  ctx.lineTo(nx + 7, ny + 5);
  ctx.lineTo(nx - 7, ny + 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // the animal
  ctx.fillStyle = STATE_COLOUR[run.state[i]];
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(sx(run.x[i]), sy(run.y[i]), 5, 0, TAU);
  ctx.fill();
  ctx.stroke();
}

export default function FractalRuns() {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvases = useRef<(HTMLCanvasElement | null)[]>([]);
  const images = useRef<Record<string, HTMLImageElement>>({});
  const posRef = useRef(0);
  const holdRef = useRef(0);

  const reduced = useSyncExternalStore(
    subscribeReduced,
    reducedSnapshot,
    () => false,
  );
  const [payload, setPayload] = useState<Payload | null>(null);
  const [failed, setFailed] = useState(false);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [started, setStarted] = useState(false); // pressed Play (needed with reduced motion)
  const [pos, setPos] = useState<number | null>(null); // null = show the full runs
  const [imagesReady, setImagesReady] = useState(0);

  const total = payload ? payload.runs[0].x.length : 0;
  const last = Math.max(0, total - 1);

  // run only while on screen, and load the data the first time it is seen
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), {
      threshold: 0.25,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || payload || failed) return;
    let live = true;
    fetch(DATA_URL)
      .then((r) =>
        r.ok ? r.json() : Promise.reject(new Error(String(r.status))),
      )
      .then((d: Payload) => {
        if (!live) return;
        for (const run of d.runs) {
          const img = new Image();
          img.onload = () => setImagesReady((c) => c + 1);
          img.src = IMAGE_URL(run.id);
          images.current[run.id] = img;
        }
        setPayload(d);
      })
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [visible, payload, failed]);

  // playback: one shared position for all four runs, looping
  // (reduced motion only stops the autoplay; pressing Play still runs it)
  const playing = visible && !paused && (!reduced || started) && total > 0;
  useEffect(() => {
    if (!playing || !payload) return;
    const runs = payload.runs;
    let raf = 0;
    let prev = 0;
    const frame = (ts: number) => {
      const dt = prev ? Math.min(0.1, (ts - prev) / 1000) : 0;
      prev = ts;
      if (holdRef.current > 0) {
        holdRef.current -= dt * 1000;
        if (holdRef.current <= 0) {
          holdRef.current = 0;
          posRef.current = 0;
        }
      } else {
        const i = Math.floor(posRef.current);
        const allResting = runs.every((r) => r.state[i] === "0");
        posRef.current +=
          POINTS_PER_SECOND * (allResting ? REST_SPEEDUP : 1) * dt;
        if (posRef.current >= last) {
          posRef.current = last;
          holdRef.current = END_HOLD_MS;
        }
      }
      setPos(Math.floor(posRef.current));
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [playing, payload, last]);

  // paint
  useEffect(() => {
    if (!payload) return;
    const upto = pos === null ? last : pos;
    payload.runs.forEach((run, i) => {
      const ctx = canvases.current[i]?.getContext("2d");
      if (ctx) draw(ctx, run, images.current[run.id], payload.range, upto);
    });
  }, [payload, pos, last, imagesReady]);

  return (
    <div
      ref={rootRef}
      className="w-full bg-black/40 backdrop-blur-md border border-white/10 rounded-sm overflow-hidden shadow-2xl"
    >
      {failed ? (
        <div className="p-10 text-center text-sm text-white/60">
          The example runs could not be loaded.
        </div>
      ) : (
        <div className="p-3 grid grid-cols-2 lg:grid-cols-4 gap-3">
          {(payload?.runs ?? Object.keys(TITLE).map((id) => ({ id }))).map(
            (run, i) => {
              const info = TITLE[run.id];
              return (
                <figure
                  key={run.id}
                  className="m-0 rounded-sm border border-white/10 bg-white/5 p-3 flex flex-col gap-2"
                >
                  <figcaption>
                    <span className="block text-xs tracking-wide text-indigo-300">
                      {info?.title}
                    </span>
                    <span className="mt-0.5 block text-[12px] leading-snug text-white/75 font-light">
                      {info?.sub}
                    </span>
                  </figcaption>
                  <canvas
                    ref={(el) => {
                      canvases.current[i] = el;
                    }}
                    width={CANVAS}
                    height={CANVAS}
                    role="img"
                    aria-label={`${info?.title}, ${info?.sub?.toLowerCase()}: a simulated landscape with one animal's 5,000-step run`}
                    className="block w-auto h-auto max-w-full max-h-[34dvh] lg:max-h-[30dvh] mx-auto aspect-square rounded-sm border border-white/10 bg-[#20242b]"
                  />
                </figure>
              );
            },
          )}
        </div>
      )}

      <div className="px-3 pb-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-white/65">
        <button
          type="button"
          onClick={() => {
            if (pos === null) {
              posRef.current = 0;
              setPos(0);
            }
            setStarted(true);
            setPaused(playing); // playing -> pause, otherwise play
          }}
          disabled={!payload}
          className="px-3 py-1 rounded-sm border border-orange-500/40 text-orange-300 hover:bg-orange-500/10 transition-colors min-w-20 disabled:opacity-40"
        >
          {playing ? "Pause" : "Play"}
        </button>
        <Key colour={PAL.outbound} shape="dot" label="Outbound" />
        <Key colour={PAL.foraging} shape="dot" label="Foraging" />
        <Key colour={PAL.centre} shape="cross" label="Habitat barycentre" />
        <span>▲ nest · dashed ring: home range · green: habitat</span>
      </div>
    </div>
  );
}

function Key({
  colour,
  shape,
  label,
}: {
  colour: string;
  shape: "dot" | "cross";
  label: string;
}) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <svg viewBox="0 0 12 12" className="w-3 h-3" aria-hidden="true">
        {shape === "dot" ? (
          <circle cx={6} cy={6} r={4.5} fill={colour} />
        ) : (
          <path d="M2 2L10 10M10 2L2 10" stroke={colour} strokeWidth={2} />
        )}
      </svg>
      {label}
    </span>
  );
}
