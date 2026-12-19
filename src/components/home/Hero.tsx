"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ChevronRight } from "lucide-react";
import { useRef } from "react";
import { asset } from "@/lib/asset";

/** Window glass shapes in the passenger photo (2172 × 724 image space). */
const GLASS =
  "M0 76L516 94 520 579 0 649Z M597 95 L1100 119 Q1185 124 1172 226 L1152 438 Q1149 483 1100 493 L599 569Z";
const TILE = 1740;

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 110]);
  const scale = useTransform(scrollYProgress, [0, 1], [1.02, reduce ? 1.02 : 1.1]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -40]);

  const planRide = () => {
    const el = document.getElementById("book");
    el?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    window.setTimeout(() => el?.querySelector<HTMLElement>("[role=combobox]")?.focus({ preventScroll: true }), reduce ? 0 : 500);
  };

  const words = ["Get", "Around", "the", "City", "With", "Ease"];
  return (
    <section ref={ref} aria-labelledby="hero-title" className="px-3 sm:px-5">
      <div className="relative mx-auto h-[min(640px,calc(100dvh-96px))] min-h-[520px] max-w-[1680px] overflow-hidden rounded-[24px] bg-navy-950 sm:h-[clamp(540px,48vw,720px)] sm:min-h-0">
        <motion.div className="absolute inset-0" style={{ y, scale }}>
          <svg
            className="absolute top-0 left-[50%] h-full w-auto min-w-full -translate-x-[47%] sm:-translate-x-1/2"
            style={{ aspectRatio: "2172 / 724" }}
            viewBox="0 0 2172 724"
            preserveAspectRatio="xMidYMid slice"
            role="img"
            aria-label="Two passengers smile as an MMT Go bus passes Tema Community 1 Market"
          >
            <defs>
              <clipPath id="glass">
                <path d={GLASS} />
              </clipPath>
            </defs>
            <image href={asset("/hero/passengers.jpg")} width="2172" height="724" />
            <g clipPath="url(#glass)">
              <g className="hero-drive">
                {[0, 1, 2, 3].map((i) => (
                  <image
                    key={i}
                    href={asset("/hero/community-1-market.jpg")}
                    x={-10 + i * TILE}
                    y="34"
                    width={TILE}
                    height="580"
                    transform={i % 2 ? `translate(${(-10 + i * TILE) * 2 + TILE} 0) scale(-1 1)` : undefined}
                    preserveAspectRatio="xMidYMid slice"
                  />
                ))}
              </g>
              <rect width="1200" height="724" fill="#cfe4f7" opacity="0.08" />
            </g>
          </svg>
        </motion.div>
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgb(8 18 40 / 0.92) 0%, rgb(10 22 46 / 0.78) 26%, rgb(12 24 52 / 0.32) 52%, rgb(12 24 52 / 0) 70%), linear-gradient(0deg, rgb(8 14 32 / 0.55) 0%, rgb(8 14 32 / 0) 34%)",
          }}
          aria-hidden
        />
        <div className="absolute inset-0 sm:hidden" style={{ background: "linear-gradient(0deg, rgb(8 16 36 / 0.96) 0%, rgb(8 16 36 / 0.82) 38%, rgb(8 16 36 / 0) 70%)" }} aria-hidden />

        <motion.div style={{ y: textY }} className="relative flex h-full flex-col justify-end px-6 pb-24 sm:justify-center sm:px-12 sm:pb-16 lg:px-[88px]">
          <h1 id="hero-title" className="max-w-[560px] text-[40px] leading-[1.02] font-bold tracking-[-0.045em] text-white sm:text-[56px] lg:text-[68px]">
            {words.map((w, i) => (
              <motion.span
                key={i}
                className="mr-[0.24em] inline-block"
                initial={{ opacity: 0, y: 26 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.08 + i * 0.06, ease: [0.22, 1, 0.36, 1] }}
              >
                {w}
                {i === 2 && <br className="hidden sm:block" />}
              </motion.span>
            ))}
          </h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="mt-5 max-w-[460px] text-[17px] leading-[1.45] text-white/90 sm:text-[22px]"
          >
            Find your stop, book your ride and track your bus with MMT Go.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.62 }}>
            <button
              type="button"
              onClick={planRide}
              className="group mt-8 inline-flex h-[54px] items-center gap-3 rounded-full bg-orange pr-2.5 pl-6 text-[14px] font-bold tracking-[0.1em] text-white uppercase shadow-[0_10px_30px_-8px_rgb(241_90_36/0.8)] transition hover:bg-orange-600"
            >
              Plan your ride
              <span className="grid size-8 place-items-center rounded-full bg-white/18 transition group-hover:translate-x-0.5">
                <ChevronRight className="size-4" />
              </span>
            </button>
          </motion.div>
        </motion.div>

        <div className="absolute top-7 right-7 hidden items-center gap-3 rounded-full bg-black/25 px-4 py-2 text-[13px] font-medium text-white/90 backdrop-blur-sm sm:flex lg:top-9 lg:right-10">
          <span className="relative h-[2px] w-24 overflow-hidden rounded-full bg-white/30">
            <span className="hero-progress absolute inset-y-0 left-0 w-full origin-left bg-orange" />
          </span>
          Now passing Tema Community 1
        </div>
      </div>
      <style>{`
        .hero-drive { transform-box: fill-box; animation: drive 80s linear infinite reverse; }
        .hero-progress { animation: progress 6s ease-in-out infinite; }
        @keyframes progress { 0% { transform: scaleX(0); } 70%, 100% { transform: scaleX(1); opacity: 0.0; } 60% { opacity: 1; } }
      `}</style>
    </section>
  );
}
