/**
 * Static explainer figures for the Research page:
 *  - PrinciplesFigure: the three geographic-profiling principles, crime vs ecology
 *  - ResearchPipeline: simulate tracks -> sample sightings -> GP model -> compare
 *  - StepChoiceFigure: 32 candidate moves -> scores -> probabilities -> one draw
 *  - StateChanceFigure: the random chances behind state changes and the range edge
 *  - HeadingOutFigure: turn memory, the outward push and the optional trip goal
 *
 * These are schematic illustrations (computed once at module load from fixed
 * seeds and drawn as plain SVG), not model output. Coordinates are rounded so
 * the server and the browser render identical markup.
 */

import {
  FIELDS,
  FieldHeat,
  Nest,
  mulberry32,
} from "@/components/simulations/ModelFigures";

type XY = readonly [number, number];

const INDIGO = "#818cf8";
const ORANGE = "#fb923c";
const RED = "#f87171";
const YELLOW = "#fde047";
const PINK = "#f472b6";

const FRAME =
  "w-full h-auto block rounded-sm border border-white/10 bg-[#050214]";

const SQUARE =
  "block rounded-sm border border-white/10 bg-[#050214] w-auto h-auto max-h-[34dvh] lg:max-h-[21dvh] mx-auto aspect-square";

const r1 = (n: number) => Math.round(n * 10) / 10;
const r2 = (n: number) => Math.round(n * 100) / 100;

const pathOf = (pts: readonly XY[]) =>
  pts.map(([x, y], i) => `${i ? "L" : "M"}${r1(x)} ${r1(y)}`).join("");

function Fig({
  title,
  tone = "text-indigo-300",
  children,
  caption,
}: {
  title: string;
  tone?: string;
  children: React.ReactNode;
  caption?: React.ReactNode;
}) {
  return (
    <figure className="m-0 flex flex-col gap-2">
      <figcaption className={`text-xs tracking-wide ${tone}`}>
        {title}
      </figcaption>
      {children}
      {caption && (
        <div className="text-[12px] leading-relaxed text-white/75 font-light">
          {caption}
        </div>
      )}
    </figure>
  );
}

// ---------------------------------------------------------------------------
// Rossmo-style surface (used by the pipeline figure)
// ---------------------------------------------------------------------------

const B = 8;
const F = 1.3;
const G = 2.5;
const rossmo = (d: number) => {
  const dd = Math.max(d, 1);
  return dd > B ? (B / dd) ** F : (B / (2 * B - dd)) ** G;
};

const HEAT_LEVELS = 10;
const CELL = 2;

function surface(points: readonly XY[]) {
  const n = 100 / CELL;
  const score = new Float32Array(n * n);
  let max = 0;
  let peak: XY = [50, 50];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const x = c * CELL + CELL / 2;
      const y = r * CELL + CELL / 2;
      let s = 0;
      for (const [px, py] of points) s += rossmo(Math.hypot(x - px, y - py));
      score[r * n + c] = s;
      if (s > max) {
        max = s;
        peak = [x, y];
      }
    }
  }
  const paths: string[] = Array.from({ length: HEAT_LEVELS + 1 }, () => "");
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const v = score[r * n + c] / max;
      if (v < 0.1) continue;
      const level = Math.max(
        1,
        Math.min(HEAT_LEVELS, Math.ceil(v * HEAT_LEVELS)),
      );
      paths[level] += `M${c * CELL} ${r * CELL}h${CELL}v${CELL}h-${CELL}z`;
    }
  }
  return { paths, peak };
}

function SurfaceHeat({
  paths,
  opacity = 1,
}: {
  paths: string[];
  opacity?: number;
}) {
  return (
    <g shapeRendering="crispEdges" opacity={opacity}>
      {paths.map((d, level) => {
        if (!d) return null;
        const v = level / HEAT_LEVELS;
        const fill = `rgb(${Math.round(129 + 126 * v)}, ${Math.round(140 - 25 * v)}, ${Math.round(248 - 226 * v)})`;
        return (
          <path key={level} d={d} fill={fill} fillOpacity={0.15 + v * 0.75} />
        );
      })}
    </g>
  );
}

// ---------------------------------------------------------------------------
// Section 3: the principles, crime vs ecology
// ---------------------------------------------------------------------------

function Chip({ kind }: { kind: "crime" | "ecology" }) {
  return (
    <span
      className={`mr-1.5 inline-block rounded-sm px-1.5 py-px text-[10px] tracking-wide ${
        kind === "crime"
          ? "bg-white/10 text-white/70"
          : "bg-orange-400/15 text-orange-300"
      }`}
    >
      {kind === "crime" ? "Crime" : "Ecology"}
    </span>
  );
}

const DECAY_DOTS: XY[] = (() => {
  const rand = mulberry32(8);
  const out: XY[] = [];
  while (out.length < 44) {
    const a = rand() * Math.PI * 2;
    const d = 24 + -Math.log(1 - rand() * 0.97) * 15;
    const x = 60 + Math.cos(a) * d;
    const y = 45 + Math.sin(a) * d * 0.8;
    if (x > 4 && x < 116 && y > 4 && y < 74) out.push([r1(x), r1(y)]);
  }
  return out;
})();

