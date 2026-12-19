"use client";

import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus } from "lucide-react";
import { useId, useState } from "react";
import { faqs } from "@/data/content";
import { Reveal } from "@/components/ui/Reveal";

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  const id = useId();
  return (
    <section id="faq" aria-labelledby="faq-title" className="container-x py-16 sm:py-24">
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <Reveal>
          <p className="text-sm font-semibold tracking-[0.12em] text-orange uppercase">Help Centre</p>
          <h2 id="faq-title" className="mt-3 max-w-sm text-[34px] leading-[1.05] font-bold sm:text-[46px]">
            Frequently asked questions
          </h2>
        </Reveal>
        <Reveal>
          <ul className="border-t border-line">
            {faqs.map((f, i) => {
              const isOpen = open === i;
              return (
                <li key={f.q} className="border-b border-line">
                  <h3>
                    <button
                      type="button"
                      id={`${id}-q${i}`}
                      aria-expanded={isOpen}
                      aria-controls={`${id}-a${i}`}
                      onClick={() => setOpen(isOpen ? null : i)}
                      className="flex w-full items-center justify-between gap-6 py-6 text-left text-lg font-semibold tracking-[-0.01em] hover:text-orange sm:text-xl"
                    >
                      {f.q}
                      <span className="grid size-9 shrink-0 place-items-center rounded-full text-orange">
                        {isOpen ? <Minus className="size-5" /> : <Plus className="size-5" />}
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
                        <p className="max-w-[620px] pb-7 text-[16px] leading-relaxed text-metro">{f.a}</p>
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
