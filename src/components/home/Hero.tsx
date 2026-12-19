"use client";

import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/asset";
import { BookingWidget } from "@/components/booking/BookingWidget";

/** The pagination in the frame (29:447) implies three slides; the first is the Figma image. */
const slides = [
  {
    src: "/hero/passenger-view.jpg",
    alt: "Two passengers smile as their MMT Go bus passes Tema Community 1 Market",
    // From xl: Figma geometry (2105px-wide box, 303.5px left crop at 1401px).
    className:
      "object-[64%_50%] sm:object-[45%_50%] xl:inset-auto xl:top-1/2 xl:left-[-21.66%] xl:aspect-[3/1] xl:h-auto xl:w-[150.25%] xl:max-w-none xl:-translate-y-1/2",
  },
  {
    src: "/stories/bus-coast.jpg",
    alt: "An MMT Go bus on the coastal road at sunrise",
    className: "object-[78%_50%] sm:object-[70%_50%]",
  },
  {
    src: "/hero/rider-buying-ticket.jpg",
    alt: "A smiling commuter buys an MMT Go ticket on his phone at an Accra bus stop",
    className: "object-[74%_50%] sm:object-[70%_40%]",
  },
];

/** Copy for each slide; the first matches the Figma hero. */
const copy = [
  {
    title: "Get Around With Ease",
    text: "Find your stop, book your ride and track your bus with MMT Go.",
    cta: "Plan your ride",
    target: "book",
  },
  {
    title: "Never Miss Your Bus",
    text: "See where your bus is right now and exactly when it reaches your stop.",
    cta: "Track your bus",
    target: "track",
  },
  {
    title: "Your Ticket, In Your Pocket",
    text: "Pay with Mobile Money in seconds and board with a QR code. No queue, no cash.",
    cta: "Book a ride",
    target: "book",
  },
];
const SLIDE_MS = 7000;

/**
 * Figma "Frame 2085663336" (29:430): 1401 × 605 hero; the booking tabs overlap its bottom edge by 28px.
 */
export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 90]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 1.06]);

  useEffect(() => {
    if (paused || reduce) return;
    const t = window.setTimeout(() => setIndex((i) => (i + 1) % slides.length), SLIDE_MS);
    return () => window.clearTimeout(t);
  }, [index, paused, reduce]);

  const planRide = (target = "book") => {
    if (target !== "book") {
      document.getElementById(target)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      return;
    }
    const el = document.getElementById("book");
    el?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    window.setTimeout(() => el?.querySelector<HTMLElement>("[role=combobox]")?.focus({ preventScroll: true }), reduce ? 0 : 500);
  };

  const slide = slides[index];
  const words = copy[index];
  return (
    <section ref={ref} aria-labelledby="hero-title" className="px-3 sm:px-5 min-[1440px]:px-[19.5px]">
      <div
        className="relative mx-auto h-[600px] max-w-[1680px] overflow-hidden rounded-[24px] bg-navy-950 sm:h-[clamp(520px,42vw,680px)]"
        aria-roledescription="carousel"
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={() => setPaused(false)}
      >
        <motion.div className="absolute inset-0 origin-[60%_50%]" style={{ y, scale }}>
          <AnimatePresence initial={false}>
            <motion.div
              key={slide.src}
              className="hero-drift absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.1, ease: "easeInOut" }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset(slide.src)} alt={slide.alt} className={`absolute inset-0 h-full w-full object-cover ${slide.className}`} fetchPriority={index === 0 ? "high" : "auto"} />
            </motion.div>
          </AnimatePresence>
        </motion.div>
        <div className="absolute inset-0 bg-black/[0.265]" aria-hidden />
        <div
          className="absolute inset-0 hidden sm:block"
          style={{
            background:
              "linear-gradient(90deg, rgb(4 34 51) 0%, rgb(5 38 55 / 0.93) 17.1%, rgb(6 39 54 / 0.737) 32%, rgb(6 39 54 / 0.153) 51.3%, rgb(6 39 54 / 0) 66.2%)",
          }}
          aria-hidden
        />
        <div
          className="absolute inset-0 sm:hidden"
          style={{ background: "linear-gradient(0deg, rgb(4 34 51 / 0.97) 0%, rgb(5 38 55 / 0.86) 42%, rgb(6 39 54 / 0) 72%)" }}
          aria-hidden
        />

        <div className="relative flex h-full flex-col justify-end px-6 pb-[76px] sm:justify-start sm:px-12 sm:pt-[clamp(110px,11.7vw,169px)] sm:pb-0 lg:px-[94px]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={index} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35 }}>
              <motion.h1
                id="hero-title"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.05 }}
                className="text-display font-semibold text-white"
                aria-live="polite"
              >
                {words.title}
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
                className="mt-3 max-w-[420px] text-lead font-normal text-white/90"
              >
                {words.text}
              </motion.p>
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.25 }}
                className="mt-7 sm:mt-[clamp(32px,3.6vw,52px)]"
              >
                <button
                  type="button"
                  onClick={() => planRide(words.target)}
                  className="group inline-flex h-[58px] min-w-[232px] items-center justify-center gap-2 rounded-full bg-orange pr-3 pl-6 text-small font-bold tracking-[0.08em] text-white uppercase transition hover:bg-orange-600 active:scale-[0.98]"
                >
                  <span className="flex-1 text-center">{words.cta}</span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={asset("/figma/chevron-right.svg")} alt="" width={27.24} height={27.24} className="shrink-0 transition group-hover:translate-x-0.5" />
                </button>
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Pagination (29:447): 8px dots, 16px active pill, 4px gap. */}
        <div className="absolute right-6 bottom-[44px] flex items-center gap-1 sm:right-[87.5px] sm:bottom-[35px]" role="group" aria-label="Hero images">
          {slides.map((s, i) => (
            <button
              key={s.src}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show image ${i + 1} of ${slides.length}`}
              aria-current={i === index}
              className="grid h-6 place-items-center"
            >
              <span
                className={`relative block h-2 overflow-hidden rounded-full transition-all duration-300 ${i === index ? "w-4 bg-white/40" : "w-2 bg-white/60 hover:bg-white"}`}
              >
                {i === index && (
                  <span
                    key={`${index}-${paused}`}
                    className="hero-progress absolute inset-0 origin-left rounded-full bg-white"
                    style={{ animationPlayState: paused || reduce ? "paused" : "running" }}
                  />
                )}
              </span>
            </button>
          ))}
        </div>
      </div>
      <div id="book" className="relative z-10 mx-auto -mt-[28px] w-[calc(100%-24px)] max-w-[1259px] sm:w-[calc(100%-64px)] min-[1440px]:w-[calc(100%-144px)]">
        <BookingWidget />
      </div>
      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          .hero-drift { animation: heroDrift 28s ease-in-out infinite alternate; }
          .hero-progress { animation: heroProgress ${SLIDE_MS}ms linear forwards; }
        }
        @keyframes heroDrift { from { scale: 1; translate: 0 0; } to { scale: 1.045; translate: -1.2% 0; } }
        @keyframes heroProgress { from { transform: scaleX(0); } to { transform: scaleX(1); } }
      `}</style>
    </section>
  );
}