const BUFFER_DOTS: XY[] = (() => {
  const rand = mulberry32(3);
  const out: XY[] = [];
  while (out.length < 16) {
    const a = rand() * Math.PI * 2;
    const d = 26 + rand() * 16;
    out.push([r1(60 + Math.cos(a) * d), r1(45 + Math.sin(a) * d * 0.8)]);
  }
  return out;
})();

function Anchor({ x, y }: { x: number; y: number }) {
  return (
    <path
      d={`M${x} ${y - 5}L${x + 4.6} ${y + 3.6}L${x - 4.6} ${y + 3.6}Z`}
      fill="#fff"
      stroke="#050214"
      strokeWidth={0.8}
      strokeLinejoin="round"
    />
  );
}

export function PrinciplesFigure() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6 bg-black/25 backdrop-blur-md border border-white/10 rounded-sm p-4 md:p-5 shadow-2xl">
      <Fig
        title="Least effort"
        caption={
          <div className="space-y-1.5">
            <p>
              <Chip kind="crime" />
              Offenders act at the minimum distance needed to reach a target.
            </p>
            <p>
              <Chip kind="ecology" />
              Animals forage as close as they can while still reaching suitable
              habitat.
            </p>
          </div>
        }
      >
        <svg
          viewBox="0 0 120 80"
          className={FRAME}
          role="img"
          aria-label="From an anchor point, a near target is chosen over a far one."
        >
          <defs>
            <marker
              id="pf-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto"
            >
              <path d="M0 0L10 5L0 10Z" fill={ORANGE} />
            </marker>
          </defs>
          <line
            x1={24}
            y1={42}
            x2={100}
            y2={60}
            stroke="rgba(255,255,255,0.35)"
            strokeWidth={1.2}
            strokeDasharray="3 3"
          />
          <line
            x1={24}
            y1={42}
            x2={59}
            y2={26}
            stroke={ORANGE}
            strokeWidth={1.8}
            markerEnd="url(#pf-arrow)"
          />
          <circle cx={64} cy={24} r={4} fill="#fff" />
          <circle cx={104} cy={61} r={4} fill="rgba(255,255,255,0.45)" />
          <text x={64} y={14} fontSize={5.6} fill="#fff" textAnchor="middle">
            near
          </text>
          <text
            x={104}
            y={74}
            fontSize={5.6}
            fill="rgba(255,255,255,0.6)"
            textAnchor="middle"
          >
            far
          </text>
          <Anchor x={20} y={44} />
          <text x={20} y={62} fontSize={5.6} fill="#fff" textAnchor="middle">
            anchor
          </text>
        </svg>
      </Fig>

      <Fig
        title="Buffer zone"
        caption={
          <div className="space-y-1.5">
            <p>
              <Chip kind="crime" />
              Few offences right next to home, to avoid “fouling the nest”.
            </p>
            <p>
              <Chip kind="ecology" />
              Animals rarely forage right beside the nest, to avoid alerting
              predators, especially with young.
            </p>
          </div>
        }
      >
        <svg
          viewBox="0 0 120 80"
          className={FRAME}
          role="img"
          aria-label="Incidents surround the anchor point but none fall inside a ring around it."
        >
          <ellipse
            cx={60}
            cy={45}
            rx={24}
            ry={19.2}
            fill="rgba(129,140,248,0.12)"
            stroke={INDIGO}
            strokeWidth={1.2}
            strokeDasharray="4 3"
          />
          {BUFFER_DOTS.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={2.4} fill="#fff" />
          ))}
          <Anchor x={60} y={45} />
          <text x={60} y={12} fontSize={5.6} fill={INDIGO} textAnchor="middle">
            buffer zone
          </text>
          <line
            x1={60}
            y1={15}
            x2={60}
            y2={26}
            stroke={INDIGO}
            strokeWidth={0.8}
          />
        </svg>
      </Fig>

      <Fig
        title="Distance decay"
        caption={
          <div className="space-y-1.5">
            <p>
              <Chip kind="crime" />
              Fewer offences the further from the anchor point.
            </p>
            <p>
              <Chip kind="ecology" />
              Animals forage less the further they are from the nest, since a
              far patch has to be richer to justify the trip (marginal value
              theorem).
            </p>
          </div>
        }
      >
        <svg
          viewBox="0 0 120 80"
          className={FRAME}
          role="img"
          aria-label="Incidents are densest near the anchor point and thin out with distance."
        >
          {DECAY_DOTS.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={2.2} fill="#fff" opacity={0.9} />
          ))}
          <Anchor x={60} y={45} />
          <line
            x1={66}
            y1={75}
            x2={112}
            y2={75}
            stroke={ORANGE}
            strokeWidth={1.2}
            markerEnd="url(#pf-arrow)"
          />
          <text x={66} y={70} fontSize={5.6} fill={ORANGE}>
            fewer further out
          </text>
        </svg>
      </Fig>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Section 4: the research pipeline
