"use client";

import { AnimatePresence, motion } from "motion/react";
import { Maximize2, Minimize2, Minus, Plus } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type * as Leaflet from "leaflet";
import { MAP_HEIGHT, networks, type NetworkId } from "@/data/networks";
import { pointAlong, type Point } from "@/lib/geometry";
import { routeById, routesInNetwork } from "@/lib/routes";
import { arrivalAt, distanceBefore, simulation, tracking, useVehicle } from "@/services/tracking";
import { BUS_GLYPH, HUB_PIN, ROADS_BOUNDS, roadsSvg } from "./roads";

export interface TrackingMapProps {
  network: NetworkId;
  routeId: string;
  stop: string;
  /** Called when the rider taps a stop. Receives a route that serves it. */
  onSelect?: (stop: string, routeId: string) => void;
  /** On first mount, place the simulated bus this many minutes before `stop`. */
  demoEtaMinutes?: number;
  /** Label for the info card's first line, e.g. a booking reference. */
  caption?: string;
  className?: string;
  /** Start in an expanded layout (modal use). */
  fill?: boolean;
  /** Receives a function that toggles full screen, for controls outside the map. */
  fullscreenRef?: React.RefObject<(() => void) | null>;
}

const toLatLng = ([x, y]: Point): [number, number] => [MAP_HEIGHT - y, x];

