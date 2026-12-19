/**
 * Tracking contracts. The UI only depends on these types, so the simulated provider can be
 * swapped for a real GPS feed (WebSocket, SSE or polling) without touching components.
 */
export interface VehicleState {
  routeId: string;
  vehicleId: string;
  /** Distance travelled along the route polyline, in map units. */
  distance: number;
  /** 1 = travelling towards the last stop, -1 = towards the first stop. */
  direction: 1 | -1;
  /** Epoch milliseconds of this reading. */
  updatedAt: number;
}

export interface TrackingProvider {
  readonly kind: "simulated" | "live";
  /** Latest known state for the route's tracked vehicle. */
  getVehicle(routeId: string, at?: number): VehicleState;
  /** Push updates to `listener` until the returned function is called. */
  subscribe(routeId: string, listener: (v: VehicleState) => void): () => void;
}

export interface Arrival {
  /** Whole minutes until the vehicle reaches the stop (0 = arriving now). */
  minutes: number;
  stopsLeft: number;
  nextStop: string;
  towards: string;
  arriving: boolean;
}
