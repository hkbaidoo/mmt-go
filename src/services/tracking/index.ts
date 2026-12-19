"use client";

import { useEffect, useState } from "react";
import { SimulatedTracking } from "./simulated";
import type { TrackingProvider, VehicleState } from "./types";

export * from "./types";
export { approachFor, arrivalAt, distanceBefore } from "./eta";

/**
 * The single tracking provider used by the app.
 * Swap `new SimulatedTracking()` for a live provider that implements `TrackingProvider`.
 */
const g = globalThis as unknown as { __mmtTracking?: SimulatedTracking };
// One instance per page, even if bundling evaluates this module more than once.
export const simulation = (g.__mmtTracking ??= new SimulatedTracking());
export const tracking: TrackingProvider = simulation;

/**
 * Subscribe to a route's vehicle, re-rendering at most every `throttleMs`.
 * Returns null until mounted on the client.
 */
export function useVehicle(routeId: string | null | undefined, throttleMs = 250): VehicleState | null {
  const [state, setState] = useState<VehicleState | null>(null);
  useEffect(() => {
    if (!routeId) return;
    let last = 0;
    let lastDir = 0;
    return tracking.subscribe(routeId, (v) => {
      if (v.updatedAt - last >= throttleMs || v.direction !== lastDir) {
        last = v.updatedAt;
        lastDir = v.direction;
        setState(v);
      }
    });
  }, [routeId, throttleMs]);
  return routeId && state?.routeId === routeId ? state : null;
}
