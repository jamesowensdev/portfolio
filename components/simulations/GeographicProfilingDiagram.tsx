/**
 * Static, image-style explainer for geographic profiling (Rossmo's formula).
 * Three panels: what one sighting implies, the distance rule behind it, and
 * what happens when many sightings are combined. Everything is precomputed
 * once at module load and drawn as plain SVG, so there is nothing interactive.
 */

// Illustrative parameters (chosen to make the shape easy to read)
const B = 44; // buffer zone radius
const F = 1.3; // decay outside the buffer
const G = 2.5; // decay inside the buffer

const W = 300;
const H = 200;
const CELL = 4;
const LEVELS = 12;

const INDIGO = "#818cf8";
const ORANGE = "#fb923c";
const RED = "#f87171";

type XY = readonly [number, number];

/** Rossmo's distance function, scaled so it peaks at 1 when d = B. */
function relativeProbability(d: number): number {
  const dd = Math.max(d, 1);
  return dd > B ? (B / dd) ** F : (B / (2 * B - dd)) ** G;
}

/** Sum the distance function from every point over a grid and bucket it. */
function surface(points: readonly XY[], gamma = 1) {
  const cols = Math.ceil(W / CELL);
  const rows = Math.ceil(H / CELL);
  const score = new Float32Array(cols * rows);
  let max = 0;
  let peak: XY = [W / 2, H / 2];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * CELL + CELL / 2;
      const y = r * CELL + CELL / 2;
      let s = 0;
      for (const [px, py] of points) {
        s += relativeProbability(Math.hypot(x - px, y - py));
      }
      score[r * cols + c] = s;
      if (s > max) {
        max = s;
        peak = [x, y];
      }
    }
  }

  const paths: string[] = Array.from({ length: LEVELS + 1 }, () => "");
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const n = (score[r * cols + c] / max) ** gamma;
      if (n < 0.06) continue;
      const level = Math.max(1, Math.min(LEVELS, Math.ceil(n * LEVELS)));
      paths[level] += `M${c * CELL} ${r * CELL}h${CELL}v${CELL}h-${CELL}z`;
    }
  }

  return { paths, peak };
}

/** Same colour ramp as the old interactive map: indigo (low) to orange (high). */
function levelColour(level: number): { fill: string; opacity: number } {
  const n = level / LEVELS;
  const r = Math.round(129 + 126 * n);
  const g = Math.round(140 - 25 * n);
  const b = Math.round(248 - 226 * n);
  return { fill: `rgb(${r}, ${g}, ${b})`, opacity: 0.15 + n * 0.75 };
}

// --- panel 1: a single sighting -------------------------------------------
const ONE: readonly XY[] = [[W / 2, H / 2]];
const ONE_SURFACE = surface(ONE);

// --- panel 3: several sightings around an unknown anchor --------------------
const ANCHOR: XY = [W / 2, H / 2];
const MANY: readonly XY[] = (
  [
    [8, 54],
    [52, 64],
    [97, 52],
    [141, 62],
    [186, 56],
    [229, 66],
    [272, 52],
    [318, 60],
  ] as const
).map(([deg, d]) => {
  const a = (deg * Math.PI) / 180;
  // rounded so server and browser render identical markup
  const round = (n: number) => Math.round(n * 100) / 100;
  return [
    round(ANCHOR[0] + Math.cos(a) * d),
    round(ANCHOR[1] + Math.sin(a) * d),
  ] as XY;
});
// gamma > 1 keeps only the strongest overlap bright, so the hotzone stands out
const MANY_SURFACE = surface(MANY, 2.4);

// --- panel 2: the distance curve --------------------------------------------
const CX0 = 40;
const CX1 = 284;
const CY0 = 34;
const CY1 = 152;
const D_MAX = 3 * B;

const curveX = (d: number) => CX0 + (d / D_MAX) * (CX1 - CX0);
const curveY = (n: number) => CY1 - n * (CY1 - CY0);

function curvePath(from: number, to: number): string {
  let d = "";
  const steps = 60;
  for (let i = 0; i <= steps; i++) {
    const dist = from + ((to - from) * i) / steps;
    const x = curveX(dist).toFixed(1);
    const y = curveY(relativeProbability(dist)).toFixed(1);
    d += `${i === 0 ? "M" : "L"}${x} ${y}`;
  }
  return d;
}

const INSIDE_PATH = curvePath(0.5, B);
const OUTSIDE_PATH = curvePath(B, D_MAX);

function Heat({ paths }: { paths: string[] }) {
  return (
    <g shapeRendering="crispEdges">
      {paths.map((d, level) => {
        if (!d) return null;
        const { fill, opacity } = levelColour(level);
        return <path key={level} d={d} fill={fill} fillOpacity={opacity} />;
      })}
    </g>
  );
}

function Dot({ x, y }: { x: number; y: number }) {
  return (
    <circle
      cx={x}
      cy={y}
      r={3.5}
      fill="#fff"
      stroke="rgba(5,2,20,0.7)"
      strokeWidth={1}
    />
  );
}

const FRAME = "w-full h-auto block rounded-sm bg-[#050214]";

function Panel({
  step,
  title,
  caption,
  children,
}: {
  step: number;
  title: string;
  caption: string;
  children: React.ReactNode;
}) {
  return (
    <figure className="flex flex-col gap-2">
      <figcaption className="text-xs tracking-wide text-indigo-400">
        {step}. {title}
      </figcaption>
      {children}
      <p className="text-[12px] leading-relaxed text-white/75 font-light">
        {caption}
      </p>
    </figure>
  );
}

