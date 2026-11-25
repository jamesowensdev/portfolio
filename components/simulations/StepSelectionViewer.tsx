"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

/**
 * A replay of one recorded run of the step-selection model: a central-place
 * forager making trips from a nest across a land-cover mosaic. Every value
 * shown (candidate probabilities and score terms)
 * was recorded from the model as it ran. The recording is trimmed to the first
 * eight trips so it loads quickly, and plays at a fixed pace on a loop.
 */

// ---------------------------------------------------------------------------
// Data
// ---------------------------------------------------------------------------

type Dec = (number | number[])[];

// the terms' weights differ between outbound, foraging and returning movement
type Kernel = {
  goal_pull: number;
  selection_weight: number;
  patch_return_beta: number;
  outward_beta: number;
};

type Data = {
  meta: {
    landscape: string;
    seed: number;
    num_steps: number;
    width: number;
    height: number;
    nest: [number, number];
  };
  constants: {
    step_seconds: number;
    cell_size_m: number;
    range_radius_cells: number;
    range_radius_m: number;
    forage_entry: number;
    forage_exit: number;
    range_return_start: number;
    range_return_chance: number;
    forage_step_chance_at_entry: number;
    entry_quality: number;
    exit_quality: number;
    num_candidates: number;
    habitat_beta: number;
  };
  params: {
    rest_mean_s: number;
    patch_edge_score: number;
    range_beta: number;
    outbound: Kernel;
    foraging: Kernel;
    returning: Kernel;
  };
  term_names: string[];
  habitat: {
    width: number;
    height: number;
    cells_per_pixel: number;
    b64: string;
  };
  steps: {
    x: number[];
    y: number[];
    state: number[];
    trip: number[];
    quality: number[];
    score: number[];
    goal_x: (number | null)[];
    goal_y: (number | null)[];
    trip_steps: number[];
    trip_limit: number[];
    p_enter: number[];
    p_leave: number[];
    p_resume: number[];
    rest_left: number[];
    coverage_whole: number[];
    coverage_habitat: number[];
  };
  decisions: Record<string, Dec>;
  events: { step: number; text: string; from: number; to: number }[];
  departures: number[];
};

type Loaded = {
  data: Data;
  hab: HTMLCanvasElement;
  contour: number[];
  /** the steps at which a move is chosen from candidates (rests are left out) */
  active: number[];
};

// Palette (the dark scheme of the original viewer)
const PAL = {
  ink: "#e5edf0",
  muted: "#93a6b2",
  panel: "#15232c",
  rule: "#28394a",
  alert: "#ee6a56",
  states: ["#8f9ca8", "#5d8bf5", "#f2a22a", "#3cc590"],
};
const STATE_LABEL = ["At nest", "Outbound", "Foraging", "Returning"];
const TAU = Math.PI * 2;

// Playback: a fixed pace, with resting skipped quickly
const STEPS_PER_SECOND = 60;
const END_HOLD_MS = 1600;

const fmt = (v: number, d = 0) =>
  Number(v).toLocaleString("en-GB", {
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  });

