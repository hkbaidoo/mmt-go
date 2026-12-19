"use client";

import { asset } from "@/lib/asset";
import { useToast } from "@/components/ui/Toast";

/* eslint-disable @next/next/no-img-element */
/** Figma "Store download button" instances (30:879, 30:880). Native apps aren't published yet. */
export function StoreBadges() {
  const toast = useToast();
  const soon = (store: string) => toast(`The MMT Go app is coming soon to ${store}. Book on the web in the meantime.`);
  const cls =
    "relative flex h-[57.7px] w-[173px] items-center overflow-hidden rounded-[8.65px] border-[1.44px] border-white bg-black text-left text-white transition hover:bg-white/[0.08]";
  return (
    <div className="flex flex-wrap gap-[10px]">
      <button type="button" className={cls} onClick={() => soon("the App Store")} aria-label="Download on the App Store, coming soon">
        <img src={asset("/figma/badge-apple.svg")} alt="" width={28.8} height={34.6} className="absolute top-[10px] left-[10px]" />
        <span className="absolute top-1/2 left-[50.5px] -translate-y-1/2 leading-none">
          <span className="block text-[12.5px] leading-[13px] font-medium">Download on the</span>
          <span className="block text-[24px] leading-none font-medium tracking-[-0.03em]">App Store</span>
        </span>
      </button>
      <button type="button" className={cls} onClick={() => soon("Google Play")} aria-label="Get it on Google Play, coming soon">
        <img src={asset("/figma/badge-playstore.svg")} alt="" width={30.3} height={34.6} className="absolute top-[10px] left-[10px]" />
        <span className="absolute top-[5.8px] left-[50.5px] flex flex-col gap-[4.3px]">
          <span className="block text-[13.5px] leading-none uppercase">Get it on</span>
          <img src={asset("/figma/badge-googleplay-wordmark.svg")} alt="" width={106.7} height={21.6} className="-scale-y-100" />
        </span>
      </button>
    </div>
  );
}