// ---------------------------------------------------------------------------

const NEST: XY = [50, 50];
const PATCH: XY = [76, 70];

/** One habitat peak, off to the south-east of the nest. */
const PIPE_FIELD = (u: number, v: number) =>
  Math.exp(
    -((u - PATCH[0] / 100) ** 2 + (v - PATCH[1] / 100) ** 2) /
      (2 * 0.11 * 0.11),
  );

const { TRIPS, SIGHTINGS } = (() => {
  const rand = mulberry32(21);
  const trips: XY[][] = [];
  const all: XY[] = [];
  for (let t = 0; t < 9; t++) {
    const goal: XY = [
      PATCH[0] + (rand() + rand() + rand() - 1.5) * 9,
      PATCH[1] + (rand() + rand() + rand() - 1.5) * 9,
    ];
    const pts: XY[] = [];
    const leg = (from: XY, to: XY) => {
      const dx = to[0] - from[0];
      const dy = to[1] - from[1];
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      let o = 0;
      const n = 14;
      for (let i = 0; i <= n; i++) {
        const s = i / n;
        o += (rand() - 0.5) * 3.2;
        const w = Math.sin(Math.PI * s);
        pts.push([
          r1(from[0] + dx * s + nx * o * w),
          r1(from[1] + dy * s + ny * o * w),
        ]);
      }
    };
    leg(NEST, goal);
    let x = goal[0];
    let y = goal[1];
    for (let i = 0; i < 8; i++) {
      x += (rand() - 0.5) * 4;
      y += (rand() - 0.5) * 4;
      pts.push([r1(x), r1(y)]);
    }
    leg([x, y], NEST);
    trips.push(pts);
    all.push(...pts);
  }
  // sparse sightings drawn from the tracks
  const sightings: XY[] = [];
  const picked = new Set<number>();
  while (sightings.length < 26) {
    const i = Math.floor(rand() * all.length);
    if (picked.has(i)) continue;
    picked.add(i);
    sightings.push(all[i]);
  }
  return { TRIPS: trips, SIGHTINGS: sightings };
})();

const GP = surface(SIGHTINGS);

function Sightings({ r = 1.9 }: { r?: number }) {
  return (
    <>
      {SIGHTINGS.map(([x, y], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={r}
          fill="#fff"
          stroke="rgba(5,2,20,0.7)"
          strokeWidth={0.6}
        />
      ))}
    </>
  );
}

const PIPE_FRAME = SQUARE;

