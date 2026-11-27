/**
 * Static figures for the Research page's model sections:
 *  - BenchmarkLandscapes: the four synthetic benchmark landscapes (L1-L4)
 *  - CoverageChart: Test One results, habitat coverage against run length
 *  - GoalSelectionMaps: the three ways the goal location was chosen
 *
 * The landscapes are drawn from the same formulas the simulation uses to
 * generate them (normalised to a unit square, nest at the centre). Everything
 * is computed once at module load and rendered as plain SVG.
 */

// ---------------------------------------------------------------------------
// Landscapes
// ---------------------------------------------------------------------------

type Field = (u: number, v: number) => number; // u: east, v: south, both 0-1

const gauss = (u: number, v: number, cu: number, cv: number, s: number) =>
  Math.exp(-((u - cu) ** 2 + (v - cv) ** 2) / (2 * s * s));

// The twelve L2 patch centres (numpy default_rng(42), as in the simulation)
const L2_CENTRES: readonly (readonly [number, number])[] = [
  [0.6748, 0.445],
  [0.6917, 0.6776],
  [0.5388, 0.9281],
  [0.6722, 0.7575],
  [0.5456, 0.4553],
  [0.5942, 0.8841],
  [0.6488, 0.7905],
  [0.6087, 0.2545],
  [0.6309, 0.1074],
  [0.6855, 0.6185],
  [0.6716, 0.3691],
  [0.7141, 0.8538],
];

const L4_OFFSET = 0.09;
const L4_CENTRES: readonly (readonly [number, number])[] = [
  [0.5 - L4_OFFSET, 0.5 - L4_OFFSET],
  [0.5 + L4_OFFSET, 0.5 - L4_OFFSET],
  [0.5 - L4_OFFSET, 0.5 + L4_OFFSET],
  [0.5 + L4_OFFSET, 0.5 + L4_OFFSET],
];

export const FIELDS = {
  L1: (u, v) => gauss(u, v, 0.63, 0.63, 0.09),
  L2: (u, v) =>
    Math.min(
      1,
      L2_CENTRES.reduce((s, [cu, cv]) => s + gauss(u, v, cu, cv, 0.045), 0),
    ),
  L3: (u, v) => 0.1 + 0.9 * gauss(u, v, 0.5, 0.5, 0.22),
  L4: (u, v) =>
    Math.min(
      1,
      L4_CENTRES.reduce((s, [cu, cv]) => s + gauss(u, v, cu, cv, 0.06), 0),
    ),
} satisfies Record<string, Field>;

type LandscapeId = keyof typeof FIELDS;

export const SIZE = 100; // every map is drawn in a 100 x 100 box
const CELL = 2;
const LEVELS = 14;

/** Dark navy, through teal, to pale green. */
function ramp(n: number): string {
  const stops = [
    [13, 10, 46],
    [28, 128, 140],
    [190, 230, 110],
  ] as const;
  const t = Math.max(0, Math.min(1, n)) * 2;
  const i = Math.min(1, Math.floor(t));
  const f = t - i;
  const a = stops[i];
  const b = stops[i + 1];
  const c = a.map((x, k) => Math.round(x + (b[k] - x) * f));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}

/** Bucket a field into per-colour SVG paths so a map is a handful of nodes. */
function heat(field: Field): { level: number; d: string }[] {
  const paths: string[] = Array.from({ length: LEVELS + 1 }, () => "");
  const n = SIZE / CELL;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const h = field((c + 0.5) / n, (r + 0.5) / n);
      const level = Math.max(0, Math.min(LEVELS, Math.round(h * LEVELS)));
      paths[level] += `M${c * CELL} ${r * CELL}h${CELL}v${CELL}h-${CELL}z`;
    }
  }
  return paths.map((d, level) => ({ level, d })).filter((p) => p.d.length > 0);
}

