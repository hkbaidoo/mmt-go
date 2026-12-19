/** Planar geometry helpers for schematic route maps (design space units, y grows downward). */
export type Point = [number, number];

export interface Polyline {
  points: Point[];
  /** Cumulative distance at each vertex. */
  cumulative: number[];
  length: number;
}

export function distance(a: Point, b: Point) {
  return Math.hypot(b[0] - a[0], b[1] - a[1]);
}

export function buildPolyline(points: Point[]): Polyline {
  const cumulative = [0];
  for (let i = 1; i < points.length; i++) {
    cumulative.push(cumulative[i - 1] + distance(points[i - 1], points[i]));
  }
  return { points, cumulative, length: cumulative[cumulative.length - 1] };
}

/** Position and heading (radians) at a distance along the polyline. */
export function pointAlong(line: Polyline, s: number): { point: Point; angle: number } {
  const d = Math.max(0, Math.min(line.length, s));
  let i = 1;
  while (i < line.cumulative.length - 1 && line.cumulative[i] < d) i++;
  const a = line.points[i - 1];
  const b = line.points[i];
  const seg = line.cumulative[i] - line.cumulative[i - 1] || 1;
  const t = (d - line.cumulative[i - 1]) / seg;
  return {
    point: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
    angle: Math.atan2(b[1] - a[1], b[0] - a[0]),
  };
}

/**
 * Project an arbitrary point onto the polyline and return the distance along it.
 * A real GPS feed would use this to turn a vehicle position into route progress.
 */
export function projectOnto(line: Polyline, p: Point): number {
  let best = Infinity;
  let bestS = 0;
  for (let i = 1; i < line.points.length; i++) {
    const a = line.points[i - 1];
    const b = line.points[i];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / len2));
    const q: Point = [a[0] + dx * t, a[1] + dy * t];
    const d = distance(p, q);
    if (d < best) {
      best = d;
      bestS = line.cumulative[i - 1] + Math.sqrt(len2) * t;
    }
  }
  return bestS;
}

/** Rounded SVG path through the points (quadratic corners). */
export function smoothPath(points: Point[], radius = 26): string {
  if (points.length < 3) return "M" + points.map((p) => p.join(" ")).join(" L");
  let d = `M${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length - 1; i++) {
    const p0 = points[i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const r1 = Math.min(radius, distance(p0, p1) / 2);
    const r2 = Math.min(radius, distance(p1, p2) / 2);
    const a: Point = lerpTo(p1, p0, r1);
    const b: Point = lerpTo(p1, p2, r2);
    d += ` L${a[0].toFixed(1)} ${a[1].toFixed(1)} Q${p1[0]} ${p1[1]} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
  }
  const last = points[points.length - 1];
  return d + ` L${last[0]} ${last[1]}`;
}

function lerpTo(from: Point, to: Point, dist: number): Point {
  const len = distance(from, to) || 1;
  return [from[0] + ((to[0] - from[0]) * dist) / len, from[1] + ((to[1] - from[1]) * dist) / len];
}

/** Deterministic PRNG so generated map backgrounds are identical on server and client. */
export function seeded(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