export function ResearchPipeline() {
  return (
    <div>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 md:gap-4 bg-black/25 backdrop-blur-md border border-white/10 rounded-sm p-4 md:p-5 shadow-2xl">
        <Fig title="1. Landscape" caption="A habitat map with a known nest.">
          <svg
            viewBox="0 0 100 100"
            className={PIPE_FRAME}
            role="img"
            aria-label="A habitat landscape with one off-centre peak and the nest at the centre."
          >
            <FieldHeat field={PIPE_FIELD} />
            <Nest />
          </svg>
        </Fig>

        <Fig
          title="2. Simulated tracks"
          caption="Agents forage from the nest under the movement rules."
        >
          <svg
            viewBox="0 0 100 100"
            className={PIPE_FRAME}
            role="img"
            aria-label="Many looping foraging trips from the nest, drawn towards the habitat peak."
          >
            <g opacity={0.35}>
              <FieldHeat field={PIPE_FIELD} />
            </g>
            {TRIPS.map((t, i) => (
              <path
                key={i}
                d={pathOf(t)}
                fill="none"
                stroke="rgba(255,255,255,0.7)"
                strokeWidth={0.7}
                strokeLinejoin="round"
              />
            ))}
            <Nest />
          </svg>
        </Fig>

        <Fig
          title="3. Sampled sightings"
          caption="Sparse observations, like a field survey. The nest is hidden."
        >
          <svg
            viewBox="0 0 100 100"
            className={PIPE_FRAME}
            role="img"
            aria-label="A sparse set of sighting points, clustered towards the habitat peak."
          >
            <g opacity={0.25}>
              <FieldHeat field={PIPE_FIELD} />
            </g>
            <Sightings />
          </svg>
        </Fig>

        <Fig
          title="4. GP model"
          caption="A probability surface from the sightings alone."
        >
          <svg
            viewBox="0 0 100 100"
            className={PIPE_FRAME}
            role="img"
            aria-label="A geographic profiling probability surface with a hotzone near the sightings."
          >
            <SurfaceHeat paths={GP.paths} />
            <Sightings r={1.4} />
          </svg>
        </Fig>

        <Fig
          title="5. Compare"
          tone="text-orange-300"
          caption="How far is the estimate from the true nest? When does it fail?"
        >
          <svg
            viewBox="0 0 100 100"
            className={PIPE_FRAME}
            role="img"
            aria-label="The estimated anchor point offset from the true nest, joined by a dashed line."
          >
            <SurfaceHeat paths={GP.paths} opacity={0.45} />
            <line
              x1={NEST[0]}
              y1={NEST[1]}
              x2={GP.peak[0]}
              y2={GP.peak[1]}
              stroke="#fff"
              strokeWidth={1}
              strokeDasharray="2.5 2"
            />
            <g color={RED}>
              <circle
                cx={GP.peak[0]}
                cy={GP.peak[1]}
                r={6}
                fill="none"
                stroke="currentColor"
                strokeWidth={1.4}
                strokeDasharray="2.5 2"
              />
              <circle
                cx={GP.peak[0]}
                cy={GP.peak[1]}
                r={1.8}
                fill="currentColor"
              />
            </g>
            <Nest />
          </svg>
        </Fig>
      </div>
      <p className="mt-3 rounded-sm border border-white/10 bg-black/40 px-3 py-2 text-xs text-white/85 flex flex-wrap items-center gap-x-4 gap-y-1">
        <span>
          Schematic: synthetic tracks to illustrate the workflow, not model
          output.
        </span>
        <span>▲ true nest</span>
        <span style={{ color: RED }}>◎ estimated anchor</span>
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Section 8: choosing a step (32 candidates, summed score, softmax draw)
// ---------------------------------------------------------------------------

const deg = (d: number) => (d * Math.PI) / 180;

/** Roughly standard-normal draw from four uniforms. */
const gaussian = (rand: () => number) =>
  (rand() + rand() + rand() + rand() - 2) * 1.732;

const K = 32;

const CAND = (() => {
  const rand = mulberry32(12);
  const origin: XY = [50, 88];
  const heading = deg(-80); // current heading
  const away = deg(-55); // direction directly away from the nest
  const list = Array.from({ length: K }, () => {
    const len = 26 + 40 * ((rand() + rand()) / 2);
    const h = heading + gaussian(rand) * 0.5;
    return { len, h };
  });
  const ends = list.map(
    ({ len, h }) =>
      [
        r1(origin[0] + Math.cos(h) * len),
        r1(origin[1] + Math.sin(h) * len),
      ] as XY,
  );
  const outward = list.map(({ h }) => 3 * Math.cos(h - away));
  const habitat = ends.map(
    ([x, y]) =>
      2.2 * Math.exp(-((x - 76) ** 2 + (y - 30) ** 2) / (2 * 16 * 16)),
  );
  const score = outward.map((o, k) => r2(o + habitat[k]));
  const top = Math.max(...score);
  const e = score.map((s) => Math.exp(s - top));
  const z = e.reduce((a, b) => a + b, 0);
  const prob = e.map((x) => r2(x / z));
  let t = rand();
  let chosen = K - 1;
  for (let k = 0; k < K; k++) {
    t -= e[k] / z;
    if (t <= 0) {
      chosen = k;
      break;
    }
  }
  return { origin, ends, score, prob, chosen };
})();

function ramp2(a: number[], b: number[], n: number): string {
  const c = a.map((x, i) => Math.round(x + (b[i] - x) * n));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}

/** score: indigo to orange */
const scoreColour = (n: number) => ramp2([99, 102, 241], [251, 146, 60], n);

/** probability: dim green to lime (a different ramp, so it does not read as the score) */
const probColour = (n: number) => ramp2([42, 92, 84], [163, 230, 53], n);

function CandidateArrows({
  mode,
}: {
  mode: "draw" | "score" | "prob" | "pick";
}) {
  const { origin, ends, score, prob, chosen } = CAND;
  const lo = Math.min(...score);
  const hi = Math.max(...score);
  const pMax = Math.max(...prob);
  const order = ends.map((_, k) => k);
  // draw the chosen move last so it sits on top
  if (mode === "pick")
    order.sort((a, b) => Number(a === chosen) - Number(b === chosen));
  return (
    <>
      {order.map((k) => {
        const [x, y] = ends[k];
        let colour = "rgba(165,180,252,0.7)";
        let w = 0.9;
        let r = 1.6;
        if (mode === "score") {
          colour = scoreColour((score[k] - lo) / (hi - lo || 1));
          w = 1.5;
        } else if (mode === "prob") {
          colour = probColour(prob[k] / pMax);
          w = 1.5;
        } else if (mode === "pick") {
          const on = k === chosen;
          colour = on ? YELLOW : "rgba(165,180,252,0.22)";
          w = on ? 2.6 : 0.8;
          r = on ? 3.2 : 1.4;
        }
        return (
          <g key={k}>
            <line
              x1={origin[0]}
              y1={origin[1]}
              x2={x}
              y2={y}
              stroke={colour}
              strokeWidth={w}
              strokeLinecap="round"
            />
            <circle cx={x} cy={y} r={r} fill={colour} />
          </g>
        );
      })}
      <circle cx={origin[0]} cy={origin[1]} r={3} fill="#fff" />
    </>
  );
}

export function StepChoiceFigure() {
  const panels: {
    title: string;
    tone: string;
    mode: "draw" | "score" | "prob" | "pick";
    caption: string;
    alt: string;
  }[] = [
    {
      title: "1. Draw 32 candidates",
      tone: "text-indigo-300",
      mode: "draw",
      caption:
        "Random moves from the movement kernel: a step length and a turn close to the current curve.",
      alt: "Thirty-two candidate moves fanning out from the animal, mostly ahead of it.",
    },
    {
      title: "2. Score each",
      tone: "text-orange-300",
      mode: "score",
      caption:
        "Each candidate’s score is the sum of the terms above. Colour shows the score.",
      alt: "The same candidates coloured from low to high score.",
    },
    {
      title: "3. Probabilities",
      tone: "text-green-300",
      mode: "prob",
      caption:
        "Softmax: exp(score), normalised. Brighter green means more likely.",
      alt: "The same candidates drawn thicker where they are more likely to be chosen.",
    },
    {
      title: "4. Draw one",
      tone: "text-yellow-300",
      mode: "pick",
      caption:
        "One is drawn at random (yellow), not always the highest scoring.",
      alt: "One candidate highlighted as the chosen move.",
    },
  ];
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5">
      {panels.map((p) => (
        <Fig key={p.title} title={p.title} tone={p.tone} caption={p.caption}>
          <svg
            viewBox="0 0 100 100"
            className={SQUARE}
            role="img"
            aria-label={p.alt}
          >
            <CandidateArrows mode={p.mode} />
          </svg>
        </Fig>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Section 9: random state changes and the edge of the range
// ---------------------------------------------------------------------------

const CX0 = 40;
const CX1 = 288;
const CY0 = 24;
const CY1 = 146;

function Chart({
  alt,
  xLabel,
  yLabel,
  children,
}: {
  alt: string;
  xLabel: string;
  yLabel: string;
  children: React.ReactNode;
}) {
  return (
    <svg viewBox="0 0 300 190" className={FRAME} role="img" aria-label={alt}>
      <path
        d={`M${CX0} ${CY0 - 10}V${CY1}H${CX1 + 4}`}
        fill="none"
        stroke="rgba(255,255,255,0.35)"
      />
      {children}
      <text
        x={(CX0 + CX1) / 2}
        y={CY1 + 17}
        fontSize={11}
        fill="rgba(255,255,255,0.7)"
        textAnchor="middle"
      >
        {xLabel}
      </text>
      <text
        transform={`translate(12 ${(CY0 + CY1) / 2}) rotate(-90)`}
        fontSize={11}
        fill="rgba(255,255,255,0.7)"
        textAnchor="middle"
      >
        {yLabel}
      </text>
    </svg>
  );
}

const cx = (t: number) => CX0 + t * (CX1 - CX0);
const cy = (v: number) => CY1 - v * (CY1 - CY0);

function curve(fn: (t: number) => number, from = 0, to = 1): string {
  return Array.from({ length: 61 }, (_, i) => {
    const t = from + ((to - from) * i) / 60;
    return `${i ? "L" : "M"}${r1(cx(t))} ${r1(cy(fn(t)))}`;
  }).join("");
}

function Legend({
  items,
}: {
  items: { colour: string; label: string; x: number }[];
}) {
  return (
    <g fontSize={10} fill="rgba(255,255,255,0.75)">
      {items.map((it) => (
        <g key={it.label}>
          <line
            x1={it.x}
            x2={it.x + 14}
            y1={181}
            y2={181}
            stroke={it.colour}
            strokeWidth={2.5}
          />
          <text x={it.x + 19} y={184}>
            {it.label}
          </text>
        </g>
      ))}
    </g>
  );
}

const ENTRY = 0.62;
const EXIT = 0.36;
const logistic = (x: number) => 1 / (1 + Math.exp(-x));

export function StateChanceFigure() {
  const edgeStart = 0.8;
  const dMax = 1.25;
  const dx = (d: number) => cx(d / dMax);
  const dCurve = (fn: (d: number) => number) =>
    Array.from({ length: 61 }, (_, i) => {
      const d = (dMax * i) / 60;
      return `${i ? "L" : "M"}${r1(dx(d))} ${r1(cy(fn(d)))}`;
    }).join("");
  const push = (d: number) =>
    d <= edgeStart ? 1 : d >= 1 ? 0 : 1 - (d - edgeStart) / (1 - edgeStart);
  const giveUp = (d: number) =>
    d <= edgeStart ? 0 : d >= 1 ? 1 : (d - edgeStart) / (1 - edgeStart);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-5">
      <Fig
        title="Starting and stopping foraging"
        tone="text-orange-300"
        caption="Starting is likelier as habitat improves. Resuming the search is likelier as it falls, at a lower score, so the animal doesn’t flicker between states."
      >
        <Chart
          alt="Chance of starting to forage rises with habitat score around an entry score; chance of resuming the search rises as score falls below a lower exit score."
          xLabel="Habitat score where the animal is"
          yLabel="Chance on a step"
        >
          {[
            { x: ENTRY, label: "entry" },
            { x: EXIT, label: "exit" },
          ].map((m) => (
            <g key={m.label}>
              <line
                x1={cx(m.x)}
                x2={cx(m.x)}
                y1={CY0 - 10}
                y2={CY1}
                stroke="rgba(255,255,255,0.3)"
                strokeDasharray="4 3"
              />
              <text
                x={cx(m.x)}
                y={CY0 - 13}
                fontSize={10}
                fill="rgba(255,255,255,0.65)"
                textAnchor="middle"
              >
                {m.label}
              </text>
            </g>
          ))}
          <path
            d={curve((s) => logistic((s - ENTRY) / 0.07))}
            fill="none"
            stroke={ORANGE}
            strokeWidth={2.5}
          />
          <path
            d={curve((s) => logistic((EXIT - s) / 0.07))}
            fill="none"
            stroke={INDIGO}
            strokeWidth={2.5}
          />
          <Legend
            items={[
              { colour: ORANGE, label: "start foraging", x: 44 },
              { colour: INDIGO, label: "resume search", x: 160 },
            ]}
          />
        </Chart>
      </Fig>

      <Fig
        title="Heading home while foraging"
        tone="text-pink-300"
        caption="A small constant chance each step, lower in richer habitat. Stays are random in length, and better patches hold the animal longer."
      >
        <Chart
          alt="Chance of heading home on a step falls as the habitat score rises."
          xLabel="Habitat score where the animal is"
          yLabel="Chance of heading home"
        >
          <path
            d={curve((s) => Math.exp(-2.4 * s))}
            fill="none"
            stroke={PINK}
            strokeWidth={2.5}
          />
          <line
            x1={cx(ENTRY)}
            x2={cx(ENTRY)}
            y1={CY0 - 10}
            y2={CY1}
            stroke="rgba(255,255,255,0.3)"
            strokeDasharray="4 3"
          />
          <text
            x={cx(ENTRY)}
            y={CY0 - 13}
            fontSize={10}
            fill="rgba(255,255,255,0.65)"
            textAnchor="middle"
          >
            entry
          </text>
          <text
            x={CX1}
            y={cy(0.82)}
            fontSize={10}
            fill="rgba(255,255,255,0.75)"
            textAnchor="end"
          >
            richer habitat
          </text>
          <text
            x={CX1}
            y={cy(0.82) + 12}
            fontSize={10}
            fill="rgba(255,255,255,0.75)"
            textAnchor="end"
          >
            holds it longer
          </text>
        </Chart>
      </Fig>

      <Fig
        title="The edge of the range"
        tone="text-indigo-300"
        caption="The limit isn’t a wall. Near the edge the outward push fades and the chance of giving up rises, so the animal turns back. A penalty beyond the radius is the backstop."
      >
        <Chart
          alt="Towards the edge of the range the outward push fades to nothing while the chance of heading home rises; beyond the radius a range penalty applies."
          xLabel="Distance from the nest (share of range radius)"
          yLabel="Relative strength"
        >
          <rect
            x={dx(1)}
            y={CY0 - 10}
            width={CX1 - dx(1)}
            height={CY1 - CY0 + 10}
            fill={RED}
            fillOpacity={0.12}
          />
          <text
            x={(dx(1) + CX1) / 2}
            y={cy(0.5)}
            fontSize={10}
            fill={RED}
            textAnchor="middle"
          >
            range
          </text>
          <text
            x={(dx(1) + CX1) / 2}
            y={cy(0.5) + 12}
            fontSize={10}
            fill={RED}
            textAnchor="middle"
          >
            penalty
          </text>
          <line
            x1={dx(1)}
            x2={dx(1)}
            y1={CY0 - 10}
            y2={CY1}
            stroke="rgba(255,255,255,0.3)"
            strokeDasharray="4 3"
          />

          <path
            d={dCurve(push)}
            fill="none"
            stroke={ORANGE}
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
          <path
            d={dCurve(giveUp)}
            fill="none"
            stroke={INDIGO}
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
          <Legend
            items={[
              { colour: ORANGE, label: "outward push", x: 44 },
              { colour: INDIGO, label: "chance of giving up", x: 140 },
            ]}
          />
        </Chart>
      </Fig>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Section 10: how an outbound animal heads out
// ---------------------------------------------------------------------------

function track(
  seed: number,
  steps: number,
  len: number,
  persistence: number,
  noise: number,
  start: XY,
  heading: number,
  nest?: XY,
  steer = 0,
): XY[] {
  const rand = mulberry32(seed);
  let [x, y] = start;
  let h = heading;
  let turn = 0;
  const pts: XY[] = [[r1(x), r1(y)]];
  for (let i = 0; i < steps; i++) {
    turn = persistence * turn + gaussian(rand) * noise;
    if (nest) {
      const away = Math.atan2(y - nest[1], x - nest[0]);
      turn += steer * Math.sin(away - h);
    }
    h += turn;
    x += Math.cos(h) * len;
    y += Math.sin(h) * len;
    pts.push([r1(x), r1(y)]);
  }
  return pts;
}

/** A track that also records the direction of each turn (positive = right). */
function turnTrack(
  seed: number,
  steps: number,
  len: number,
  persistence: number,
  noise: number,
  start: XY,
): { pts: XY[]; turns: number[] } {
  const rand = mulberry32(seed);
  let [x, y] = start;
  let h = 0;
  let turn = 0;
  const pts: XY[] = [[r1(x), r1(y)]];
  const turns: number[] = [];
  for (let i = 0; i < steps; i++) {
    turn = persistence * turn + gaussian(rand) * noise;
    h += turn;
    x += Math.cos(h) * len;
    y += Math.sin(h) * len;
    pts.push([r1(x), r1(y)]);
    turns.push(turn);
  }
  return { pts, turns };
}

/** Group a track into runs of consecutive right or left turns. */
function turnRuns(t: { pts: XY[]; turns: number[] }) {
  const runs: { d: string; right: boolean }[] = [];
  let cur: { d: string; right: boolean } | null = null;
  t.turns.forEach((turn, i) => {
    const right = turn > 0;
    const [x0, y0] = t.pts[i];
    const [x1, y1] = t.pts[i + 1];
    if (!cur || cur.right !== right) {
      cur = { d: `M${x0} ${y0}`, right };
      runs.push(cur);
    }
    cur.d += `L${x1} ${y1}`;
  });
  return runs;
}

const NO_MEMORY = turnTrack(9, 80, 2.4, 0, 0.5, [14, 55]);
const WITH_MEMORY = turnTrack(34, 80, 2.4, 0.93, 0.07, [14, 55]);

function TurnTrack({ track }: { track: { pts: XY[]; turns: number[] } }) {
  const start = track.pts[0];
  return (
    <>
      {turnRuns(track).map((run, i) => (
        <path
          key={i}
          d={run.d}
          fill="none"
          stroke={run.right ? ORANGE : INDIGO}
          strokeWidth={1.5}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      ))}
      <circle
        cx={start[0]}
        cy={start[1]}
        r={2.4}
        fill="#fff"
        stroke="#050214"
        strokeWidth={0.7}
      />
    </>
  );
}

const NEST_C: XY = [50, 50];
const OUTWARD_TRACKS: XY[][] = Array.from({ length: 8 }, (_, i) =>
  track(30 + i, 62, 0.72, 0.9, 0.07, NEST_C, deg(i * 45 + 14), NEST_C, 0.12),
);

const GOAL_RADIUS = 0.36;
const TRIP_GOALS: XY[] = (() => {
  const rand = mulberry32(17);
  const n = 70;
  const cells: { u: number; v: number; w: number }[] = [];
  let total = 0;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const u = (c + 0.5) / n;
      const v = (r + 0.5) / n;
      if (Math.hypot(u - 0.5, v - 0.5) > GOAL_RADIUS) continue;
      const w = Math.exp(4 * FIELDS.L4(u, v));
      total += w;
      cells.push({ u, v, w });
    }
  }
  const out: XY[] = [];
  for (let k = 0; k < 6; k++) {
    let t = rand() * total;
    for (const cell of cells) {
      t -= cell.w;
      if (t <= 0) {
        out.push([r1(cell.u * 100), r1(cell.v * 100)]);
        break;
      }
    }
  }
  return out;
})();

export function HeadingOutFigure() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
      <Fig
        title="No turn memory"
        tone="text-indigo-300"
        caption="Each turn is independent, so the animal flips between turning left (blue) and right (orange) and tangles up near its start."
      >
        <svg
          viewBox="0 0 100 100"
          className={SQUARE}
          role="img"
          aria-label="A short, tangled track that keeps switching between left and right turns."
        >
          <TurnTrack track={NO_MEMORY} />
        </svg>
      </Fig>

      <Fig
        title="Turn memory"
        tone="text-indigo-300"
        caption="Each turn is centred on the last, so it keeps curving the same way for long stretches and carries on further, in smooth, winding paths."
      >
        <svg
          viewBox="0 0 100 100"
          className={SQUARE}
          role="img"
          aria-label="A long, smooth, winding track made of long runs of left or right turns."
        >
          <TurnTrack track={WITH_MEMORY} />
        </svg>
      </Fig>

      <Fig
        title="A push away from the nest"
        tone="text-orange-300"
        caption="A preference for heading directly away from the nest stops an outbound animal wandering back across it."
      >
        <svg
          viewBox="0 0 100 100"
          className={SQUARE}
          role="img"
          aria-label="Outbound tracks fanning away from the nest in every direction inside a dashed range circle."
        >
          <circle
            cx={50}
            cy={50}
            r={46}
            fill="none"
            stroke="rgba(255,255,255,0.3)"
            strokeDasharray="3 3"
          />
          {OUTWARD_TRACKS.map((t, i) => (
            <path
              key={i}
              d={pathOf(t)}
              fill="none"
              stroke={ORANGE}
              strokeWidth={1.1}
              strokeLinejoin="round"
              strokeLinecap="round"
              opacity={0.9}
            />
          ))}
          <Nest />
        </svg>
      </Fig>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Section 11: the trip goal
// ---------------------------------------------------------------------------

const GOAL_POINT: XY = [80, 24];

/** A track pulled towards a goal: the bearing is re-aimed from the current position each step. */
const GOAL_TRACK: XY[] = (() => {
  const rand = mulberry32(41);
  let [x, y] = NEST_C;
  const first = Math.atan2(GOAL_POINT[1] - y, GOAL_POINT[0] - x) + 0.5;
  let h = first;
  let turn = 0;
  const pts: XY[] = [[x, y]];
  for (let i = 0; i < 90; i++) {
    turn = 0.9 * turn + gaussian(rand) * 0.05;
    const bearing = Math.atan2(GOAL_POINT[1] - y, GOAL_POINT[0] - x);
    turn += 0.07 * Math.sin(bearing - h);
    h += turn;
    x += Math.cos(h) * 0.95;
    y += Math.sin(h) * 0.95;
    pts.push([r1(x), r1(y)]);
    if (Math.hypot(GOAL_POINT[0] - x, GOAL_POINT[1] - y) < 3) break;
  }
  return pts;
})();

export function GoalFigure() {
  const bearings = [
    Math.floor(GOAL_TRACK.length * 0.2),
    Math.floor(GOAL_TRACK.length * 0.5),
    Math.floor(GOAL_TRACK.length * 0.8),
  ];
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
      <Fig
        title="Drawn once per trip"
        tone="text-yellow-300"
        caption="A weighted random draw from within the range, favouring good habitat. Each trip gets a fresh draw, so trips head for different peaks."
      >
        <svg
          viewBox="0 0 100 100"
          className={SQUARE}
          role="img"
          aria-label="Landscape with four peaks and six trip goals drawn inside the range circle, mostly near the peaks."
        >
          <FieldHeat field={FIELDS.L4} />
          <circle
            cx={50}
            cy={50}
            r={GOAL_RADIUS * 100}
            fill="none"
            stroke="rgba(255,255,255,0.6)"
            strokeDasharray="3 3"
          />
          {TRIP_GOALS.map(([x, y], i) => (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={2.6}
              fill={ORANGE}
              stroke="#fff"
              strokeWidth={0.9}
            />
          ))}
          <Nest />
        </svg>
      </Fig>

      <Fig
        title="A constant pull"
        tone="text-orange-300"
        caption="On every step the pull points at the goal from where the animal is now, so it corrects if the animal overshoots. By default it steers only the outbound leg; returning always heads for the nest."
      >
        <svg
          viewBox="0 0 100 100"
          className={SQUARE}
          role="img"
          aria-label="A track from the nest curving towards a goal, with dashed lines from points along it to the goal."
        >
          {bearings.map((i) => (
            <line
              key={i}
              x1={GOAL_TRACK[i][0]}
              y1={GOAL_TRACK[i][1]}
              x2={GOAL_POINT[0]}
              y2={GOAL_POINT[1]}
              stroke="rgba(255,255,255,0.35)"
              strokeDasharray="2.5 2"
            />
          ))}
          <path
            d={pathOf(GOAL_TRACK)}
            fill="none"
            stroke={ORANGE}
            strokeWidth={1.4}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <circle
            cx={GOAL_POINT[0]}
            cy={GOAL_POINT[1]}
            r={3.2}
            fill={YELLOW}
            stroke="#050214"
            strokeWidth={0.8}
          />
          <text
            x={GOAL_POINT[0]}
            y={GOAL_POINT[1] - 6}
            fontSize={6}
            fill={YELLOW}
            textAnchor="middle"
          >
            goal
          </text>
          <Nest />
        </svg>
      </Fig>

      <Fig
        title="Why a sampled point?"
        tone="text-indigo-300"
        caption="The habitat-weighted average of symmetric peaks is the nest itself, so it gives no pull at all. A sampled point lands near one peak or another."
      >
        <svg
          viewBox="0 0 100 100"
          className={SQUARE}
          role="img"
          aria-label="Landscape with four symmetric peaks: the weighted average sits on the nest, while sampled goals land near individual peaks."
        >
          <FieldHeat field={FIELDS.L4} />
          <circle
            cx={50}
            cy={50}
            r={9}
            fill="none"
            stroke={ORANGE}
            strokeWidth={1.6}
            strokeDasharray="3 2.5"
          />
          {TRIP_GOALS.slice(0, 4).map(([x, y], i) => (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={2.6}
              fill={ORANGE}
              stroke="#fff"
              strokeWidth={0.9}
            />
          ))}
          <Nest />
          <text x={50} y={27} fontSize={6.5} fill={ORANGE} textAnchor="middle">
            average = nest
          </text>
        </svg>
      </Fig>
    </div>
  );
}