export function TrackingMap({ network, routeId, stop, onSelect, demoEtaMinutes, caption, className = "", fill, fullscreenRef }: TrackingMapProps) {
  const wrap = useRef<HTMLDivElement>(null);
  const el = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const mapRef = useRef<Leaflet.Map | null>(null);
  const LRef = useRef<typeof Leaflet | null>(null);
  const selectedMarker = useRef<Leaflet.Marker | null>(null);
  const busMarkers = useRef<Map<string, Leaflet.Marker>>(new Map());
  const selectRef = useRef(onSelect);
  const trackedRef = useRef(routeId);
  const [ready, setReady] = useState(false);
  const [fullscreen, setFullscreen] = useState<"off" | "native" | "css">("off");
  const route = routeById(routeId)!;
  const vehicle = useVehicle(routeId);
  const arrival = vehicle ? arrivalAt(route, vehicle, stop) : null;

  useEffect(() => {
    selectRef.current = onSelect;
  }, [onSelect]);

  // Demo placement: bus a few minutes away from the chosen stop when the map first appears.
  useEffect(() => {
    if (demoEtaMinutes == null) return;
    simulation.place(routeId, distanceBefore(route, stop, demoEtaMinutes), 1);
    // Only on first mount for this route.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeId]);

  const fit = useCallback((animate = false) => {
    const map = mapRef.current;
    const L = LRef.current;
    if (!map || !L || !wrap.current) return;
    const w = wrap.current.clientWidth;
    const compact = w < 900;
    const cardBox = card.current?.getBoundingClientRect();
    const cardW = cardBox?.width ?? 0;
    const cardH = cardBox?.height ?? 0;
    if (!wrap.current.clientHeight) return;
    const pts = networks[network].stops.map((s) => toLatLng(s.at));
    const bounds = L.latLngBounds(pts);
    // Clear limits from an earlier fit at a different size before refitting.
    map.setMinZoom(-6);
    map.setMaxZoom(6);
    map.fitBounds(bounds, {
      animate,
      paddingTopLeft: compact ? [64, 48] : [Math.round(cardW) + 64, 56],
      paddingBottomRight: compact ? [28, Math.round(cardH) + 40] : [84, 40],
    });
    const z = map.getZoom();
    map.setMinZoom(z - 0.75);
    map.setMaxZoom(z + 2.5);
  }, [network]);

  // Create the Leaflet map once per network.
  useEffect(() => {
    let cancelled = false;
    let resize: ResizeObserver | null = null;
    const unsubs: (() => void)[] = [];
    const buses = busMarkers.current;
    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !el.current) return;
      LRef.current = L;
      const map = L.map(el.current, {
        crs: L.CRS.Simple,
        zoomControl: false,
        attributionControl: false,
        zoomSnap: 0.25,
        zoomDelta: 0.5,
        wheelPxPerZoomLevel: 120,
        scrollWheelZoom: false,
        keyboard: true,
        maxBoundsViscosity: 0.9,
        inertia: true,
        tapHold: false,
      });
      mapRef.current = map;
      const full: Leaflet.LatLngBoundsExpression = [
        toLatLng([ROADS_BOUNDS.minX, ROADS_BOUNDS.maxY]),
        toLatLng([ROADS_BOUNDS.maxX, ROADS_BOUNDS.minY]),
      ];
      map.setMaxBounds(L.latLngBounds(full).pad(0.6));
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", `${ROADS_BOUNDS.minX} ${ROADS_BOUNDS.minY} ${ROADS_BOUNDS.maxX - ROADS_BOUNDS.minX} ${ROADS_BOUNDS.maxY - ROADS_BOUNDS.minY}`);
      svg.setAttribute("preserveAspectRatio", "none");
      svg.innerHTML = roadsSvg(network);
      L.svgOverlay(svg, full, { interactive: false }).addTo(map);

      const net = networks[network];
      const lines = routesInNetwork(network);
      // Lines: white casing then colour, the tracked route drawn last.
      const ordered = [...lines].sort((a) => (a.id === trackedRef.current ? 1 : -1));
      for (const r of ordered) {
        const ll = r.line.points.map(toLatLng);
        L.polyline(ll, { color: "#ffffff", weight: 12, opacity: 1, lineJoin: "round", lineCap: "round", interactive: false }).addTo(map);
        L.polyline(ll, { color: r.color, weight: 6.5, opacity: 1, lineJoin: "round", lineCap: "round", interactive: false }).addTo(map);
      }

      // Road names.
      for (const road of net.roads ?? []) {
        if (!road.name) continue;
        const mid = road.points[0];
        L.marker(toLatLng([mid[0], 260]), {
          interactive: false,
          keyboard: false,
          icon: L.divIcon({
            className: "",
            iconSize: [0, 0],
            html: `<span class="mmt-label is-minor" style="font-size:12px;font-weight:500;color:#5b6170;transform:translate(-50%,-50%) rotate(-90deg)">${road.name}</span>`,
          }),
        }).addTo(map);
      }

      // Stops and labels.
      for (const s of net.stops) {
        const serving = lines.filter((r) => r.stops.includes(s.name));
        const color = serving[0]?.color ?? net.color;
        const marker = L.marker(toLatLng(s.at), {
          title: s.name,
          alt: s.name,
          keyboard: true,
          riseOnHover: true,
          icon: L.divIcon({
            className: "",
            iconSize: [0, 0],
            html: s.hub
              ? `<div class="mmt-hub" style="--stop-color:${color}">${HUB_PIN(color)}</div>`
              : `<span class="mmt-stop" style="--stop-color:${color}"><i></i></span>`,
          }),
        }).addTo(map);
        const choose = () => {
          const current = routeById(trackedRef.current);
          const r = current && current.stops.includes(s.name) ? current : serving[0];
          if (r) selectRef.current?.(s.name, r.id);
        };
        marker.on("click", choose);
        const iconEl = marker.getElement();
        iconEl?.setAttribute("role", "button");
        iconEl?.setAttribute("aria-label", `Select ${s.name} as your stop`);
        iconEl?.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            choose();
          }
        });
        L.marker(toLatLng(s.at), {
          interactive: false,
          keyboard: false,
          icon: L.divIcon({
            className: "",
            iconSize: [0, 0],
            html: `<span class="mmt-label ${s.hub ? "is-hub" : "is-minor"}" data-side="${s.label}">${s.name}</span>`,
          }),
        }).addTo(map);
      }

      // Buses: one per line, the tracked one in orange.
      for (const r of lines) {
        const tracked = r.id === trackedRef.current;
        const m = L.marker([0, 0], {
          interactive: false,
          keyboard: false,
          zIndexOffset: tracked ? 2000 : 500,
          icon: L.divIcon({
            className: "",
            iconSize: [0, 0],
            html: tracked
              ? `<div class="mmt-bus" style="position:relative"><span style="width:17px;height:17px;display:block">${BUS_GLYPH}</span></div>`
              : `<div class="mmt-ghost" style="--stop-color:${r.color}"><span style="width:13px;height:13px;display:block">${BUS_GLYPH}</span></div>`,
          }),
        }).addTo(map);
        buses.set(r.id, m);
        unsubs.push(
          tracking.subscribe(r.id, (v) => {
            const { point } = pointAlong(r.line, v.distance);
            m.setLatLng(toLatLng(point));
          }),
        );
      }

      fit(false);
      resize = new ResizeObserver(() => {
        map.invalidateSize({ animate: false });
        fit(false);
      });
      resize.observe(el.current);
      setReady(true);
    })();
    return () => {
      cancelled = true;
      resize?.disconnect();
      unsubs.forEach((u) => u());
      buses.clear();
      selectedMarker.current = null;
      mapRef.current?.remove();
      mapRef.current = null;
      setReady(false);
    };
  }, [network, fit]);

  // Restyle buses when the tracked route changes.
  useEffect(() => {
    trackedRef.current = routeId;
    const L = LRef.current;
    if (!L || !ready) return;
    busMarkers.current.forEach((m, id) => {
      const r = routeById(id)!;
      const tracked = id === routeId;
      m.setZIndexOffset(tracked ? 2000 : 500);
      m.setIcon(
        L.divIcon({
          className: "",
          iconSize: [0, 0],
          html: tracked
            ? `<div class="mmt-bus" style="position:relative"><span style="width:17px;height:17px;display:block">${BUS_GLYPH}</span></div>`
            : `<div class="mmt-ghost" style="--stop-color:${r.color}"><span style="width:13px;height:13px;display:block">${BUS_GLYPH}</span></div>`,
        }),
      );
    });
  }, [routeId, ready]);

  // Selected stop marker.
  useEffect(() => {
    const L = LRef.current;
    const map = mapRef.current;
    if (!L || !map || !ready) return;
    const s = networks[network].stops.find((x) => x.name === stop);
    if (!s) return;
    const icon = L.divIcon({ className: "", iconSize: [0, 0], html: '<div class="mmt-selected"><i></i></div>' });
    if (!selectedMarker.current) {
      selectedMarker.current = L.marker(toLatLng(s.at), { icon, interactive: false, keyboard: false, zIndexOffset: 1500 }).addTo(map);
    } else selectedMarker.current.setLatLng(toLatLng(s.at));
  }, [stop, network, ready]);

  // Fullscreen handling (native API with a CSS fallback for iOS).
  useEffect(() => {
    const onChange = () => {
      if (!document.fullscreenElement && fullscreen === "native") setFullscreen("off");
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, [fullscreen]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (fullscreen === "off") map.scrollWheelZoom.disable();
    else map.scrollWheelZoom.enable();
    if (fullscreen !== "css") return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setFullscreen("off");
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [fullscreen]);

  const toggleFullscreen = async () => {
    if (fullscreen === "native") return void (await document.exitFullscreen().catch(() => setFullscreen("off")));
    if (fullscreen === "css") return setFullscreen("off");
    if (wrap.current?.requestFullscreen) {
      try {
        await wrap.current.requestFullscreen();
        setFullscreen("native");
        return;
      } catch {
        /* fall through */
      }
    }
    setFullscreen("css");
  };

  useEffect(() => {
    if (!fullscreenRef) return;
    fullscreenRef.current = () => void toggleFullscreen();
    return () => {
      fullscreenRef.current = null;
    };
  });

  const etaText = useMemo(() => {
    if (!arrival) return "Locating your bus…";
    if (arrival.arriving) return `Arriving at ${stop}`;
    return `${arrival.minutes} min to ${stop}`;
  }, [arrival, stop]);

  const isFull = fullscreen !== "off";
  return (
    <div
      ref={wrap}
      className={`${isFull ? (fullscreen === "css" ? "fixed inset-0 z-[95] rounded-none" : "rounded-none") : `${fill ? "h-full" : ""} rounded-[24px]`} relative overflow-hidden bg-map ${className}`}
    >
      <div
        ref={el}
        className="mmt-map absolute inset-0"
        role="application"
        aria-roledescription="map"
        aria-label={`${networks[network].name} bus map. Use arrow keys to pan, plus and minus to zoom, and Tab to reach stops.`}
      />

      {/* Info card */}
      <div
        ref={card}
        className="absolute bottom-3 left-3 z-[500] w-[min(calc(100%-76px),300px)] rounded-xl bg-white shadow-[0_6px_24px_-6px_rgb(18_21_49/0.28)] sm:bottom-5 sm:left-5 md:w-[clamp(262px,23%,320px)]"
      >
        <div className="flex items-center gap-4 px-4 py-2.5 text-[13px] font-medium text-navy sm:px-5 sm:py-3">
          <span className="flex items-center gap-1.5">
            <i className="size-2.5 rounded-full bg-orange" aria-hidden />
            Bus
          </span>
          <span className="flex items-center gap-1.5">
            <i className="size-2.5 rounded-full bg-navy" aria-hidden />
            Your stop
          </span>
        </div>
        <div className="border-t border-line px-4 pt-2.5 pb-3.5 sm:px-5 sm:pt-3 sm:pb-4" aria-live="polite" aria-atomic="true">
          <p className="truncate text-[13px] text-metro">
            {caption ?? `MMT ${route.id}`} · Towards {arrival?.towards ?? route.stops[route.stops.length - 1]}
          </p>
          <div className="relative mt-1 overflow-hidden">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={etaText}
                initial={{ y: 14, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -14, opacity: 0 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="text-[19px] leading-[1.2] font-bold tracking-[-0.03em] text-balance text-navy sm:text-[clamp(18px,1.55vw,22px)]"
              >
                {etaText}
              </motion.p>
            </AnimatePresence>
          </div>
          <p className="mt-1 text-[13px] leading-snug text-metro">
            {arrival
              ? arrival.arriving
                ? "Your bus is at the stop"
                : `${arrival.stopsLeft} stop${arrival.stopsLeft === 1 ? "" : "s"} left · Next stop: ${arrival.nextStop}`
              : " "}
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="absolute right-3 bottom-3 z-[500] flex flex-col gap-2 sm:right-5 sm:bottom-5">
        <MapButton label="Zoom in" onClick={() => mapRef.current?.zoomIn()}>
          <Plus className="size-[18px]" />
        </MapButton>
        <MapButton label="Zoom out" onClick={() => mapRef.current?.zoomOut()}>
          <Minus className="size-[18px]" />
        </MapButton>
        <MapButton label={isFull ? "Exit full screen" : "Expand map to full screen"} onClick={toggleFullscreen}>
          {isFull ? <Minimize2 className="size-[17px]" /> : <Maximize2 className="size-[17px]" />}
        </MapButton>
      </div>
      {!ready && <div className="absolute inset-0 grid place-items-center text-sm font-medium text-muted">Loading map…</div>}
    </div>
  );
}

function MapButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="grid size-10 place-items-center rounded-[10px] bg-white text-navy shadow-[0_2px_10px_-2px_rgb(18_21_49/0.22)] transition hover:bg-surface active:scale-95 sm:size-[38px]"
    >
      {children}
    </button>
  );
}
