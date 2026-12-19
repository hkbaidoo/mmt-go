import type { Route } from "@/lib/routes";
import type { Arrival, VehicleState } from "./types";

const EPS = 0.5;

/** Arrival estimate for `stop`, following the bus's current direction (and turning at the terminus if needed). */
export function arrivalAt(route: Route, v: VehicleState, stop: string): Arrival {
  const L = route.line.length;
  const idx = route.stops.indexOf(stop);
  const target = route.stopDistance[Math.max(0, idx)];
  const s = v.distance;
  const ahead = (dir: 1 | -1) => route.stops.filter((_, i) => (dir === 1 ? route.stopDistance[i] > s + EPS : route.stopDistance[i] < s - EPS));

  let dist: number;
  let stopsLeft: number;
  let dir = v.direction;
  if (dir === 1) {
    if (target >= s - EPS) {
      dist = target - s;
      stopsLeft = route.stopDistance.filter((d) => d > s + EPS && d <= target + EPS).length;
    } else {
      dist = L - s + (L - target);
      stopsLeft = ahead(1).length + route.stopDistance.filter((d) => d < L - EPS && d >= target - EPS).length;
    }
  } else {
    if (target <= s + EPS) {
      dist = s - target;
      stopsLeft = route.stopDistance.filter((d) => d < s - EPS && d >= target - EPS).length;
    } else {
      dist = s + target;
      stopsLeft = ahead(-1).length + route.stopDistance.filter((d) => d > EPS && d <= target + EPS).length;
    }
  }

  const upcoming = ahead(dir);
  let nextStop: string;
  if (upcoming.length) nextStop = dir === 1 ? upcoming[0] : upcoming[upcoming.length - 1];
  else {
    dir = dir === 1 ? -1 : 1;
    nextStop = dir === 1 ? route.stops[1] : route.stops[route.stops.length - 2];
  }

  const exact = (dist / L) * route.durationMin;
  const minutes = Math.max(0, Math.ceil(exact - 0.15));
  return {
    minutes,
    stopsLeft: Math.max(0, stopsLeft),
    nextStop,
    towards: v.direction === 1 ? route.stops[route.stops.length - 1] : route.stops[0],
    arriving: exact < 0.6,
  };
}

/** Distance at which the bus is `minutes` away from `stop`, approaching in the forward direction. */
export function distanceBefore(route: Route, stop: string, minutes: number) {
  const target = route.stopDistance[route.stops.indexOf(stop)];
  return Math.max(0, target - (minutes / route.durationMin) * route.line.length);
}

/**
 * Where to put a demo bus so it is `minutes` from `stop`. Near the first stop of a line the bus
 * approaches on its way back (direction -1), so the ETA is short instead of a full round trip.
 */
export function approachFor(route: Route, stop: string, minutes: number): { distance: number; direction: 1 | -1 } {
  const target = route.stopDistance[Math.max(0, route.stops.indexOf(stop))];
  const gap = (minutes / route.durationMin) * route.line.length;
  if (target - gap >= 0) return { distance: target - gap, direction: 1 };
  return { distance: Math.min(route.line.length, target + gap), direction: -1 };
}
