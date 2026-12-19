"use client";

import { useSyncExternalStore } from "react";
import type { AreaId } from "@/data/networks";

/** The trip currently chosen in the booking widget, shared with the homepage map. */
export interface TripSelection {
  area: AreaId;
  from: string;
  to: string;
}

let current: TripSelection = { area: "tema", from: "Tema Harbour", to: "Community 1" };
const listeners = new Set<() => void>();

export function setTripSelection(next: TripSelection) {
  if (next.area === current.area && next.from === current.from && next.to === current.to) return;
  current = next;
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useTripSelection() {
  return useSyncExternalStore(subscribe, () => current, () => current);
}
