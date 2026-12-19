"use client";

import { useToast } from "@/components/ui/Toast";

function Apple() {
  return (
    <svg viewBox="0 0 24 24" className="size-7" fill="currentColor" aria-hidden>
      <path d="M16.37 12.73c-.02-2.3 1.88-3.41 1.97-3.46-1.07-1.57-2.74-1.78-3.33-1.8-1.42-.14-2.77.84-3.49.84-.72 0-1.83-.82-3.01-.8-1.55.02-2.98.9-3.78 2.29-1.61 2.8-.41 6.94 1.16 9.21.77 1.11 1.68 2.36 2.88 2.31 1.16-.05 1.6-.75 3-.75s1.8.75 3.02.72c1.25-.02 2.04-1.13 2.8-2.25.88-1.29 1.25-2.54 1.27-2.6-.03-.01-2.43-.93-2.46-3.7zM14.07 5.97c.64-.78 1.07-1.85.95-2.93-.92.04-2.04.61-2.7 1.39-.59.69-1.11 1.79-.97 2.85 1.03.08 2.07-.52 2.72-1.31z" />
    </svg>
  );
}

function Play() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" aria-hidden>
      <path fill="#00D7FE" d="M3.6 2.3 13.3 12l-9.7 9.7c-.4-.2-.6-.6-.6-1.1V3.4c0-.5.2-.9.6-1.1z" />
      <path fill="#FFCE00" d="m16.6 15.3-3.3-3.3 3.3-3.3 3.8 2.2c1 .6 1 1.6 0 2.2z" />
      <path fill="#FF3A44" d="M16.6 15.3 13.3 12l-9.7 9.7c.4.2.9.2 1.4-.1z" />
      <path fill="#00F076" d="M16.6 8.7 5 2.4c-.5-.3-1-.3-1.4-.1l9.7 9.7z" />
    </svg>
  );
}

/** App Store and Google Play badges. Native apps are not published yet, so they show a coming-soon note. */
export function StoreBadges() {
  const toast = useToast();
  const soon = (store: string) => toast(`The MMT Go app is coming soon to ${store}. Book on the web in the meantime.`);
  const cls =
    "flex h-[54px] items-center gap-2.5 rounded-[10px] border border-white/35 bg-black px-3.5 text-left text-white transition hover:border-white/80 hover:bg-white/[0.06]";
  return (
    <div className="flex flex-wrap gap-3">
      <button type="button" className={cls} onClick={() => soon("the App Store")} aria-label="Download on the App Store, coming soon">
        <Apple />
        <span className="leading-none">
          <span className="block text-[10px] font-medium">Download on the</span>
          <span className="block text-[19px] font-semibold tracking-[-0.02em]">App Store</span>
        </span>
      </button>
      <button type="button" className={cls} onClick={() => soon("Google Play")} aria-label="Get it on Google Play, coming soon">
        <Play />
        <span className="leading-none">
          <span className="block text-[10px] font-medium uppercase">Get it on</span>
          <span className="block text-[19px] font-semibold tracking-[-0.02em]">Google Play</span>
        </span>
      </button>
    </div>
  );
}