// pale-to-dark green habitat ramp
const RAMP: [number, string][] = [
  [0, "#f1ead4"],
  [0.25, "#d8dca4"],
  [0.45, "#a7c47a"],
  [0.65, "#5fa05e"],
  [0.85, "#2c7a4c"],
  [1, "#0e4a36"],
];
const hexRgb = (h: string) =>
  [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const LUT: number[][] = [];
for (let v = 0; v < 256; v++) {
  const t = v / 255;
  let j = 0;
  while (j < RAMP.length - 2 && t > RAMP[j + 1][0]) j++;
  const [t0, c0] = RAMP[j];
  const [t1, c1] = RAMP[j + 1];
  const u = Math.min(1, Math.max(0, (t - t0) / (t1 - t0)));
  const a = hexRgb(c0);
  const b = hexRgb(c1);
  LUT.push(a.map((x, i) => Math.round(x + (b[i] - x) * u)));
}

/** Decode the habitat raster, paint it, and trace the foraging-entry outline. */
function prepare(data: Data): Loaded {
  const hab = data.habitat;
  const bytes = Uint8Array.from(atob(hab.b64), (c) => c.charCodeAt(0));
  const canvas = document.createElement("canvas");
  canvas.width = hab.width;
  canvas.height = hab.height;
  const hc = canvas.getContext("2d");
  if (hc) {
    const img = hc.createImageData(hab.width, hab.height);
    for (let py = 0; py < hab.height; py++) {
      const row = hab.height - 1 - py; // row 0 of the data is y = 0 (bottom)
      for (let px = 0; px < hab.width; px++) {
        const rgb = LUT[bytes[row * hab.width + px]];
        const o = (py * hab.width + px) * 4;
        img.data[o] = rgb[0];
        img.data[o + 1] = rgb[1];
        img.data[o + 2] = rgb[2];
        img.data[o + 3] = 255;
      }
    }
    hc.putImageData(img, 0, 0);
  }

  // marching squares at the foraging-entry level, in world coordinates
  const contour: number[] = [];
  const w = hab.width;
  const h = hab.height;
  const cpp = hab.cells_per_pixel;
  const thr = data.constants.entry_quality * 255;
  const v = (r: number, c: number) => bytes[r * w + c];
  const cx = (c: number) => (c + 0.5) * cpp;
  const cy = (r: number) => (r + 0.5) * cpp;
  const lerp = (a: number, b: number) => (thr - a) / (b - a);
  for (let r = 0; r < h - 1; r++) {
    for (let c = 0; c < w - 1; c++) {
      const a = v(r, c);
      const b = v(r, c + 1);
      const cc = v(r + 1, c + 1);
      const d = v(r + 1, c);
      const idx =
        (a >= thr ? 1 : 0) |
        (b >= thr ? 2 : 0) |
        (cc >= thr ? 4 : 0) |
        (d >= thr ? 8 : 0);
      if (idx === 0 || idx === 15) continue;
      const L = () => [cx(c), cy(r) + lerp(a, d) * cpp];
      const B = () => [cx(c) + lerp(a, b) * cpp, cy(r)];
      const R = () => [cx(c + 1), cy(r) + lerp(b, cc) * cpp];
      const T = () => [cx(c) + lerp(d, cc) * cpp, cy(r + 1)];
      const seg = (p: () => number[], q: () => number[]) => {
        const P1 = p();
        const Q = q();
        contour.push(P1[0], P1[1], Q[0], Q[1]);
      };
      switch (idx) {
        case 1:
        case 14:
          seg(L, B);
          break;
        case 2:
        case 13:
          seg(B, R);
          break;
        case 3:
        case 12:
          seg(L, R);
          break;
        case 4:
        case 11:
          seg(R, T);
          break;
        case 6:
        case 9:
          seg(B, T);
          break;
        case 7:
        case 8:
          seg(L, T);
          break;
        case 5:
          seg(L, B);
          seg(R, T);
          break;
        case 10:
          seg(L, T);
          seg(B, R);
          break;
      }
    }
  }

  return {
    data,
    hab: canvas,
    contour,
    active: Array.from({ length: data.meta.num_steps }, (_, k) => k).filter(
      (k) => data.decisions[String(k)],
    ),
  };
}

// ---------------------------------------------------------------------------
// Map
// ---------------------------------------------------------------------------

function drawMap(canvas: HTMLCanvasElement, L: Loaded, i: number) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const { data, hab, contour } = L;
  const S = data.steps;
  const W = data.meta.width;
  const H = data.meta.height;
  const NEST = data.meta.nest;
  const dpr = window.devicePixelRatio || 1;
  const mapPx = canvas.width / dpr;
  const size = Math.max(W, H);
  const k = mapPx / size;
  const sx = (x: number) => x * k;
  const sy = (y: number) => (H - y) * k;
  const cpp = data.habitat.cells_per_pixel;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, mapPx, mapPx);

  // habitat, then the foraging-entry outline
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(hab, 0, 0, size / cpp, size / cpp, 0, 0, mapPx, mapPx);
  ctx.strokeStyle = "rgba(255,255,255,0.92)";
  ctx.lineWidth = 1.7;
  ctx.lineCap = "round";
  ctx.beginPath();
  for (let s = 0; s < contour.length; s += 4) {
    ctx.moveTo(sx(contour[s]), sy(contour[s + 1]));
    ctx.lineTo(sx(contour[s + 2]), sy(contour[s + 3]));
  }
  ctx.stroke();

  // maximum foraging radius
  ctx.save();
  ctx.setLineDash([6, 6]);
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = "rgba(20,33,43,0.6)";
  ctx.beginPath();
  ctx.arc(
    sx(NEST[0]),
    sy(NEST[1]),
    data.constants.range_radius_cells * k,
    0,
    TAU,
  );
  ctx.stroke();
  ctx.restore();

  // trail: older path batched by behaviour, the recent path brighter and thicker
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const recent = 140;
  const oldEnd = Math.max(0, i - recent);
  ctx.globalAlpha = 0.9;
  ctx.lineWidth = 1.8;
  for (let s = 1; s < PAL.states.length; s++) {
    ctx.strokeStyle = PAL.states[s];
    ctx.beginPath();
    for (let j = 1; j <= oldEnd; j++) {
      if (S.state[j] !== s) continue;
      ctx.moveTo(sx(S.x[j - 1]), sy(S.y[j - 1]));
      ctx.lineTo(sx(S.x[j]), sy(S.y[j]));
    }
    ctx.stroke();
  }
  for (let j = oldEnd + 1; j <= i; j++) {
    if (S.state[j] === 0 && S.state[j - 1] === 0) continue;
    const t = 1 - (i - j) / recent;
    ctx.beginPath();
    ctx.moveTo(sx(S.x[j - 1]), sy(S.y[j - 1]));
    ctx.lineTo(sx(S.x[j]), sy(S.y[j]));
    ctx.strokeStyle = PAL.states[S.state[j]];
    ctx.globalAlpha = 0.9 + 0.1 * t;
    ctx.lineWidth = 2.2 + 1.8 * t;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // nest
  const nx = sx(NEST[0]);
  const ny = sy(NEST[1]);
  ctx.fillStyle = "#14212b";
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(nx, ny - 9);
  ctx.lineTo(nx + 9, ny + 6);
  ctx.lineTo(nx - 9, ny + 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // this trip's goal and the line to it (only if the model has one)
  const st = S.state[i];
  const gx = S.goal_x[i];
  const gy = S.goal_y[i];
  const px = sx(S.x[i]);
  const py = sy(S.y[i]);
  if ((st === 1 || st === 2) && gx !== null && gy !== null) {
    const qx = sx(gx);
    const qy = sy(gy);
    ctx.save();
    ctx.setLineDash([4, 5]);
    ctx.strokeStyle = PAL.states[3];
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(qx, qy);
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = PAL.states[3];
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(qx - 8, qy);
    ctx.lineTo(qx + 8, qy);
    ctx.moveTo(qx, qy - 8);
    ctx.lineTo(qx, qy + 8);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(qx, qy, 5, 0, TAU);
    ctx.stroke();
  }

  // the animal
  ctx.fillStyle = PAL.states[st];
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(px, py, 7.5, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "rgba(20,33,43,0.8)";
  ctx.font = "600 11px system-ui, sans-serif";
  ctx.fillText("nest", nx + 12, ny + 4);
}

// ---------------------------------------------------------------------------
// Candidate dial
// ---------------------------------------------------------------------------

const R0 = 42;
const RMAX = 130;
const polar = (th: number, r: number): [number, number] => [
  Math.cos(th) * r,
  -Math.sin(th) * r,
];
const signedGap = (a: number, b: number) =>
  ((((a - b + Math.PI) % TAU) + TAU) % TAU) - Math.PI;
const angGap = (a: number, b: number) => Math.abs(signedGap(a, b));
const DIAL_HALF_SPAN = (75 * Math.PI) / 180;
const DIAL_MAX_ZOOM = 40;
/** set to true to magnify the angles when the candidates span only a few degrees */
const DIAL_MAGNIFY = true;

/** When candidates span only a few degrees (a smoothly moving animal) the
 *  spokes would pile up, so the dial magnifies the angles about their centre. */
function dialGeometry(heads: number[]) {
  let sx = 0;
  let sy = 0;
  heads.forEach((a) => {
    sx += Math.cos(a);
    sy += Math.sin(a);
  });
  const centre = Math.atan2(sy, sx);
  const offs = heads.map((a) => signedGap(a, centre));
  const lo = Math.min(...offs);
  const hi = Math.max(...offs);
  const maxDev = Math.max(Math.abs(lo), Math.abs(hi), 1e-6);
  const raw = Math.min(DIAL_MAX_ZOOM, Math.max(1, DIAL_HALF_SPAN / maxDev));
  const zoom = !DIAL_MAGNIFY || raw < 1.15 ? 1 : raw;
  const limit = (165 * Math.PI) / 180;
  const map = (a: number) =>
    zoom === 1
      ? a
      : centre + Math.max(-limit, Math.min(limit, zoom * signedGap(a, centre)));
  return { zoom, map, shownSpan: Math.min(TAU, zoom * (hi - lo)) };
}

// Short, single-line names: the score table keeps a fixed height so nothing shifts
const TERM_LABEL: Record<string, string> = {
  habitat: "Habitat",
  range: "Beyond range",
  outward: "Away from nest",
  patch_return: "Patch pull",
};

function termTitle(n: string) {
  if (n === "goal") return "Pull to nest";
  return TERM_LABEL[n] || n;
}

// the terms listed for every move; those not in play in the current state are greyed out
const SHOWN_TERMS = ["habitat", "outward", "goal"];

// general form of each term (the same for every move)
const TERM_FORMULA: Record<string, string> = {
  habitat: "weight × β × habitat quality where the step ends.",
  outward:
    "β × cos(θ), θ = angle between the step and the direction away from the nest.",
  goal: "β × cos(θ), θ = angle between the step and the direction to the nest.",
};

// sized from the viewport height so the whole viewer fits one screen on large displays
const DIAL_SIZE =
  "w-full max-w-[300px] mx-auto block aspect-square lg:max-w-full lg:w-[clamp(200px,calc(100dvh-430px),280px)]";

const PANEL = "rounded-sm border border-white/10 bg-white/5 p-3 flex flex-col";

// Two panels (the dial, then the score breakdown) as grid children
function Dial({ L, step, move }: { L: Loaded; step: number; move: number }) {
  const { data } = L;
  const S = data.steps;
  const [hover, setHover] = useState(-1);
  const dec = data.decisions[String(step)];
  const svgRef = useRef<SVGSVGElement>(null);

  const note = (msg: string) => (
    <>
      <div className={PANEL}>
        <h4 className="text-sm font-semibold text-white mb-2 flex justify-between">
          <span>Choosing the next step</span>
          <span className="text-xs font-normal text-white/55 tabular-nums">
            move {fmt(move)}
          </span>
        </h4>
        <svg
          viewBox="-150 -150 300 300"
          className={DIAL_SIZE}
          role="img"
          aria-label="Candidate steps"
        >
          <circle r={R0 - 6} fill="none" stroke={PAL.rule} strokeWidth={1.5} />
          <circle
            r={RMAX}
            fill="none"
            stroke={PAL.rule}
            strokeDasharray="3 5"
          />
          <text y={4} textAnchor="middle" fontSize={11} fill={PAL.muted}>
            {STATE_LABEL[S.state[step]]}
          </text>
        </svg>
        <p className="text-xs text-white/60 mt-1">{msg}</p>
      </div>
    </>
  );

  if (!dec) {
    return note(
      S.state[step] === 0
        ? "Resting at the nest: no movement, so no step is chosen. The animal leaves again shortly."
        : "This step is not a choice from candidates.",
    );
  }

  const chosen = dec[0] as number;
  const prevHeading = dec[1] as number;
  const ax = dec[2] as number;
  const ay = dec[3] as number;
  const lens = dec[4] as number[];
  const heads = dec[5] as number[];
  const probs = dec[6] as number[];
  const K = probs.length;
  const pScale = Math.max(...probs);
  const G = dialGeometry(heads);
  const width = Math.max(2.5, Math.min(8, ((R0 * G.shownSpan) / K) * 1.3));
  const kShow = hover >= 0 && hover < K ? hover : chosen;
  const cell = data.constants.cell_size_m;
  const zoomTag = G.zoom.toFixed(G.zoom < 10 ? 1 : 0);

  const order = [...probs.keys()].sort(
    (x, y) =>
      (x === chosen || x === kShow ? 1 : 0) -
        (y === chosen || y === kShow ? 1 : 0) ||
      (x === kShow ? 1 : 0) - (y === kShow ? 1 : 0),
  );

  // previous heading (persistence) and goal bearing markers
  const tri = (th: number, r: number, col: string, key: string) => {
    const pts = [
      polar(th, r + 7),
      polar(th + 0.32, r - 4),
      polar(th - 0.32, r - 4),
    ];
    return (
      <polygon
        key={key}
        points={pts.map((q) => q.join(",")).join(" ")}
        fill={col}
      />
    );
  };
  const prev = S.state[Math.max(0, step - 1)];
  const goIdx = data.term_names.indexOf("goal");
  const termValues = (idx: number) =>
    Array.isArray(dec[7 + idx])
      ? (dec[7 + idx] as number[])
      : new Array(K).fill(0);
  const goalActive = goIdx >= 0 && termValues(goIdx).some((v) => v !== 0);
  const gxPrev = S.goal_x[step - 1];
  const goal: [number, number] | null =
    prev === 3
      ? data.meta.nest
      : gxPrev !== null && gxPrev !== undefined
        ? [gxPrev, S.goal_y[step - 1] as number]
        : null;

  const [lx, ly] = polar(
    G.map(heads[kShow]),
    R0 + ((RMAX - R0) * probs[kShow]) / pScale + 18,
  );

  const onMove = (e: React.PointerEvent<SVGCircleElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const r = svg.getBoundingClientRect();
    const s = 300 / r.width;
    const x = (e.clientX - r.left) * s - 150;
    const y = (e.clientY - r.top) * s - 150;
    const rad = Math.hypot(x, y);
    let k = -1;
    if (rad >= R0 - 8) {
      const th = Math.atan2(-y, x);
      let best = Infinity;
      heads.forEach((h, c) => {
        const g = angGap(G.map(h), th);
        if (g < best) {
          best = g;
          k = c;
        }
      });
    }
    if (k !== hover) setHover(k);
  };

  // breakdown for the chosen (or hovered) candidate
  const turn = signedGap(heads[kShow], prevHeading);
  let total = 0;
  const rows: ReactNode[] = [];
  data.term_names.forEach((n, idx) => {
    total += termValues(idx)[kShow];
  });
  SHOWN_TERMS.forEach((n) => {
    const idx = data.term_names.indexOf(n);
    if (idx < 0) return;
    const vals = termValues(idx);
    const val = vals[kShow];
    const on = vals.some((x) => x !== 0);
    const w = Math.min(50, (Math.abs(val) / 6) * 50);
    rows.push(
      <Row
        key={n}
        name={termTitle(n)}
        value={
          on ? `${val >= 0 ? "+" : "−"}${Math.abs(val).toFixed(2)}` : "off"
        }
      >
        <span className="relative block h-1.5 rounded bg-white/10">
          <i className="absolute left-1/2 -top-0.5 -bottom-0.5 w-px bg-white/30" />
          {on && (
            <i
              className="absolute top-0 bottom-0 rounded"
              style={{
                width: `${w}%`,
                background: val >= 0 ? PAL.states[3] : PAL.alert,
                ...(val >= 0 ? { left: "50%" } : { right: "50%" }),
              }}
            />
          )}
        </span>
      </Row>,
    );
  });

  return (
    <>
      <div className={PANEL}>
        <h4 className="text-sm font-semibold text-white mb-2 flex justify-between">
          <span>Choosing the next step</span>
          <span className="text-xs font-normal text-white/55 tabular-nums">
            move {fmt(move)}
          </span>
        </h4>
        <div className="flex-1 flex flex-col justify-center">
          <svg
            ref={svgRef}
            viewBox="-150 -150 300 300"
            className={DIAL_SIZE}
            role="img"
            aria-label="Probability of each random candidate step, drawn at its direction"
          >
            <circle
              r={R0 - 6}
              fill="none"
              stroke={PAL.rule}
              strokeWidth={1.5}
            />
            <circle
              r={RMAX}
              fill="none"
              stroke={PAL.rule}
              strokeDasharray="3 5"
            />
            {G.zoom > 1 && (
              <text x={-146} y={-134} fontSize={10} fill={PAL.muted}>
                angles magnified ×{zoomTag}
              </text>
            )}
            {order.map((c) => {
              const th = G.map(heads[c]);
              const [x1, y1] = polar(th, R0);
              const [x2, y2] = polar(
                th,
                R0 + ((RMAX - R0) * probs[c]) / pScale,
              );
              const on = c === chosen || c === kShow;
              return (
                <line
                  key={c}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={c === chosen ? PAL.states[2] : PAL.states[1]}
                  strokeWidth={on ? width + 2.5 : width}
                  opacity={on ? 1 : 0.65}
                />
              );
            })}
            <text
              x={lx}
              y={ly + 4}
              textAnchor="middle"
              fontSize={11}
              fill={PAL.ink}
            >
              {(probs[kShow] * 100).toFixed(1)}%
            </text>
            {tri(G.map(prevHeading), R0 - 10, PAL.muted, "prev")}
            {goal &&
              goalActive &&
              tri(
                G.map(Math.atan2(goal[1] - ay, goal[0] - ax)),
                R0 - 10,
                PAL.states[3],
                "goal",
              )}
            <circle
              r={RMAX + 14}
              fill="transparent"
              style={{ cursor: "crosshair" }}
              onPointerMove={onMove}
              onPointerLeave={() => setHover(-1)}
            />
            <text
              y={-3}
              textAnchor="middle"
              fontSize={10}
              fill={PAL.muted}
              pointerEvents="none"
            >
              {STATE_LABEL[prev].toLowerCase()}
            </text>
            <text
              y={11}
              textAnchor="middle"
              fontSize={10.5}
              fill={PAL.ink}
              pointerEvents="none"
            >
              {fmt(lens[chosen] * cell, 2)} m
            </text>
          </svg>
          <p className="text-[11px] text-white/60 leading-snug mt-1">
            Spoke length is probability; amber is the chosen step. Hover a spoke
            for its numbers. Grey triangle: previous heading; green: goal or
            nest.
          </p>
        </div>
      </div>
      <div className={PANEL}>
        <h4 className="text-sm font-semibold text-white mb-2 flex justify-between">
          <span>How this move was scored</span>
          <span className="text-xs font-normal text-white/55 whitespace-nowrap">
            {hover >= 0 && hover !== chosen ? "hovered step" : "chosen step"}
          </span>
        </h4>
        <div className="grid grid-cols-[1fr_72px_52px] items-center gap-x-3 gap-y-1 text-xs">
          <Row name="Step length" value={`${fmt(lens[kShow] * cell, 2)} m`} />
          <Row
            name="Turn"
            value={`${turn >= 0 ? "+" : "−"}${fmt(Math.abs(turn) * (180 / Math.PI), 1)}°`}
          />
          <span className="col-span-3 border-t border-white/10" />
          {rows}
          <span className="col-span-3 border-t border-white/10" />
          <Row name="Score" value={total.toFixed(2)} strong />
          <Row
            name="Probability"
            value={`${(probs[kShow] * 100).toFixed(1)}%`}
            strong
          />
        </div>
        <div className="mt-3 pt-2 border-t border-white/10 text-[11px] leading-snug text-white/65">
          <p>
            Each of the {K} random candidate steps is scored by adding the terms
            above; one is then drawn with probability proportional to
            exp(score).
          </p>
          <p className="mt-1.5">
            <span className="text-white/85">β</span>: the most a term can add to
            a step&rsquo;s score. <span className="text-white/85">Weight</span>:
            a per-state multiplier on habitat.
          </p>
          <p className="mt-1.5">
            Staying on course isn&rsquo;t a term: candidates are drawn near the
            previous heading.
          </p>
          <ul className="mt-1.5 space-y-1">
            {SHOWN_TERMS.map((n) => (
              <li key={n} className="h-[2.75em] overflow-hidden">
                <span className="text-white/85">{termTitle(n)}: </span>
                {TERM_FORMULA[n]}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}

function Row({
  name,
  value,
  children,
  strong = false,
}: {
  name: string;
  value: string;
  children?: ReactNode;
  strong?: boolean;
}) {
  return (
    <>
      <span
        className={`whitespace-nowrap ${strong ? "text-white font-semibold" : "text-white/65"}`}
      >
        {name}
      </span>
      <span>{children}</span>
      <span
        className={`text-right tabular-nums ${strong ? "text-white font-semibold" : "text-white/85"}`}
      >
        {value}
      </span>
    </>
  );
}

// ---------------------------------------------------------------------------
// The viewer
// ---------------------------------------------------------------------------

const subscribeReduced = (cb: () => void) => {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const reducedSnapshot = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function StepSelectionViewer() {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const posRef = useRef(0);
  const stepRef = useRef(0);

  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [failed, setFailed] = useState(false);
  const [visible, setVisible] = useState(false);
  const [manual, setManual] = useState<boolean | null>(null);
  const [pos, setPos] = useState(0); // index into the list of chosen moves

  const reduced = useSyncExternalStore(
    subscribeReduced,
    reducedSnapshot,
    () => false,
  );
  const playing = manual ?? !reduced;

  const moveTo = useCallback((k: number) => {
    posRef.current = k;
    setPos(Math.floor(k));
  }, []);

  const M = loaded?.active.length ?? 0;
  const ai = loaded ? Math.min(pos, M - 1) : 0; // which chosen move is shown
  const i = loaded ? loaded.active[ai] : 0; // its step in the recording

  // load the recording the first time the widget comes into view
  useEffect(() => {
    if (!visible || loaded || failed) return;
    let cancelled = false;
    fetch("/data/step_selection.json")
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json() as Promise<Data>;
      })
      .then((d) => {
        if (!cancelled) setLoaded(prepare(d));
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [visible, loaded, failed]);

  // run only while on screen
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), {
      threshold: 0.2,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // keep the map canvas crisp and sized to its box
  const redraw = useCallback(() => {
    const c = canvasRef.current;
    if (c && loaded) drawMap(c, loaded, stepRef.current);
  }, [loaded]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !loaded) return;
    const resize = () => {
      const box = canvas.parentElement;
      if (!box) return;
      const dpr = window.devicePixelRatio || 1;
      const px = Math.max(240, Math.round(box.clientWidth));
      if (canvas.width !== Math.round(px * dpr)) {
        canvas.width = Math.round(px * dpr);
        canvas.height = Math.round(px * dpr);
      }
      redraw();
    };
    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);
    return () => ro.disconnect();
  }, [loaded, redraw]);

  useEffect(() => {
    stepRef.current = i;
    redraw();
  }, [i, redraw]);

  // playback: one chosen move after another at a fixed pace, looping at the end
  useEffect(() => {
    if (!playing || !visible || !loaded) return;
    const M = loaded.active.length;
    let raf = 0;
    let last = 0;
    let holdUntil = 0;
    const frame = (ts: number) => {
      const dt = last ? Math.min(0.1, (ts - last) / 1000) : 0;
      last = ts;
      if (holdUntil) {
        if (ts >= holdUntil) {
          holdUntil = 0;
          moveTo(0);
        }
      } else {
        posRef.current += STEPS_PER_SECOND * dt;
        if (posRef.current >= M - 1) {
          posRef.current = M - 1;
          holdUntil = ts + END_HOLD_MS;
        }
        setPos(Math.floor(posRef.current));
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [playing, visible, loaded, moveTo]);

  const nextTrip = () => {
    if (!loaded) return;
    const { active, data } = loaded;
    const here = active[Math.floor(posRef.current)];
    const nxt = data.departures.find((d) => d > here);
    const target = nxt === undefined ? 0 : active.findIndex((k) => k >= nxt);
    moveTo(Math.max(0, target));
  };

  // jump to any move (pauses playback so the chosen move stays put)
  const seek = (to: number) => {
    if (!loaded) return;
    setManual(false);
    moveTo(Math.max(0, Math.min(loaded.active.length - 1, Math.round(to))));
  };

  return (
    <div
      ref={rootRef}
      className="w-full bg-black/40 backdrop-blur-md border border-white/10 rounded-sm overflow-hidden shadow-2xl"
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 p-3 border-b border-white/10 bg-white/5 text-xs">
        <button
          onClick={() => setManual(!playing)}
          disabled={!loaded}
          className="px-3 py-1.5 rounded-sm border border-orange-500/40 text-orange-300 hover:bg-orange-500/10 transition-colors min-w-20 disabled:opacity-40"
        >
          {playing ? "Pause" : "Play"}
        </button>
        <button
          onClick={nextTrip}
          disabled={!loaded}
          className="px-3 py-1.5 rounded-sm border border-white/15 text-white/70 hover:text-white hover:bg-white/5 transition-colors disabled:opacity-40"
        >
          Next trip
        </button>
        <button
          onClick={() => seek(ai - 1)}
          disabled={!loaded}
          aria-label="Previous step"
          className="px-2.5 py-1.5 rounded-sm border border-white/15 text-white/70 hover:text-white hover:bg-white/5 transition-colors disabled:opacity-40"
        >
          ‹ Step
        </button>
        <button
          onClick={() => seek(ai + 1)}
          disabled={!loaded}
          aria-label="Next step"
          className="px-2.5 py-1.5 rounded-sm border border-white/15 text-white/70 hover:text-white hover:bg-white/5 transition-colors disabled:opacity-40"
        >
          Step ›
        </button>
        <input
          type="range"
          min={0}
          max={Math.max(0, M - 1)}
          step={1}
          value={ai}
          disabled={!loaded}
          onChange={(e) => seek(Number(e.target.value))}
          aria-label="Position in the recorded run"
          className="flex-1 min-w-40 accent-orange-400 cursor-pointer disabled:opacity-40"
        />
      </div>

      {!loaded ? (
        <div className="p-10 text-center text-sm text-white/60">
          {failed
            ? "The recording could not be loaded."
            : "Loading the recorded run…"}
        </div>
      ) : (
        <div className="p-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {/* map */}
          <div className="rounded-sm border border-white/10 bg-white/5 p-3">
            <h4 className="text-sm font-semibold text-white mb-2">
              Animal track
            </h4>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-white/70 mb-2">
              <span>
                Move{" "}
                <b className="text-white font-semibold tabular-nums">
                  {fmt(ai + 1)}
                </b>{" "}
                / {fmt(M)}
              </span>
            </div>
            <div className="relative w-full aspect-square lg:w-[min(100%,max(260px,calc(100dvh-340px)))] lg:mx-auto border border-white/10 rounded-sm overflow-hidden bg-[#15232c]">
              <canvas
                ref={canvasRef}
                className="absolute inset-0 w-full h-full"
                role="img"
                aria-label="Map of the landscape with the animal's path"
              />
            </div>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-white/65">
              {[0, 1, 2, 3].map((s) => (
                <span key={s} className="inline-flex items-center gap-1.5">
                  <i
                    className="inline-block w-2.5 h-2.5 rounded-full"
                    style={{ background: PAL.states[s] }}
                  />
                  {STATE_LABEL[s]}
                </span>
              ))}
            </div>
            <p className="mt-1.5 text-[11px] text-white/50 leading-snug">
              Habitat runs pale to dark green; the white line is where foraging
              starts; the dashed ring is the maximum range.
            </p>
          </div>

          <Dial L={loaded} step={i} move={ai + 1} />
        </div>
      )}
    </div>
  );
}
