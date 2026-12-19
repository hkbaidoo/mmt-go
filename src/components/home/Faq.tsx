"use client";

import { AnimatePresence, motion } from "motion/react";
import { Plus } from "lucide-react";
import { useId, useState } from "react";
import { faqs } from "@/data/content";
import { Reveal } from "@/components/ui/Reveal";

/** Centred accordion: regular-weight questions, hairline dividers, rounded-square toggles. */
export function Faq() {
  const [open, setOpen] = useState<number | null>(null);
  const id = useId();
  return (
    <section id="faq" aria-labelledby="faq-title" className="container-x py-16 sm:py-24">
      <Reveal className="mx-auto max-w-[680px] text-center">
        <p className="text-eyebrow font-bold text-[#cd4111] uppercase">Help centre</p>
        <h2 id="faq-title" className="pt-3 text-h2 font-semibold text-ink">
          Frequently asked questions
        </h2>
      </Reveal>
      <Reveal className="mx-auto mt-10 max-w-[680px] sm:mt-14">
        <ul>
          {faqs.map((f, i) => {
            const isOpen = open === i;
            return (
              <li key={f.q} className="border-b border-[#e6e8ee] last:border-b-0">
                <h3>
                  <button
                    type="button"
                    id={`${id}-q${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`${id}-a${i}`}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="group flex w-full items-center justify-between gap-6 py-6 text-left text-body font-medium text-ink sm:text-lead"
                  >
                    <span className="transition-colors group-hover:text-orange">{f.q}</span>
                    <span
                      aria-hidden
                      className={`grid size-8 shrink-0 place-items-center rounded-[9px] border transition-colors ${
                        isOpen ? "border-navy bg-navy text-white" : "border-[#e1e4ea] bg-[#f4f5f7] text-ink group-hover:border-navy/30"
                      }`}
                    >
                      <Plus className={`size-4 transition-transform duration-300 ${isOpen ? "rotate-45" : ""}`} strokeWidth={1.75} />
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
                      <p className="max-w-[600px] pb-6 text-body text-slate">{f.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
        <div className="mt-10 flex flex-col items-center gap-4 rounded-[16px] bg-[#f7f7f7] px-6 py-6 text-center sm:flex-row sm:justify-between sm:text-left">
          <div>
            <p className="text-h4 font-bold text-ink">Still need help?</p>
            <p className="mt-1 text-small text-slate">Our team answers every day from 6 am to 10 pm.</p>
          </div>
          <div className="flex gap-2">
            <a href="tel:+233302000000" className="inline-flex h-10 items-center rounded-full bg-navy px-4 text-small font-semibold text-white hover:bg-navy-900">
              Call us
            </a>
            <a href="mailto:help@mmtgo.example" className="inline-flex h-10 items-center rounded-full border border-navy/15 px-4 text-small font-semibold text-navy hover:border-navy/40">
              Email support
            </a>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