const HEAT = Object.fromEntries(
  (Object.keys(FIELDS) as LandscapeId[]).map((id) => [id, heat(FIELDS[id])]),
) as Record<LandscapeId, ReturnType<typeof heat>>;

const FIELD_CACHE = new WeakMap<Field, ReturnType<typeof heat>>();

/** Heat map of any field function (cached), for figures with a custom landscape. */
export function FieldHeat({ field }: { field: Field }) {
  let paths = FIELD_CACHE.get(field);
  if (!paths) {
    paths = heat(field);
    FIELD_CACHE.set(field, paths);
  }
  return (
    <g shapeRendering="crispEdges">
      {paths.map(({ level, d }) => (
        <path key={level} d={d} fill={ramp(level / LEVELS)} />
      ))}
    </g>
  );
}

export function Heat({ id }: { id: LandscapeId }) {
  return (
    <g shapeRendering="crispEdges">
      {HEAT[id].map(({ level, d }) => (
        <path key={level} d={d} fill={ramp(level / LEVELS)} />
      ))}
    </g>
  );
}

export function Nest({ size = 5 }: { size?: number }) {
  const c = SIZE / 2;
  return (
    <path
      d={`M${c} ${c - size}L${c + size * 0.9} ${c + size * 0.7}L${c - size * 0.9} ${c + size * 0.7}Z`}
      fill="#fff"
      stroke="#050214"
      strokeWidth={0.8}
      strokeLinejoin="round"
    />
  );
}

const MAP =
  "w-full h-auto block rounded-sm border border-white/10 bg-[#050214]";

// ---------------------------------------------------------------------------
// Section 11: benchmark landscapes
// ---------------------------------------------------------------------------

const LANDSCAPE_CELLS: {
  id: LandscapeId;
  note: string;
  alt: string;
}[] = [
  {
    id: "L1",
    note: "One off-centre peak",
    alt: "L1: a single peak, off-centre to the south-east of the nest",
  },
  {
    id: "L2",
    note: "Twelve scattered peaks",
    alt: "L2: twelve small peaks scattered through the east of the domain",
  },
  {
    id: "L3",
    note: "One broad plateau",
    alt: "L3: one broad plateau centred on the nest",
  },
  {
    id: "L4",
    note: "Four peaks around the nest",
    alt: "L4: four peaks placed symmetrically around the nest",
  },
];

export function BenchmarkLandscapes() {
  return (
    <div>
      <div className="grid grid-cols-[1.25rem_1fr_1fr] gap-x-2 gap-y-1.5 items-center">
        {/* column headers */}
        <span />
        <span className="text-[11px] tracking-wide text-white/55 text-center">
          High contiguity
        </span>
        <span className="text-[11px] tracking-wide text-white/55 text-center">
          Low contiguity
        </span>

        {[
          { label: "High skew", ids: [0, 1] },
          { label: "Low skew", ids: [2, 3] },
        ].map((row) => (
          <RowFragment key={row.label} label={row.label} ids={row.ids} />
        ))}
      </div>
      <p className="mt-2 text-[11px] text-white/55 flex items-center gap-1.5">
        <svg viewBox="0 0 10 10" className="w-2.5 h-2.5" aria-hidden="true">
          <path
            d="M5 1L9 8H1Z"
            fill="#fff"
            stroke="#050214"
            strokeWidth={0.6}
          />
        </svg>
        Nest, at the centre of each map. Brighter is better habitat.
      </p>
    </div>
  );
}

