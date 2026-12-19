import { Reveal } from "@/components/ui/Reveal";
import { StoreBadges } from "@/components/ui/StoreBadges";
import { asset } from "@/lib/asset";

/* eslint-disable @next/next/no-img-element */
/** Phone mockup from Figma (30:882): iPhone frame, light screen, status bar and the MMT Go app tile. */
function Phone() {
  return (
    <div className="relative aspect-[297.9/599.8] w-full">
      <div className="absolute top-[1.45%] right-[6.87%] bottom-[4.08%] left-[5.63%] overflow-hidden rounded-[8%/3.66%] bg-[#e9eff0]">
        <div className="absolute inset-x-0 top-[2.5%] flex items-center justify-between px-[4%]">
          <span className="w-[35%] text-center text-[11px] font-semibold text-black">9:41</span>
          <img src={asset("/figma/dynamic-island-crop.png")} alt="" className="w-[31.4%]" />
          <span className="flex w-[35%] items-center justify-center gap-[4px]">
            <img src={asset("/figma/status-cellular.svg")} alt="" width={12.5} height={7.9} />
            <img src={asset("/figma/status-wifi.svg")} alt="" width={11.1} height={8} />
            <img src={asset("/figma/status-battery.svg")} alt="" width={17.7} height={8.4} />
          </span>
        </div>
        <div className="absolute top-[39.4%] left-[28.9%] grid aspect-square w-[43%] place-items-center rounded-[23%] bg-white">
          <img src={asset("/brand/logo.png")} alt="MMT Go app" className="w-[81%]" />
        </div>
      </div>
      <img src={asset("/figma/phone-frame.png")} alt="" className="absolute inset-x-0 top-[-1.18%] h-full w-full" />
    </div>
  );
}

/** Figma "Frame 71" (30:875): 1243 × 493 dark banner with store badges and phone. */
export function DownloadBanner() {
  return (
    <section id="download" aria-labelledby="download-title" className="container-x">
      <Reveal>
        <div
          className="relative isolate overflow-hidden rounded-[28px] text-white lg:aspect-[1243/493]"
          style={{ background: "linear-gradient(239.7deg, #121212 50.26%, #112457 118.64%)" }}
        >
          <div className="relative z-10 px-7 pt-12 pb-8 sm:px-12 lg:absolute lg:inset-y-0 lg:left-[8.4%] lg:flex lg:flex-col lg:justify-center lg:px-0 lg:py-0">
            <h2 id="download-title" className="max-w-[360px] text-h1 font-semibold">
              Download the app for free
            </h2>
            <p className="mt-4 text-lead text-white/85">Plan and track your trip on the Go</p>
            <div className="mt-8">
              <StoreBadges />
            </div>
          </div>

          <div className="relative h-[380px] sm:h-[420px] lg:static lg:h-auto">
            <img
              src={asset("/figma/banner-orange.svg")}
              alt=""
              className="absolute top-[70px] left-1/2 h-[300px] w-[360px] max-w-none -translate-x-1/2 lg:top-[27%] lg:left-[54.2%] lg:h-[67.8%] lg:w-[34.3%] lg:translate-x-0"
            />
            <div className="absolute top-6 left-1/2 w-[240px] -translate-x-1/2 sm:w-[260px] lg:top-[9.5%] lg:left-[59.4%] lg:w-[23.96%] lg:translate-x-0">
              <Phone />
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
