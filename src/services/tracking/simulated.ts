import { hashString } from "@/lib/geometry";
import { routeById, type Route } from "@/lib/routes";
import type { TrackingProvider, VehicleState } from "./types";

/** Real seconds that represent one simulated minute, so a 20-minute trip plays out in a few minutes. */
export const SIM_SECONDS_PER_MINUTE = 15;

/**
 * Simulated GPS: each route has one bus shuttling end to end.
 * Position is a pure function of time, so every view of the same route agrees.
 */
export class SimulatedTracking implements TrackingProvider {
  readonly kind = "simulated" as const;
  private starts = new Map<string, number>();
  private listeners = new Map<string, Set<(v: VehicleState) => void>>();
  private timer: number | null = null;

  private period(route: Route) {
    return 2 * route.durationMin * SIM_SECONDS_PER_MINUTE;
  }

  private start(route: Route) {
    let s = this.starts.get(route.id);
    if (s == null) {
      s = -(hashString(route.id) % 1000) / 1000 * this.period(route);
      this.starts.set(route.id, s);
    }
    return s;
  }

  getVehicle(routeId: string, at = Date.now()): VehicleState {
    const route = routeById(routeId);
    if (!route) throw new Error(`Unknown route ${routeId}`);
    const P = this.period(route);
    let p = ((at / 1000 - this.start(route)) / P) % 1;
    if (p < 0) p += 1;
    const L = route.line.length;
    const forward = p < 0.5;
    return {
      routeId,
      vehicleId: `${routeId}-01`,
      distance: forward ? p * 2 * L : (1 - p) * 2 * L,
      direction: forward ? 1 : -1,
      updatedAt: at,
    };
  }

  /**
   * Demo helper: place the bus at a distance/direction now, e.g. "2 minutes before Adenta Barrier".
   * Real providers ignore this.
   */
  place(routeId: string, distance: number, direction: 1 | -1, at = Date.now()) {
    const route = routeById(routeId);
    if (!route) return;
    const P = this.period(route);
    const L = route.line.length;
    const frac = Math.max(0, Math.min(1, distance / L));
    const p = direction === 1 ? frac / 2 : 1 - frac / 2;
    this.starts.set(routeId, at / 1000 - p * P);
    this.emit(routeId);
  }

  private emit(routeId: string) {
    const set = this.listeners.get(routeId);
    if (!set?.size) return;
    const v = this.getVehicle(routeId);
    set.forEach((l) => l(v));
  }

  subscribe(routeId: string, listener: (v: VehicleState) => void) {
    let set = this.listeners.get(routeId);
    if (!set) this.listeners.set(routeId, (set = new Set()));
    set.add(listener);
    listener(this.getVehicle(routeId));
    if (this.timer == null) {
      const tick = () => {
        this.listeners.forEach((_, id) => this.emit(id));
        this.timer = window.requestAnimationFrame(tick);
      };
      this.timer = window.requestAnimationFrame(tick);
    }
    return () => {
      set!.delete(listener);
      if (![...this.listeners.values()].some((s) => s.size) && this.timer != null) {
        window.cancelAnimationFrame(this.timer);
        this.timer = null;
      }
    };
  }
}
