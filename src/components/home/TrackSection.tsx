"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { asset } from "@/lib/asset";
import { TrackingMap } from "@/components/map/TrackingMap";
import { Reveal } from "@/components/ui/Reveal";
import { networks } from "@/data/networks";
import { areaById, routesBetween, routesInArea } from "@/lib/routes";
import { useTripSelection } from "@/lib/selection";

/**
 * Homepage tracking map. It shows the network of the area chosen in the booking widget,
 * with the chosen pickup stop as "your stop". Tapping a stop on the map overrides it.
 */
export function TrackSection() {
  const selection = useTripSelection();
  const [visible, setVisible] = useState(false);
  const [picked, setPicked] = useState<{ key: string; stop: string; routeId: string } | null>(null);
  const holder = useRef<HTMLDivElement>(null);
  const expand = useRef<(() => void) | null>(null);

  const network = areaById(selection.area)?.network ?? "adenta";
  const key = `${selection.area}|${selection.from}|${selection.to}`;

  // Route for the selected trip: one that serves both stops, else any line in the area serving the pickup.
  const fromSelection = useMemo(() => {
    const direct = routesBetween(selection.area, selection.from, selection.to)[0];
    const serving = routesInArea(selection.area).find((r) => r.stops.includes(selection.from));
    const route = direct ?? serving ?? routesInArea(selection.area)[0];
    return { routeId: route.id, stop: route.stops.includes(selection.from) ? selection.from : route.stops[0] };
  }, [selection]);

  // A stop tapped on the map wins until the rider changes the booking widget again.
  const active = picked && picked.key === key ? picked : fromSelection;

  useEffect(() => {
    const el = holder.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setVisible(true), { rootMargin: "300px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section id="track" aria-labelledby="track-title" className="container-x">
      <Reveal className="mb-6 flex items-center justify-between gap-4 sm:mb-[27px]">
        <h2 id="track-title" className="text-h2 font-semibold text-ink">
          Track your bus
        </h2>
        <div className="flex items-center gap-4">
          <span className="hidden items-center gap-2 text-caption font-medium text-muted sm:flex" aria-live="polite">
            <i className="size-2.5 rounded-full" style={{ background: networks[network].color }} aria-hidden />
            {networks[network].name} lines · Simulated tracking
          </span>
          <button
            type="button"
            onClick={() => expand.current?.()}
            aria-label="Open the map full screen"
            className="grid h-[57px] w-[58px] place-items-center rounded-full bg-[#ebedf0] transition hover:bg-line"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset("/figma/icon-expand.svg")} alt="" width={23.3} height={23.3} />
          </button>
        </div>
      </Reveal>
      <div ref={holder} className="aspect-[4/5] w-full sm:aspect-[4/3] lg:aspect-[1243/538]">
        {visible ? (
          <TrackingMap
            key={`${network}-${fromSelection.routeId}-${fromSelection.stop}`}
            network={network}
            routeId={active.routeId}
            stop={active.stop}
            demoEtaMinutes={2}
            onSelect={(stop, routeId) => setPicked({ key, stop, routeId })}
            className="h-full w-full !rounded-[26px]"
            fullscreenRef={expand}
          />
        ) : (
          <div className="h-full w-full rounded-[26px] bg-map" />
        )}
      </div>
      <p className="mt-3 text-caption text-muted sm:hidden">{networks[network].name} lines · Simulated tracking</p>
    </section>
  );
}
