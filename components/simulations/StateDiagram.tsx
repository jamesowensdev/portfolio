type Mode = "rest" | "range" | "search" | "forage" | "return";

const MODE_LABEL: Record<Mode, string> = {
  rest: "Resting",
  range: "Ranging",
  search: "Searching",
  forage: "Foraging",
  return: "Returning",
};

export const MODE_COLOUR: Record<Mode, string> = {
  rest: "#94a3b8",
  range: "#a5b4fc",
  search: "#7aa2ff",
  forage: "#fb923c",
  return: "#f472b6",
};

const NODES: Record<Mode, { x: number; y: number }> = {
  rest: { x: 70, y: 135 },
  range: { x: 250, y: 55 },
  search: { x: 250, y: 215 },
  forage: { x: 450, y: 215 },
  return: { x: 450, y: 55 },
};

const W = 100;
const H = 34;

type Edge = {
  from: Mode;
  to: Mode;
  label: string;
  /** signed curvature: offset of the control point to the left of travel */
  curve?: number;
  /** where along the edge the label sits (0-1) and how far off it */
  t?: number;
  off?: number;
  /** explicit geometry for edges that route around other nodes */
  p0?: [number, number];
  p1?: [number, number];
  c?: [number, number];
};

const EDGES: Edge[] = [
  { from: "rest", to: "range", label: "energy recovered", t: 0.5, off: -12 },
  { from: "rest", to: "search", label: "hungry", t: 0.5, off: 12 },
  { from: "range", to: "search", label: "hungry", t: 0.5, off: 12 },
  { from: "range", to: "forage", label: "good habitat", t: 0.3, off: -13 },
  { from: "search", to: "forage", label: "good habitat", curve: 13, t: 0.5, off: 24 },
  { from: "forage", to: "search", label: "habitat falls", curve: 13, t: 0.5, off: 24 },
  { from: "forage", to: "return", label: "success", t: 0.5, off: -10 },
  { from: "search", to: "return", label: "low energy", t: 0.78, off: 12 },
  { from: "range", to: "return", label: "low energy", t: 0.5, off: -9 },
  {
    from: "return",
    to: "rest",
    label: "back at the nest",
    p0: [450, 38],
    p1: [70, 118],
    c: [260, -48],
    t: 0.5,
    off: -2,
  },
];

// Where the segment from the box centre towards (tx, ty) leaves the box
function clip(c: { x: number; y: number }, tx: number, ty: number) {
  const dx = tx - c.x;
  const dy = ty - c.y;
  const sx = dx === 0 ? Infinity : W / 2 / Math.abs(dx);
  const sy = dy === 0 ? Infinity : H / 2 / Math.abs(dy);
  const t = Math.min(sx, sy);
  return { x: c.x + dx * t, y: c.y + dy * t };
}

export default function StateDiagram({
  current,
  labels = false,
  className,
}: {
  current?: Mode;
  labels?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 -22 520 296"
      className={className}
      role="img"
      aria-label="State diagram: resting, ranging, searching, foraging and returning, with the transitions between them"
    >
      <defs>
        <marker
          id="sd-arrow"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M0,0 L10,5 L0,10 z" fill="#94a3b8" />
        </marker>
      </defs>

      {EDGES.map((e, i) => {
        const a = NODES[e.from];
        const b = NODES[e.to];
        const p0 = e.p0 ? { x: e.p0[0], y: e.p0[1] } : clip(a, b.x, b.y);
        const p1 = e.p1 ? { x: e.p1[0], y: e.p1[1] } : clip(b, a.x, a.y);
        const len = Math.hypot(p1.x - p0.x, p1.y - p0.y) || 1;
        // unit normal on the left of the direction of travel
        const nx = -(p1.y - p0.y) / len;
        const ny = (p1.x - p0.x) / len;
        const mx = (p0.x + p1.x) / 2;
        const my = (p0.y + p1.y) / 2;
        const cx = e.c ? e.c[0] : mx + nx * (e.curve ?? 0) * 2;
        const cy = e.c ? e.c[1] : my + ny * (e.curve ?? 0) * 2;
        // label position: a point along the (quadratic) edge, nudged sideways
        const t = e.t ?? 0.5;
        const qx = (1 - t) * (1 - t) * p0.x + 2 * (1 - t) * t * cx + t * t * p1.x;
        const qy = (1 - t) * (1 - t) * p0.y + 2 * (1 - t) * t * cy + t * t * p1.y;
        const lx = qx + nx * (e.off ?? 0);
        const ly = qy + ny * (e.off ?? 0);
        const sign = (e.off ?? 0) >= 0 ? 1 : -1;
        const anchor = sign * nx > 0.35 ? "start" : sign * nx < -0.35 ? "end" : "middle";
        return (
          <g key={i}>
            <path
              d={`M${p0.x},${p0.y} Q${cx},${cy} ${p1.x},${p1.y}`}
              fill="none"
              stroke="#94a3b8"
              strokeOpacity={0.6}
              strokeWidth={1.5}
              strokeDasharray={e.c ? "4 3" : undefined}
              markerEnd="url(#sd-arrow)"
            />
            {labels && (
              <text
                x={lx}
                y={ly}
                fontSize={10.5}
                textAnchor={e.c ? "middle" : anchor}
                dominantBaseline="central"
                fill="#cbd5e1"
                fillOpacity={0.9}
              >
                {e.label}
              </text>
            )}
          </g>
        );
      })}

      {(Object.keys(NODES) as Mode[]).map((m) => {
        const n = NODES[m];
        const on = current === m;
        return (
          <g key={m}>
            <rect
              x={n.x - W / 2}
              y={n.y - H / 2}
              width={W}
              height={H}
              rx={6}
              fill={on ? MODE_COLOUR[m] : "rgba(10,8,32,0.85)"}
              stroke={MODE_COLOUR[m]}
              strokeWidth={on ? 2.5 : 1.5}
            />
            <text
              x={n.x}
              y={n.y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={13.5}
              fontWeight={600}
              fill={on ? "#0b0a1f" : "#e5e7eb"}
            >
              {MODE_LABEL[m]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
