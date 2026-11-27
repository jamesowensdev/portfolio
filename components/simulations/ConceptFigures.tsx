/**
 * Static explainer figures for the Research page:
 *  - PrinciplesFigure: the three geographic-profiling principles, crime vs ecology
 *  - ResearchPipeline: simulate tracks -> sample sightings -> GP model -> compare
 *  - UtilityFigure: how the movement terms combine into a heading probability
 *  - ArsFigure / EnergyFigure: area-restricted search and the energy check
 *
 * These are schematic illustrations (computed once at module load from fixed
 * seeds and drawn as plain SVG), not model output. Coordinates are rounded so
 * the server and the browser render identical markup.
 */

import {
  FieldHeat,
  Nest,
  mulberry32,
} from "@/components/simulations/ModelFigures";

type XY = readonly [number, number];

const INDIGO = "#818cf8";
const ORANGE = "#fb923c";
const RED = "#f87171";
const GREEN = "#4ade80";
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
              Few foraging fixes beside the nest, to avoid alerting predators,
              especially with young.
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
              Fewer foraging fixes with distance, since a far patch has to be
              richer to justify the trip (marginal value theorem).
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
      <p className="mt-3 text-[11px] text-white/55 flex flex-wrap items-center gap-x-4 gap-y-1">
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
// Section 8: how the terms combine into a heading probability
// ---------------------------------------------------------------------------

const K = 16;
const deg = (d: number) => (d * Math.PI) / 180;
const ANGLES = Array.from({ length: K }, (_, k) => (k / K) * 2 * Math.PI);
const PHI = deg(-70); // current heading
const PSI = deg(-15); // bearing to the goal
const HAB = deg(-35); // best habitat ahead

const angDiff = (a: number, b: number) => {
  let d = a - b;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return d;
};

const PERSIST = ANGLES.map((a) => 2.2 * Math.cos(a - PHI));
const GOAL = ANGLES.map((a) => 1.4 * Math.cos(a - PSI));
const HABITAT = ANGLES.map((a) => {
  const d = angDiff(a, HAB);
  return 2.6 * (0.1 + 0.9 * Math.exp(-(d * d) / (2 * 0.45 * 0.45)));
});
const UTIL = ANGLES.map((_, k) => PERSIST[k] + GOAL[k] + HABITAT[k]);
const PROB = (() => {
  const m = Math.max(...UTIL);
  const e = UTIL.map((u) => Math.exp(u - m));
  const z = e.reduce((s, x) => s + x, 0);
  return e.map((x) => x / z);
})();
const DRAWN = (() => {
  let t = mulberry32(4)();
  for (let k = 0; k < K; k++) {
    t -= PROB[k];
    if (t <= 0) return k;
  }
  return K - 1;
})();

const polar = (a: number, r: number): XY => [
  r2(50 + Math.cos(a) * r),
  r2(50 + Math.sin(a) * r),
];

function Rose({
  values,
  colour,
  arrow,
}: {
  values: number[];
  colour: string;
  arrow?: number;
}) {
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const pts = ANGLES.map((a, k) =>
    polar(a, 10 + (28 * (values[k] - lo)) / (hi - lo || 1)),
  );
  return (
    <svg
      viewBox="0 0 100 100"
      className={SQUARE}
      role="img"
      aria-label="Polar plot of one movement term across the 16 candidate headings."
    >
      <circle
        cx={50}
        cy={50}
        r={38}
        fill="none"
        stroke="rgba(255,255,255,0.12)"
      />
      {ANGLES.map((a, k) => {
        const [x, y] = polar(a, 44);
        return (
          <line
            key={k}
            x1={50}
            y1={50}
            x2={x}
            y2={y}
            stroke="rgba(255,255,255,0.07)"
          />
        );
      })}
      <path
        d={`${pathOf(pts)}Z`}
        fill={colour}
        fillOpacity={0.25}
        stroke={colour}
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
      {arrow !== undefined && (
        <>
          <line
            x1={50}
            y1={50}
            x2={polar(arrow, 46)[0]}
            y2={polar(arrow, 46)[1]}
            stroke="#fff"
            strokeWidth={1}
            strokeDasharray="2.5 2"
          />
          <circle
            cx={polar(arrow, 46)[0]}
            cy={polar(arrow, 46)[1]}
            r={2.2}
            fill="#fff"
          />
        </>
      )}
      <circle cx={50} cy={50} r={2.2} fill="#fff" />
    </svg>
  );
}

