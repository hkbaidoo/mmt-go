"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";
import { faqs } from "@/data/content";
import { Reveal } from "@/components/ui/Reveal";

/** Figma "Help centre" (9:310): 472 / 708 two-column layout. */
export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  const id = useId();
  return (
    <section id="faq" aria-labelledby="faq-title" className="container-x pt-10 pb-16 sm:pt-[78px] sm:pb-[78px]">
      <div className="grid gap-8 lg:grid-cols-[472fr_708fr] lg:gap-[57.6px]">
        <Reveal>
          <p className="text-[12px] font-bold tracking-[0.167em] text-[#cd4111] uppercase">Help centre</p>
          <h2 id="faq-title" className="pt-[14px] text-[28px] leading-tight font-bold tracking-[-0.03em] text-ink sm:text-[36px]">
            Frequently asked questions
          </h2>
        </Reveal>
        <Reveal>
          <ul>
            {faqs.map((f, i) => {
              const isOpen = open === i;
              return (
                <li key={f.q} className="border-b border-[#dae0eb]">
                  <h3>
                    <button
                      type="button"
                      id={`${id}-q${i}`}
                      aria-expanded={isOpen}
                      aria-controls={`${id}-a${i}`}
                      onClick={() => setOpen(isOpen ? null : i)}
                      className="flex w-full items-center justify-between gap-6 py-5 text-left text-[16px] leading-[18px] font-semibold tracking-[-0.02em] text-ink hover:text-orange"
                    >
                      {f.q}
                      <span aria-hidden className={`w-[10px] shrink-0 text-center text-[16px] font-semibold ${isOpen ? "text-[#141b34]" : "text-orange"}`}>
                        {isOpen ? "–" : "+"}
                      </span>
                    </button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={`${id}-a${i}`}
                        role="region"
                        aria-labelledby={`${id}-q${i}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="pb-4 text-[16px] leading-[24.8px] tracking-[-0.02em] text-slate">{f.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
