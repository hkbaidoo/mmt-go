"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { asset } from "@/lib/asset";
import { BookingWidget } from "@/components/booking/BookingWidget";

/**
 * Figma "Frame 2085663336" (29:430): 1401 × 605 hero with the booking tabs and bar
 * overlapping its bottom edge by 47px.
 */
export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 90]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 1.06]);

  const planRide = () => {
    const el = document.getElementById("book");
    el?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    window.setTimeout(() => el?.querySelector<HTMLElement>("[role=combobox]")?.focus({ preventScroll: true }), reduce ? 0 : 500);
  };

  return (
    <section ref={ref} aria-labelledby="hero-title" className="px-3 sm:px-5 min-[1440px]:px-[19.5px]">
      <div className="relative mx-auto h-[600px] max-w-[1680px] overflow-hidden rounded-[24px] bg-navy-950 sm:h-[clamp(520px,42vw,680px)]">
        <motion.div className="absolute inset-0 origin-[60%_50%]" style={{ y, scale }}>
          <div className="hero-drift absolute inset-0">
            {/* Below xl: cover. From xl: Figma geometry (2077px wide box, 303px left crop at 1401px). */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={asset("/hero/passenger-view.jpg")}
              alt="Two passengers smile as their MMT Go bus passes Tema Community 1 Market"
              className="absolute inset-0 h-full w-full object-cover object-[64%_50%] sm:object-[45%_50%] xl:inset-auto xl:top-1/2 xl:left-[-21.63%] xl:aspect-[3/1] xl:h-auto xl:w-[148.25%] xl:max-w-none xl:-translate-y-1/2"
              fetchPriority="high"
            />
          </div>
        </motion.div>
        <div className="absolute inset-0 bg-black/[0.265]" aria-hidden />
        <div
          className="absolute inset-0 hidden sm:block"
          style={{
            background:
              "linear-gradient(90deg, rgb(4 34 51) 0%, rgb(5 38 55 / 0.93) 6.6%, rgb(6 39 54 / 0.737) 21.6%, rgb(6 39 54 / 0.153) 40.8%, rgb(6 39 54 / 0) 55.7%)",
          }}
          aria-hidden
        />
        <div
          className="absolute inset-0 sm:hidden"
          style={{ background: "linear-gradient(0deg, rgb(4 34 51 / 0.97) 0%, rgb(5 38 55 / 0.86) 42%, rgb(6 39 54 / 0) 72%)" }}
          aria-hidden
        />

        <div className="relative flex h-full flex-col justify-end px-6 pb-[88px] sm:px-12 sm:pb-[clamp(72px,6.8vw,98px)] lg:px-[96px]">
          <motion.h1
            id="hero-title"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.05 }}
            className="text-[38px] leading-[1.12] font-semibold tracking-[-0.025em] text-white sm:text-[clamp(40px,3.35vw,48px)] sm:leading-[1.37]"
          >
            Get Around With Ease
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.18 }}
            className="mt-3 max-w-[460px] text-[20px] leading-[1.2] font-normal tracking-[-0.02em] text-white sm:text-[clamp(22px,1.98vw,28.5px)] sm:leading-[1.167]"
          >
            Find your stop, book your ride and track your bus with MMT Go.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
            className="mt-8 sm:mt-[clamp(40px,6.6vw,95px)]"
          >
            <button
              type="button"
              onClick={planRide}
              className="group inline-flex h-[58px] w-[232px] items-center justify-center rounded-full bg-orange px-5 text-[15.5px] font-bold tracking-[0.08em] text-white uppercase transition hover:bg-orange-600 active:scale-[0.98]"
            >
              <span className="w-[171px] text-center">Plan your ride</span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset("/figma/chevron-right.svg")} alt="" width={27.24} height={27.24} className="shrink-0 transition group-hover:translate-x-0.5" />
            </button>
          </motion.div>
        </div>
      </div>
      <div id="book" className="relative z-10 mx-auto -mt-[47px] w-[calc(100%-24px)] max-w-[1259px] sm:w-[calc(100%-64px)] min-[1440px]:w-[calc(100%-144px)]">
        <BookingWidget />
      </div>
      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          .hero-drift { animation: heroDrift 28s ease-in-out infinite alternate; }
        }
        @keyframes heroDrift { from { transform: scale(1) translateX(0); } to { transform: scale(1.045) translateX(-1.2%); } }
      `}</style>
    </section>
  );
}