function RowFragment({ label, ids }: { label: string; ids: number[] }) {
  return (
    <>
      <span className="text-[11px] tracking-wide text-white/55 [writing-mode:vertical-rl] rotate-180 text-center">
        {label}
      </span>
      {ids.map((i) => {
        const cell = LANDSCAPE_CELLS[i];
        return (
          <figure key={cell.id} className="m-0">
            <svg
              viewBox={`0 0 ${SIZE} ${SIZE}`}
              className="block rounded-sm border border-white/10 bg-[#050214] w-auto h-auto max-h-[30dvh] lg:max-h-[14dvh] mx-auto aspect-square"
              role="img"
              aria-label={cell.alt}
            >
              <Heat id={cell.id} />
              <Nest />
            </svg>
            <figcaption className="mt-1 text-center text-xs leading-snug">
              <span className="font-semibold text-white">{cell.id}</span>{" "}
              <span className="text-white/65">{cell.note}</span>
            </figcaption>
          </figure>
        );
      })}
    </>
  );
}

// ---------------------------------------------------------------------------
// Section 11: Test One results
// ---------------------------------------------------------------------------

const STEPS = [20000, 40000, 60000, 80000, 100000];

// habitat_coverage_pct from Simulation_Analysis/data/results/test_one
const COVERAGE: {
  id: LandscapeId;
  colour: string;
  habitat: number[];
  elbow: number;
}[] = [
  {
    id: "L1",
    colour: "#818cf8",
    habitat: [10.953, 15.57, 19.986, 22.914, 25.137],
    elbow: 60000,
  },
  {
    id: "L2",
    colour: "#fb923c",
    habitat: [3.354, 6.298, 8.346, 10.166, 11.585],
    elbow: 40000,
  },
  {
    id: "L3",
    colour: "#4ade80",
    habitat: [1.065, 1.507, 2.161, 2.657, 3.251],
    elbow: 60000,
  },
  {
    id: "L4",
    colour: "#f472b6",
    habitat: [4.69, 8.354, 12.096, 14.479, 17.397],
    elbow: 60000,
  },
];

export function CoverageChart() {
  const W = 360;
  const H = 230;
  const x0 = 46;
  const x1 = 318;
  const y0 = 14;
  const y1 = 184;
  const xMin = 10000;
  const xMax = 100000;
  const yMax = 28;

  const px = (s: number) => x0 + ((s - xMin) / (xMax - xMin)) * (x1 - x0);
  const py = (v: number) => y1 - (v / yMax) * (y1 - y0);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full h-auto block rounded-sm border border-white/10 bg-[#050214]"
      role="img"
      aria-label="Percentage of suitable habitat visited against simulated steps for the four landscapes. L1 reaches about 25%, L4 about 17%, L2 about 12% and L3 about 3% by 100,000 steps."
    >
      {/* grid + y ticks */}
      {[0, 10, 20].map((v) => (
        <g key={v}>
          <line
            x1={x0}
            x2={x1}
            y1={py(v)}
            y2={py(v)}
            stroke="rgba(255,255,255,0.12)"
            strokeWidth={1}
          />
          <text
            x={x0 - 6}
            y={py(v) + 4}
            fontSize={11}
            fill="rgba(255,255,255,0.6)"
            textAnchor="end"
          >
            {v}%
          </text>
        </g>
      ))}
      {/* x ticks */}
      {[20000, 60000, 100000].map((s) => (
        <text
          key={s}
          x={px(s)}
          y={y1 + 16}
          fontSize={11}
          fill="rgba(255,255,255,0.6)"
          textAnchor="middle"
        >
          {s / 1000}k
        </text>
      ))}
      <text
        x={(x0 + x1) / 2}
        y={y1 + 33}
        fontSize={11}
        fill="rgba(255,255,255,0.7)"
        textAnchor="middle"
      >
        Simulated steps
      </text>
      <text
        transform={`translate(11 ${(y0 + y1) / 2}) rotate(-90)`}
        fontSize={11}
        fill="rgba(255,255,255,0.7)"
        textAnchor="middle"
      >
        Suitable habitat visited
      </text>

      {COVERAGE.map(({ id, colour, habitat, elbow }) => {
        const pts = STEPS.map((s, i) => [px(s), py(habitat[i])] as const);
        const ei = STEPS.indexOf(elbow);
        return (
          <g key={id}>
            <path
              d={pts.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join("")}
              fill="none"
              stroke={colour}
              strokeWidth={2}
              strokeLinejoin="round"
            />
            {pts.map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r={2.5} fill={colour} />
            ))}
            {/* elbow: where extra simulation stops paying off */}
            <circle
              cx={pts[ei][0]}
              cy={pts[ei][1]}
              r={6.5}
              fill="none"
              stroke="#fff"
              strokeWidth={1.4}
            />
            <text
              x={pts[4][0] + 8}
              y={pts[4][1] + 4}
              fontSize={12}
              fontWeight={600}
              fill={colour}
            >
              {id}
            </text>
          </g>
        );
      })}

      {/* legend */}
      <circle
        cx={x0 + 6}
        cy={H - 7}
        r={4.5}
        fill="none"
        stroke="#fff"
        strokeWidth={1.2}
      />
      <text x={x0 + 16} y={H - 3} fontSize={11} fill="rgba(255,255,255,0.7)">
        Elbow: where extra steps stop paying off
      </text>
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Section 10: three ways of choosing the goal
// ---------------------------------------------------------------------------

