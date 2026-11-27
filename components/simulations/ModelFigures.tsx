/**
 * Shared helpers for the Research page figures: a heat map renderer for a
 * landscape function over a unit square, the four-peak benchmark landscape
 * (L4, nest at the centre), a nest marker, and a small seeded random number
 * generator so the illustrations are identical on every render.
 */

type Field = (u: number, v: number) => number; // u: east, v: south, both 0-1

const gauss = (u: number, v: number, cu: number, cv: number, s: number) =>
  Math.exp(-((u - cu) ** 2 + (v - cv) ** 2) / (2 * s * s));

const L4_OFFSET = 0.09;
const L4_CENTRES: readonly (readonly [number, number])[] = [
  [0.5 - L4_OFFSET, 0.5 - L4_OFFSET],
  [0.5 + L4_OFFSET, 0.5 - L4_OFFSET],
  [0.5 - L4_OFFSET, 0.5 + L4_OFFSET],
  [0.5 + L4_OFFSET, 0.5 + L4_OFFSET],
];

/** Four peaks placed symmetrically around the nest. */
export const FIELDS = {
  L4: (u, v) =>
    Math.min(
      1,
      L4_CENTRES.reduce((s, [cu, cv]) => s + gauss(u, v, cu, cv, 0.06), 0),
    ),
} satisfies Record<string, Field>;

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

const FIELD_CACHE = new WeakMap<Field, ReturnType<typeof heat>>();

/** Heat map of any field function (cached). */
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

/** Small seeded generator so illustrations are the same every time. */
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
