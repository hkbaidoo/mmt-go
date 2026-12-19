import { MAP_HEIGHT, MAP_WIDTH, networks, type NetworkId } from "@/data/networks";
import { routesInNetwork } from "@/lib/routes";
import { seeded, smoothPath, type Point } from "@/lib/geometry";

const cache = new Map<NetworkId, string>();
const PAD = 260;

/**
 * Background SVG markup for a network: soft districts, a web of minor streets and
 * arterials under each bus line. Deterministic per network so it never flickers.
 */
export function roadsSvg(id: NetworkId): string {
  const hit = cache.get(id);
  if (hit) return hit;
  const net = networks[id];
  const rnd = seeded(net.seed * 9973);
  const minX = -PAD;
  const minY = -PAD;
  const maxX = MAP_WIDTH + PAD;
  const maxY = MAP_HEIGHT + PAD;

  const blocks: string[] = [];
  for (const s of net.stops.filter((s) => s.hub)) {
    const w = 120 + rnd() * 160;
    const h = 90 + rnd() * 120;
    blocks.push(
      `<rect x="${(s.at[0] - w / 2 + (rnd() - 0.5) * 80).toFixed(0)}" y="${(s.at[1] - h / 2 + (rnd() - 0.5) * 60).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" rx="28" fill="#e5e9ed"/>`,
    );
  }

  const walk = (start: Point, heading: number, steps: number, turn: number, stepLen: number) => {
    const pts: Point[] = [start];
    let a = heading;
    let [x, y] = start;
    let drift = 0;
    for (let i = 0; i < steps; i++) {
      drift += (rnd() - 0.5) * turn;
      drift *= 0.82;
      a += drift;
      x += Math.cos(a) * stepLen;
      y += Math.sin(a) * stepLen;
      pts.push([+x.toFixed(1), +y.toFixed(1)]);
      if (x < minX || x > maxX || y < minY || y > maxY) break;
    }
    return pts;
  };

  const minor: string[] = [];
  // Neighbourhood grids around hubs.
  for (const s of net.stops) {
    const n = s.hub ? 7 : 3;
    for (let i = 0; i < n; i++) {
      const a = rnd() * Math.PI * 2;
      const start: Point = [s.at[0] + Math.cos(a) * 30, s.at[1] + Math.sin(a) * 30];
      minor.push(smoothPath(walk(start, Math.round(a / (Math.PI / 4)) * (Math.PI / 4), 4 + Math.floor(rnd() * 6), 0.08, 34), 14));
    }
  }
  // Long streets crossing the whole map.
  for (let i = 0; i < 26; i++) {
    const edge = Math.floor(rnd() * 4);
    const t = rnd();
    const start: Point =
      edge === 0 ? [minX + t * (maxX - minX), minY] : edge === 1 ? [maxX, minY + t * (maxY - minY)] : edge === 2 ? [minX + t * (maxX - minX), maxY] : [minX, minY + t * (maxY - minY)];
    const target: Point = [MAP_WIDTH * (0.15 + rnd() * 0.7), MAP_HEIGHT * (0.15 + rnd() * 0.7)];
    const heading = Math.atan2(target[1] - start[1], target[0] - start[0]);
    minor.push(smoothPath(walk(start, heading, 60, 0.075, 40), 26));
  }

  const majors = routesInNetwork(id).map((r) => smoothPath(r.line.points, 30));
  for (const road of net.roads ?? []) majors.push(smoothPath(road.points, 20));

  const svg = [
    `<rect x="${minX}" y="${minY}" width="${maxX - minX}" height="${maxY - minY}" fill="#eef1f3"/>`,
    ...blocks,
    `<g fill="none" stroke="#d8dde2" stroke-linecap="round" stroke-linejoin="round" stroke-width="2">${minor
      .map((d) => `<path d="${d}"/>`)
      .join("")}</g>`,
    `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${majors
      .map((d) => `<path d="${d}" stroke="#d3d8de" stroke-width="16"/><path d="${d}" stroke="#ffffff" stroke-width="11"/>`)
      .join("")}</g>`,
  ].join("");
  cache.set(id, svg);
  return svg;
}

export const ROADS_BOUNDS = { minX: -PAD, minY: -PAD, maxX: MAP_WIDTH + PAD, maxY: MAP_HEIGHT + PAD };

/** Small bus glyph used inside markers (24×24 viewBox). */
export const BUS_GLYPH =
  '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 2h10a4 4 0 0 1 4 4v11a2 2 0 0 1-1 1.73V20a1 1 0 0 1-1 1h-1.5a1 1 0 0 1-1-1v-1h-9v1a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-1.27A2 2 0 0 1 3 17V6a4 4 0 0 1 4-4zm-1 5v4.5h12V7H6zm1.5 7.5a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5zm9 0a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5zM8 3.8a.7.7 0 0 0 0 1.4h8a.7.7 0 0 0 0-1.4H8z"/></svg>';

export const HUB_PIN = (color: string) =>
  `<svg viewBox="0 0 36 46" style="color:${color}" aria-hidden="true"><path d="M18 2C9.7 2 3 8.6 3 16.8 3 27.6 18 43 18 43s15-15.4 15-26.2C33 8.6 26.3 2 18 2z" fill="#fff" stroke="currentColor" stroke-width="2.6"/><g transform="translate(9.5 8.5) scale(.71)">${BUS_GLYPH.replace(
    "<svg",
    '<svg width="24" height="24"',
  )}</g></svg>`;
