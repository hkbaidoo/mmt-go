"use client";

import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/asset";
import { TrackingMap } from "@/components/map/TrackingMap";
import { Reveal } from "@/components/ui/Reveal";

/** Homepage tracking demo: Adenta line M1, rider waiting at Adenta Barrier. */
export function TrackSection() {
  const [stop, setStop] = useState("Adenta Barrier");
  const [routeId, setRouteId] = useState("M1");
  const [visible, setVisible] = useState(false);
  const holder = useRef<HTMLDivElement>(null);
  const expand = useRef<(() => void) | null>(null);

  // Mount the map (and start the demo bus) only when the section is close to view.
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
        <h2 id="track-title" className="text-[28px] leading-tight font-semibold tracking-[-0.014em] text-ink sm:text-[36px]">
          Track your bus
        </h2>
        <div className="flex items-center gap-4">
          <span className="text-xs font-medium text-muted sm:text-[13px]">Simulated tracking</span>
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
            network="adenta"
            routeId={routeId}
            stop={stop}
            demoEtaMinutes={2}
            onSelect={(s, r) => {
              setStop(s);
              setRouteId(r);
            }}
            className="h-full w-full !rounded-[26px]"
            fullscreenRef={expand}
          />
        ) : (
          <div className="h-full w-full rounded-[24px] bg-map" />
        )}
      </div>
    </section>
  );
}
