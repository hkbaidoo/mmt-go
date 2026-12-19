"use client";

import { useState } from "react";
import { Dialog } from "@/components/ui/Dialog";
import { Reveal } from "@/components/ui/Reveal";
import { StoreBadges } from "@/components/ui/StoreBadges";
import { PhoneMap } from "@/components/map/PhoneMap";
import { TrackingMap } from "@/components/map/TrackingMap";

export function DownloadBanner() {
  const [open, setOpen] = useState(false);
  const [sel, setSel] = useState({ stop: "Adenta Barrier", routeId: "M1" });
  return (
    <section id="download" aria-labelledby="download-title" className="container-x">
      <Reveal>
        <div
          className="relative isolate overflow-hidden rounded-[28px] text-white"
          style={{ background: "linear-gradient(239.7deg, #121212 50.26%, #112457 118.64%)" }}
        >
          <div className="grid items-center lg:min-h-[493px] lg:grid-cols-[1.05fr_1fr]">
            <div className="relative z-10 px-7 pt-12 pb-10 sm:px-12 sm:pt-16 lg:py-20 lg:pl-[104px]">
              <h2 id="download-title" className="max-w-[400px] text-[38px] leading-[1.03] font-medium tracking-[-0.03em] sm:text-[clamp(40px,4.07vw,58.6px)]">
                Download the app for free
              </h2>
              <p className="mt-5 text-lg leading-[1.25] tracking-[-0.011em] text-white sm:text-[clamp(19px,1.78vw,25.6px)]">Plan and track your trip on the Go</p>
              <div className="mt-9">
                <StoreBadges />
              </div>
            </div>

            <div className="relative h-[430px] sm:h-[480px] lg:h-full">
              {/* Orange shape behind the phone, fading into the banner. */}
              <div
                className="absolute top-[84px] left-1/2 h-[300px] w-[340px] -translate-x-1/2 rounded-[28px] sm:w-[380px] lg:top-[90px] lg:h-[360px]"
                style={{ background: "linear-gradient(180deg, #ff5a10 0%, #e8480f 35%, rgb(150 50 18 / 0.55) 70%, rgb(20 20 20 / 0) 100%)" }}
                aria-hidden
              />
              <button
                type="button"
                onClick={() => setOpen(true)}
                aria-label="Open the full Adenta tracking map"
                className="group absolute top-10 left-1/2 w-[262px] -translate-x-1/2 rounded-[46px] text-left outline-offset-8 sm:w-[286px] lg:top-[46px]"
              >
                <div className="rounded-[46px] bg-gradient-to-b from-[#3d4a4a] via-[#22292a] to-[#1b2122] p-[3px] shadow-[0_30px_60px_-20px_rgb(0_0_0/0.75)] transition-transform duration-500 group-hover:-translate-y-1.5">
                  <div className="rounded-[43px] bg-black p-[9px]">
                    <div className="relative aspect-[9/19.4] overflow-hidden rounded-[35px] bg-map">
                      <PhoneMap />
                      <div className="absolute inset-x-0 top-0 flex h-11 items-center justify-between bg-gradient-to-b from-white/90 to-white/0 px-7 text-[12px] font-semibold text-black">
                        <span>9:41</span>
                        <span className="flex items-center gap-1" aria-hidden>
                          <svg viewBox="0 0 18 12" className="h-2.5 w-4" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="5" width="3" height="7" rx="1" /><rect x="10" y="2" width="3" height="10" rx="1" /><rect x="15" y="0" width="3" height="12" rx="1" /></svg>
                          <svg viewBox="0 0 26 12" className="h-2.5 w-5"><rect x="0.5" y="0.5" width="22" height="11" rx="3" fill="none" stroke="currentColor" opacity=".5" /><rect x="2" y="2" width="17" height="8" rx="2" fill="currentColor" /><rect x="24" y="4" width="2" height="4" rx="1" fill="currentColor" opacity=".5" /></svg>
                        </span>
                      </div>
                      <div className="absolute top-2.5 left-1/2 h-[26px] w-[88px] -translate-x-1/2 rounded-full bg-black" aria-hidden />
                    </div>
                  </div>
                </div>
                <span className="absolute top-[110px] -left-[3px] h-9 w-[3px] rounded-l bg-[#2c3535]" aria-hidden />
                <span className="absolute top-[160px] -left-[3px] h-14 w-[3px] rounded-l bg-[#2c3535]" aria-hidden />
                <span className="absolute top-[140px] -right-[3px] h-20 w-[3px] rounded-r bg-[#2c3535]" aria-hidden />
              </button>
              {/* Angled foreground mask */}
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[140px]"
                style={{ background: "linear-gradient(180deg, rgb(16 17 26 / 0) 0%, rgb(16 17 26 / 0.92) 60%, #121318 100%)", clipPath: "polygon(0 38%, 100% 0, 100% 100%, 0 100%)" }}
                aria-hidden
              />
            </div>
          </div>
        </div>
      </Reveal>
      <Dialog open={open} onClose={() => setOpen(false)} title="Adenta live tracking map" size="full">
        <div className="h-[100dvh] sm:h-[calc(100dvh-32px)]">
          <TrackingMap network="adenta" routeId={sel.routeId} stop={sel.stop} onSelect={(stop, routeId) => setSel({ stop, routeId })} fill className="h-full w-full !rounded-none sm:!rounded-[24px]" />
        </div>
      </Dialog>
    </section>
  );
}
