import { asset } from "@/lib/asset";
import { Reveal } from "@/components/ui/Reveal";

/** Figma "How MMT Go works" (16:1825) plus the bus photograph (30:1006). */
const steps = [
  { icon: "how-search", title: "1. Find your route", text: "Choose your area, boarding stop and drop-off stop. Add up to six adults." },
  { icon: "how-calendar", title: "2. Pick a departure", text: "Compare times and fares in Ghana cedis. For a round trip, choose your return bus too." },
  { icon: "how-ticket", title: "3. Save your ticket", text: "Open My Trips to track your bus and save your QR ticket on your phone." },
];

/* eslint-disable @next/next/no-img-element */
export function HowItWorks() {
  return (
    <section id="services" aria-labelledby="how-title" className="container-x pt-16 pb-12 sm:pt-[137px] sm:pb-[44px]">
      <Reveal>
        <h2 id="how-title" className="text-[28px] leading-tight font-bold tracking-[-0.03em] text-navy sm:text-[36px]">
          How MMT Go works
        </h2>
      </Reveal>
      <ol className="mt-8 grid gap-5 sm:mt-[36px] md:grid-cols-3 md:gap-6 xl:gap-[57.6px]">
        {steps.map((s, i) => (
          <Reveal key={s.title} delay={i * 0.08}>
            <li className="flex h-full list-none flex-col rounded-[12px] bg-[#f7f7f7] p-6 sm:p-[32px]">
              <img src={asset(`/figma/${s.icon}.svg`)} alt="" width={52} height={52} className="mb-[3px]" />
              <h3 className="pt-4 text-[22px] leading-tight font-bold tracking-[-0.027em] text-ink sm:text-[clamp(21px,1.8vw,25.9px)]">{s.title}</h3>
              <p className="pt-2.5 pb-[18px] text-[16px] leading-[24.8px] tracking-[-0.02em] text-slate">{s.text}</p>
            </li>
          </Reveal>
        ))}
      </ol>
      <Reveal className="mt-8 sm:mt-[30px]">
        <div className="relative aspect-[1244/700] overflow-hidden rounded-[12px] sm:aspect-[1244/527]">
          <img
            src={asset("/stories/mmt-bus-road.jpg")}
            alt="An orange and white MMT Go bus on a coastal road lined with palm trees"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover object-[60%_60%] lg:inset-auto lg:top-[-16.36%] lg:left-[-45.59%] lg:h-[116.13%] lg:w-[147.59%] lg:max-w-none"
          />
        </div>
      </Reveal>
    </section>
  );
}
