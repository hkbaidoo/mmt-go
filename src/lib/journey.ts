import type { AreaId } from "@/data/networks";
import { hashString, seeded } from "@/lib/geometry";
import { fareFor, rideMinutes, routesBetween, stopsBetween, towards, type Route } from "@/lib/routes";

export interface SearchQuery {
  area: AreaId;
  from: string;
  to: string;
  /** yyyy-mm-dd in local time. */
  date: string;
  passengers: number;
  /** One-way or return journey. */
  trip?: TripType;
}

export type TripType = "oneway" | "return";

export interface Departure {
  id: string;
  routeId: string;
  towards: string;
  departAt: string; // HH:mm
  arriveAt: string; // HH:mm
  minutes: number;
  fare: number;
  seatsLeft: number;
  capacity: number;
  stops: number;
  color: string;
}

export const CAPACITY = 45;

/** URL of the booking results page for a search. */
export function searchHref(q: SearchQuery) {
  const p = new URLSearchParams({ area: q.area, from: q.from, to: q.to, date: q.date, pax: String(q.passengers) });
  if (q.trip === "return") p.set("trip", "return");
  return `/book/?${p.toString()}`;
}
const FIRST_BUS = 5 * 60 + 30;
const LAST_BUS = 21 * 60 + 30;

export function todayISO(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return toISO(d);
}

export function toISO(d: Date) {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export function fromISO(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" }) {
  return new Intl.DateTimeFormat("en-GB", opts).format(fromISO(iso));
}

export const toHHMM = (mins: number) =>
  `${String(Math.floor(mins / 60) % 24).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;

export const fromHHMM = (s: string) => {
  const [h, m] = s.split(":").map(Number);
  return h * 60 + m;
};

export function formatDuration(mins: number) {
  if (mins < 60) return `${mins} min`;
  return `${Math.floor(mins / 60)} h ${mins % 60} min`;
}

export const cedis = (n: number) => `GH₵${n % 1 ? n.toFixed(2) : n}`;

/** Simulated timetable. Replace with a call to the scheduling API (see README). */
export function departuresFor(route: Route, query: SearchQuery, now = new Date()): Departure[] {
  const { from, to, date } = query;
  const minutes = rideMinutes(route, from, to);
  const fare = fareFor(route, from, to);
  const stops = stopsBetween(route, from, to).length - 1;
  // Offset so departures from intermediate stops are not all on the hour.
  const offset = Math.round((route.stopDistance[route.stops.indexOf(from)] / route.line.length) * route.durationMin);
  const isToday = date === todayISO();
  const nowMins = now.getHours() * 60 + now.getMinutes();
  const list: Departure[] = [];
  for (let t = FIRST_BUS + (offset % route.headway); t <= LAST_BUS; t += route.headway) {
    if (isToday && t < nowMins + 5) continue;
    const rnd = seeded(hashString(`${route.id}|${date}|${t}|${from}`));
    const busy = (t >= 6 * 60 + 30 && t <= 9 * 60) || (t >= 16 * 60 + 30 && t <= 19 * 60);
    let seatsLeft = Math.floor(rnd() * (busy ? 18 : CAPACITY));
    if (rnd() < (busy ? 0.18 : 0.05)) seatsLeft = 0;
    list.push({
      id: `${route.id}-${date}-${toHHMM(t).replace(":", "")}`,
      routeId: route.id,
      towards: towards(route, from, to),
      departAt: toHHMM(t),
      arriveAt: toHHMM(t + minutes),
      minutes,
      fare,
      seatsLeft: Math.max(0, seatsLeft),
      capacity: CAPACITY,
      stops,
      color: route.color,
    });
  }
  return list;
}

export function searchDepartures(query: SearchQuery, now = new Date()): Departure[] {
  return routesBetween(query.area, query.from, query.to)
    .flatMap((r) => departuresFor(r, query, now))
    .sort((a, b) => fromHHMM(a.departAt) - fromHHMM(b.departAt));
}
