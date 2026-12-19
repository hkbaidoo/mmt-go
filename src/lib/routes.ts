import { areas, networks, routeDefs, type AreaId, type NetworkId, type StopDef } from "@/data/networks";
import { buildPolyline, type Point, type Polyline } from "@/lib/geometry";

export interface Route {
  id: string;
  network: NetworkId;
  areas: AreaId[];
  color: string;
  headway: number;
  /** Stop names in travel order (forward direction). */
  stops: string[];
  line: Polyline;
  /** Distance along `line` of each stop, aligned with `stops`. */
  stopDistance: number[];
  /** End-to-end running time in minutes. */
  durationMin: number;
}

/** Design-space units covered per minute of driving. */
const UNITS_PER_MINUTE = 36;

function stopDef(network: NetworkId, name: string): StopDef {
  const s = networks[network].stops.find((x) => x.name === name);
  if (!s) throw new Error(`Unknown stop ${name} in ${network}`);
  return s;
}

export const routes: Route[] = routeDefs.map((def) => {
  const points: Point[] = [];
  const stopIdx: { name: string; i: number }[] = [];
  for (const p of def.path) {
    if (typeof p === "string") {
      stopIdx.push({ name: p, i: points.length });
      points.push(stopDef(def.network, p).at);
    } else points.push(p);
  }
  const line = buildPolyline(points);
  return {
    id: def.id,
    network: def.network,
    areas: def.areas,
    color: networks[def.network].color,
    headway: def.headway,
    stops: stopIdx.map((s) => s.name),
    line,
    stopDistance: stopIdx.map((s) => line.cumulative[s.i]),
    durationMin: Math.max(8, Math.round(line.length / UNITS_PER_MINUTE)),
  };
});

export const routeById = (id: string) => routes.find((r) => r.id === id);
export const areaById = (id: string) => areas.find((a) => a.id === id);
export const routesInArea = (area: AreaId) => routes.filter((r) => r.areas.includes(area));
export const routesInNetwork = (n: NetworkId) => routes.filter((r) => r.network === n);

/** All stops a rider can board from in an area, ordered as they appear on the routes. */
export function stopsInArea(area: AreaId): string[] {
  const seen = new Set<string>();
  for (const r of routesInArea(area)) for (const s of r.stops) seen.add(s);
  return [...seen];
}

/** Stops reachable from `from` on a single bus within the area. */
export function destinationsFrom(area: AreaId, from: string): string[] {
  const seen = new Set<string>();
  for (const r of routesInArea(area)) {
    if (!r.stops.includes(from)) continue;
    for (const s of r.stops) if (s !== from) seen.add(s);
  }
  return [...seen];
}

export function isValidTrip(area: AreaId, from: string, to: string) {
  return from !== to && destinationsFrom(area, from).includes(to);
}

export function routesBetween(area: AreaId, from: string, to: string) {
  return routesInArea(area).filter((r) => r.stops.includes(from) && r.stops.includes(to) && from !== to);
}

/** Fare in Ghana cedis: GH₵3 boarding plus GH₵1 per stop travelled. */
export function fareFor(route: Route, from: string, to: string) {
  const hops = Math.abs(route.stops.indexOf(to) - route.stops.indexOf(from));
  return 3 + hops;
}

export function stopsBetween(route: Route, from: string, to: string) {
  const a = route.stops.indexOf(from);
  const b = route.stops.indexOf(to);
  const list = a <= b ? route.stops.slice(a, b + 1) : route.stops.slice(b, a + 1).reverse();
  return list;
}

/** Minutes spent travelling between two stops on a route. */
export function rideMinutes(route: Route, from: string, to: string) {
  const a = route.stopDistance[route.stops.indexOf(from)];
  const b = route.stopDistance[route.stops.indexOf(to)];
  return Math.max(4, Math.round((Math.abs(b - a) / route.line.length) * route.durationMin));
}

export function towards(route: Route, from: string, to: string) {
  return route.stops.indexOf(to) > route.stops.indexOf(from) ? route.stops[route.stops.length - 1] : route.stops[0];
}

/** The area a stop pair most naturally belongs to (used by popular routes and deep links). */
export function areaForTrip(from: string, to: string): AreaId | undefined {
  return areas.find((a) => isValidTrip(a.id, from, to))?.id;
}
