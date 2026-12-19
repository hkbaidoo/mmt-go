"use client";

import { useEffect, useRef, useState } from "react";
import { TrackingMap } from "@/components/map/TrackingMap";
import { Reveal } from "@/components/ui/Reveal";

/** Homepage tracking demo: Adenta line M1, rider waiting at Adenta Barrier. */
export function TrackSection() {
  const [stop, setStop] = useState("Adenta Barrier");
  const [routeId, setRouteId] = useState("M1");
  const [visible, setVisible] = useState(false);
  const holder = useRef<HTMLDivElement>(null);

  // Mount the map (and start the demo bus) only when the section is close to view.
  useEffect(() => {
    const el = holder.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setVisible(true), { rootMargin: "300px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section id="track" aria-labelledby="track-title" className="container-x py-16 sm:py-24">
      <Reveal className="mb-6 flex items-end justify-between gap-4 sm:mb-8">
        <h2 id="track-title" className="text-[30px] leading-tight font-bold sm:text-[40px]">
          Track your bus
        </h2>
        <span className="pb-1.5 text-xs font-medium text-muted sm:text-[13px]">Simulated tracking</span>
      </Reveal>
      <div ref={holder} className="aspect-[4/5] w-full sm:aspect-[4/3] lg:aspect-[1240/560]">
        {visible ? (
          <TrackingMap
            network="adenta"
            routeId={routeId}
            stop={stop}
            demoEtaMinutes={2}
            onSelect={(s, r) => {
              setStop(s);
              setRouteId(r);
            }}
            className="h-full w-full"
          />
        ) : (
          <div className="h-full w-full rounded-[24px] bg-map" />
        )}
      </div>
    </section>
  );
}