export function UtilityFigure() {
  const pMax = Math.max(...PROB);
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5">
      <Fig
        title="Persistence"
        tone="text-indigo-300"
        caption="Keep the current heading φ. Stronger in transit than in a patch."
      >
        <Rose values={PERSIST} colour="#a5b4fc" arrow={PHI} />
      </Fig>
      <Fig
        title="+ Goal pull"
        tone="text-orange-300"
        caption="A constant pull towards the bearing ψ to the goal."
      >
        <Rose values={GOAL} colour={ORANGE} arrow={PSI} />
      </Fig>
      <Fig
        title="+ Habitat ahead"
        tone="text-green-300"
        caption="Prefer headings whose next cell is better habitat."
      >
        <Rose values={HABITAT} colour={GREEN} />
      </Fig>
      <Fig
        title="= Chance of each heading"
        tone="text-yellow-300"
        caption="Softmax of the total. One heading is drawn (yellow), not always the likeliest."
      >
        <svg
          viewBox="0 0 100 100"
          className={SQUARE}
          role="img"
          aria-label="Probability of each of the 16 candidate headings, with one drawn heading highlighted."
        >
          <circle
            cx={50}
            cy={50}
            r={13}
            fill="none"
            stroke="rgba(255,255,255,0.12)"
          />
          {ANGLES.map((a, k) => {
            const [x0, y0] = polar(a, 14);
            const [x1, y1] = polar(a, 14 + (32 * PROB[k]) / pMax);
            return (
              <line
                key={k}
                x1={x0}
                y1={y0}
                x2={x1}
                y2={y1}
                stroke={k === DRAWN ? YELLOW : INDIGO}
                strokeWidth={5}
                strokeLinecap="round"
              />
            );
          })}
          <circle cx={50} cy={50} r={2.2} fill="#fff" />
        </svg>
      </Fig>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Section 9: area-restricted search and the energy check
// ---------------------------------------------------------------------------

function wander(
  seed: number,
  steps: number,
  len: number,
  turn: number,
  heading: number,
): XY[] {
  const rand = mulberry32(seed);
  let x = 0;
  let y = 0;
  let h = heading;
  const pts: XY[] = [[0, 0]];
  for (let i = 0; i < steps; i++) {
    h += (rand() - 0.5) * 2 * turn;
    x += Math.cos(h) * len;
    y += Math.sin(h) * len;
    pts.push([r1(x), r1(y)]);
  }
  return pts;
}

const DIRECT = wander(2, 13, 5.2, 0.16, 0.25);
const TANGLED = wander(9, 44, 2, 1.3, -0.4);

export function ArsFigure() {
  const x0 = 46;
  const x1 = 284;
  const y0 = 18;
  const y1 = 142;
  const px = (s: number) => x0 + s * (x1 - x0);
  const py = (t: number) => y1 - t * (y1 - y0);
  const tau = (s: number) => 1 / (1 + Math.exp(12 * (s - 0.5)));
  let curve = "";
  for (let i = 0; i <= 60; i++) {
    const s = i / 60;
    curve += `${i ? "L" : "M"}${r1(px(s))} ${r1(py(tau(s)))}`;
  }
  return (
    <svg
      viewBox="0 0 300 190"
      className={FRAME}
      role="img"
      aria-label="Step-length factor falls from 1 to 0 as recent habitat quality rises past a threshold: long direct steps in poor ground, short tortuous steps in good habitat."
    >
      <path
        d={`M${x0} ${y0 - 8}V${y1}H${x1 + 6}`}
        fill="none"
        stroke="rgba(255,255,255,0.35)"
      />
      <line
        x1={px(0.5)}
        x2={px(0.5)}
        y1={y0 - 8}
        y2={y1}
        stroke={INDIGO}
        strokeDasharray="4 3"
      />
      <text x={px(0.5) + 5} y={y0 + 2} fontSize={11} fill={INDIGO}>
        θ₀
      </text>
      <path
        d={curve}
        fill="none"
        stroke={ORANGE}
        strokeWidth={2.5}
        strokeLinecap="round"
      />
      {/* poor ground: long, direct steps */}
      <path
        d={pathOf(DIRECT)}
        transform={`translate(${x0 + 8} 64)`}
        fill="none"
        stroke="#fff"
        strokeWidth={1.3}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <text x={x0 + 8} y={104} fontSize={10} fill="rgba(255,255,255,0.75)">
        poor ground:
      </text>
      <text x={x0 + 8} y={116} fontSize={10} fill="rgba(255,255,255,0.75)">
        long, direct steps
      </text>
      {/* good habitat: short, tortuous steps */}
      <path
        d={pathOf(TANGLED)}
        transform={`translate(${px(0.78)} 84)`}
        fill="none"
        stroke="#fff"
        strokeWidth={1.3}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <text
        x={x1}
        y={34}
        fontSize={10}
        fill="rgba(255,255,255,0.75)"
        textAnchor="end"
      >
        good habitat:
      </text>
      <text
        x={x1}
        y={46}
        fontSize={10}
        fill="rgba(255,255,255,0.75)"
        textAnchor="end"
      >
        short, tight steps
      </text>
      <text
        x={(x0 + x1) / 2}
        y={y1 + 18}
        fontSize={11}
        fill="rgba(255,255,255,0.7)"
        textAnchor="middle"
      >
        Recent habitat quality (s̄)
      </text>
      <text
        transform={`translate(12 ${(y0 + y1) / 2}) rotate(-90)`}
        fontSize={11}
        fill="rgba(255,255,255,0.7)"
        textAnchor="middle"
      >
        Step length factor (τ)
      </text>
    </svg>
  );
}

export function EnergyFigure() {
  const x0 = 40;
  const x1 = 288;
  const y0 = 18;
  const y1 = 142;
  const tc = 0.587;
  const px = (t: number) => x0 + t * (x1 - x0);
  const py = (e: number) => y1 - e * (y1 - y0);
  const energy = (t: number) => 0.95 - 0.75 * t;
  const need = (t: number) => {
    const d = t <= tc ? t / tc : (1 - t) / (1 - tc);
    return 0.08 + 0.43 * d;
  };
  const line = (fn: (t: number) => number) =>
    Array.from({ length: 61 }, (_, i) => {
      const t = i / 60;
      return `${i ? "L" : "M"}${r1(px(t))} ${r1(py(fn(t)))}`;
    }).join("");

  return (
    <svg
      viewBox="0 0 300 190"
      className={FRAME}
      role="img"
      aria-label="Energy remaining falls through a trip while the energy needed to get home rises then falls. When they meet the animal switches to Returning."
    >
      <rect
        x={px(tc)}
        y={y0 - 8}
        width={x1 - px(tc)}
        height={y1 - y0 + 8}
        fill={PINK}
        fillOpacity={0.12}
      />
      <text
        x={(px(tc) + x1) / 2}
        y={y0 + 6}
        fontSize={11}
        fill={PINK}
        textAnchor="middle"
      >
        Returning
      </text>
      <path
        d={`M${x0} ${y0 - 8}V${y1}H${x1 + 4}`}
        fill="none"
        stroke="rgba(255,255,255,0.35)"
      />
      <path
        d={line(need)}
        fill="none"
        stroke={INDIGO}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <path
        d={line(energy)}
        fill="none"
        stroke={ORANGE}
        strokeWidth={2.5}
        strokeLinecap="round"
      />
      <circle
        cx={px(tc)}
        cy={py(energy(tc))}
        r={6}
        fill="none"
        stroke="#fff"
        strokeWidth={1.4}
      />
      <text
        x={px(tc)}
        y={py(energy(tc)) + 36}
        fontSize={10}
        fill="#fff"
        textAnchor="middle"
      >
        switch to Returning
      </text>
      <text
        x={(x0 + x1) / 2}
        y={y1 + 18}
        fontSize={11}
        fill="rgba(255,255,255,0.7)"
        textAnchor="middle"
      >
        Time through the trip
      </text>
      <text
        transform={`translate(11 ${(y0 + y1) / 2}) rotate(-90)`}
        fontSize={11}
        fill="rgba(255,255,255,0.7)"
        textAnchor="middle"
      >
        Energy
      </text>
      <g fontSize={10}>
        <line
          x1={x0}
          x2={x0 + 14}
          y1={178}
          y2={178}
          stroke={ORANGE}
          strokeWidth={2.5}
        />
        <text x={x0 + 19} y={181} fill="rgba(255,255,255,0.75)">
          Energy left
        </text>
        <line
          x1={x0 + 88}
          x2={x0 + 102}
          y1={178}
          y2={178}
          stroke={INDIGO}
          strokeWidth={2.5}
        />
        <text x={x0 + 107} y={181} fill="rgba(255,255,255,0.75)">
          Needed to get home
        </text>
      </g>
    </svg>
  );
}