export default function GeographicProfilingDiagram() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6 bg-black/25 backdrop-blur-md border border-white/10 rounded-sm p-4 md:p-5 shadow-2xl">
      {/* 1: one sighting -> a ring of possible anchor locations */}
      <Panel
        step={1}
        title="One sighting"
        caption="One sighting doesn’t say which way the anchor lies, so it could be anywhere in a ring around it. The hollow centre is the buffer zone."
      >
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className={FRAME}
          role="img"
          aria-label="Heat map for a single sighting: a ring of high probability around the sighting with a low-probability hole at its centre."
        >
          <Heat paths={ONE_SURFACE.paths} />
          <circle
            cx={ONE[0][0]}
            cy={ONE[0][1]}
            r={B}
            fill="none"
            stroke={INDIGO}
            strokeWidth={1.2}
            strokeDasharray="4 3"
          />
          <Dot x={ONE[0][0]} y={ONE[0][1]} />
          <text x={ONE[0][0] + 8} y={ONE[0][1] + 4} fontSize={11} fill="#fff">
            Sighting
          </text>
          <text
            x={ONE[0][0]}
            y={ONE[0][1] - B - 8}
            fontSize={11}
            fill={INDIGO}
            textAnchor="middle"
          >
            Buffer zone (B)
          </text>
        </svg>
      </Panel>

      {/* 2: the distance rule */}
      <Panel
        step={2}
        title="The distance rule"
        caption="The ring comes from a curve: probability rises steeply to the edge of the buffer (g), then decays with distance (f)."
      >
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className={FRAME}
          role="img"
          aria-label="Curve of probability against distance from a sighting: low inside the buffer zone, peaking at its edge, then decaying with distance."
        >
          {/* axes */}
          <path
            d={`M${CX0} ${CY0 - 8}V${CY1}H${CX1 + 6}`}
            fill="none"
            stroke="rgba(255,255,255,0.35)"
            strokeWidth={1}
          />
          {/* buffer edge */}
          <line
            x1={curveX(B)}
            x2={curveX(B)}
            y1={CY0 - 8}
            y2={CY1}
            stroke={INDIGO}
            strokeWidth={1.2}
            strokeDasharray="4 3"
          />
          <text
            x={curveX(B)}
            y={CY1 + 15}
            fontSize={11}
            fill={INDIGO}
            textAnchor="middle"
          >
            B
          </text>
          <text
            x={curveX(B) - 6}
            y={CY0 - 2}
            fontSize={11}
            fill={INDIGO}
            textAnchor="end"
          >
            Buffer
          </text>

          {/* the curve itself */}
          <path
            d={INSIDE_PATH}
            fill="none"
            stroke={RED}
            strokeWidth={2.5}
            strokeLinecap="round"
          />
          <path
            d={OUTSIDE_PATH}
            fill="none"
            stroke={ORANGE}
            strokeWidth={2.5}
            strokeLinecap="round"
          />

          <text
            x={curveX(B * 0.42)}
            y={curveY(relativeProbability(B * 0.42)) + 20}
            fontSize={13}
            fontStyle="italic"
            fill={RED}
            textAnchor="middle"
          >
            g
          </text>
          <text
            x={curveX(B * 1.7)}
            y={curveY(relativeProbability(B * 1.7)) - 10}
            fontSize={13}
            fontStyle="italic"
            fill={ORANGE}
            textAnchor="middle"
          >
            f
          </text>

          {/* axis labels */}
          <text
            x={(CX0 + CX1) / 2}
            y={CY1 + 34}
            fontSize={11}
            fill="rgba(255,255,255,0.7)"
            textAnchor="middle"
          >
            Distance from the sighting
          </text>
          <text
            transform={`translate(13 ${(CY0 + CY1) / 2}) rotate(-90)`}
            fontSize={11}
            fill="rgba(255,255,255,0.7)"
            textAnchor="middle"
          >
            Probability
          </text>
        </svg>
      </Panel>

      {/* 3: many sightings -> a hotzone */}
      <Panel
        step={3}
        title="Many sightings"
        caption="Add up the rings from every sighting. They overlap most where the animal’s anchor point is, which gives the search area."
      >
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className={FRAME}
          role="img"
          aria-label="Heat map combining the rings from eight sightings: they overlap in a bright hotzone at the estimated anchor point."
        >
          <Heat paths={MANY_SURFACE.paths} />
          {MANY.map(([x, y], i) => (
            <Dot key={i} x={x} y={y} />
          ))}
          <g color={RED}>
            <circle
              cx={MANY_SURFACE.peak[0]}
              cy={MANY_SURFACE.peak[1]}
              r={11}
              fill="none"
              stroke="currentColor"
              strokeWidth={1.6}
              strokeDasharray="3 3"
            />
            <circle
              cx={MANY_SURFACE.peak[0]}
              cy={MANY_SURFACE.peak[1]}
              r={3}
              fill="currentColor"
            />
          </g>
          <text
            x={MANY_SURFACE.peak[0] + 16}
            y={MANY_SURFACE.peak[1] - 12}
            fontSize={11}
            fill={RED}
          >
            Estimated anchor
          </text>
        </svg>
      </Panel>
    </div>
  );
}