/** Small seeded generator so the example draws are the same every time. */
export function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const P_EXPONENT = 8;
const GRID = 80;

/** Draw goal locations with probability proportional to h(x)^p (the model's rule). */
function drawGoals(field: Field, count: number, seed: number) {
  const rand = mulberry32(seed);
  const cells: { u: number; v: number; w: number }[] = [];
  let total = 0;
  for (let r = 0; r < GRID; r++) {
    for (let c = 0; c < GRID; c++) {
      const u = (c + 0.5) / GRID;
      const v = (r + 0.5) / GRID;
      const w = field(u, v) ** P_EXPONENT;
      total += w;
      cells.push({ u, v, w });
    }
  }
  const out: (readonly [number, number])[] = [];
  for (let k = 0; k < count; k++) {
    let target = rand() * total;
    for (const cell of cells) {
      target -= cell.w;
      if (target <= 0) {
        out.push([cell.u * SIZE, cell.v * SIZE]);
        break;
      }
    }
  }
  return out;
}

/** Habitat-weighted mean location of a field (where the first attempt pointed). */
function weightedMean(field: Field): readonly [number, number] {
  let su = 0;
  let sv = 0;
  let sw = 0;
  for (let r = 0; r < GRID; r++) {
    for (let c = 0; c < GRID; c++) {
      const u = (c + 0.5) / GRID;
      const v = (r + 0.5) / GRID;
      const w = field(u, v);
      su += u * w;
      sv += v * w;
      sw += w;
    }
  }
  return [(su / sw) * SIZE, (sv / sw) * SIZE];
}

const MEAN_L4 = weightedMean(FIELDS.L4);

// "nearest" is a fixed function of position: the same patch every trip
const NEAREST_L2 = L2_CENTRES.reduce((best, c) =>
  Math.hypot(c[0] - 0.5, c[1] - 0.5) < Math.hypot(best[0] - 0.5, best[1] - 0.5)
    ? c
    : best,
);
const JITTER: readonly (readonly [number, number])[] = [
  [-1.4, 0.8],
  [1.2, -1.1],
  [0.3, 1.6],
  [-0.9, -1.5],
  [1.7, 0.6],
  [-0.2, -0.4],
];
const NEAREST_GOALS = JITTER.map(
  ([du, dv]) => [NEAREST_L2[0] * SIZE + du, NEAREST_L2[1] * SIZE + dv] as const,
);

const SAMPLED_GOALS = drawGoals(FIELDS.L4, 6, 11);

function Goal({ x, y }: { x: number; y: number }) {
  return (
    <circle
      cx={x}
      cy={y}
      r={2.6}
      fill="#fb923c"
      stroke="#fff"
      strokeWidth={0.9}
    />
  );
}

export function GoalSelectionMaps() {
  const centre = SIZE / 2;
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
      {/* 1: weighted mean */}
      <MapCard
        tone="text-indigo-300"
        title="1. Weighted mean"
        landscape="L4"
        caption="The habitat-weighted mean of four symmetric peaks is the nest itself, so the pull towards it is zero."
      >
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          className={MAP}
          role="img"
          aria-label="Landscape L4 with the weighted mean location marked on top of the nest."
        >
          <Heat id="L4" />
          <circle
            cx={MEAN_L4[0]}
            cy={MEAN_L4[1]}
            r={9}
            fill="none"
            stroke="#fb923c"
            strokeWidth={1.6}
            strokeDasharray="3 2.5"
          />
          <Nest />
          <text
            x={centre}
            y={centre - 14}
            fontSize={7}
            fill="#fb923c"
            textAnchor="middle"
          >
            mean = nest
          </text>
        </svg>
      </MapCard>

      {/* 2: nearest patch */}
      <MapCard
        tone="text-orange-300"
        title="2. Nearest patch"
        landscape="L2"
        caption="A fixed function of position, so every trip is aimed at the same patch."
      >
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          className={MAP}
          role="img"
          aria-label="Landscape L2 with six trip goals all clustered on the patch nearest the nest."
        >
          <Heat id="L2" />
          {NEAREST_GOALS.map(([x, y], i) => (
            <Goal key={i} x={x} y={y} />
          ))}
          <Nest />
        </svg>
      </MapCard>

      {/* 3: sampled */}
      <MapCard
        tone="text-yellow-300"
        title="3. Sampled from the surface"
        landscape="L4"
        caption="Each trip’s goal is a fresh draw, weighted towards good habitat. Draws land near one peak or another."
      >
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          className={MAP}
          role="img"
          aria-label="Landscape L4 with six trip goals drawn from the habitat surface, spread across the four peaks."
        >
          <Heat id="L4" />
          {SAMPLED_GOALS.map(([x, y], i) => (
            <Goal key={i} x={x} y={y} />
          ))}
          <Nest />
        </svg>
      </MapCard>
    </div>
  );
}

function MapCard({
  tone,
  title,
  landscape,
  caption,
  children,
}: {
  tone: string;
  title: string;
  landscape: string;
  caption: string;
  children: React.ReactNode;
}) {
  return (
    <figure className="m-0 flex flex-col gap-2 bg-black/25 backdrop-blur-md border border-white/10 rounded-sm p-4 shadow-xl">
      <figcaption className="flex items-baseline justify-between gap-2">
        <span className={`text-xs tracking-wide ${tone}`}>{title}</span>
        <span className="text-[11px] text-white/50">on {landscape}</span>
      </figcaption>
      <div className="w-full max-w-[17rem] mx-auto lg:max-w-[min(17rem,28dvh)]">
        {children}
      </div>
      <p className="text-[12px] leading-relaxed text-white/75 font-light">
        {caption}
      </p>
    </figure>
  );
}

export function GoalLegend() {
  return (
    <p className="mt-3 text-[11px] text-white/55 flex flex-wrap items-center gap-x-4 gap-y-1">
      <span className="flex items-center gap-1.5">
        <svg viewBox="0 0 10 10" className="w-2.5 h-2.5" aria-hidden="true">
          <path
            d="M5 1L9 8H1Z"
            fill="#fff"
            stroke="#050214"
            strokeWidth={0.6}
          />
        </svg>
        Nest
      </span>
      <span className="flex items-center gap-1.5">
        <svg viewBox="0 0 10 10" className="w-2.5 h-2.5" aria-hidden="true">
          <circle
            cx={5}
            cy={5}
            r={3.6}
            fill="#fb923c"
            stroke="#fff"
            strokeWidth={1}
          />
        </svg>
        Goal chosen for one trip
      </span>
      <span>Brighter is better habitat.</span>
    </p>
  );
}
