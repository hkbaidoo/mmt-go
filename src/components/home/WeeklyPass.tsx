"use client";

import { AnimatePresence, motion } from "motion/react";
import { BellRing, Check } from "lucide-react";
import { useEffect, useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { Reveal } from "@/components/ui/Reveal";

const KEY = "mmtgo.passNotify";
const days = ["M", "T", "W", "T", "F", "S", "S"];

export function WeeklyPass() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "form" | "done">("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      // Restore a previous sign-up after mount (localStorage is client-only).
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (window.localStorage.getItem(KEY)) setState("done");
    } catch {
      /* ignore */
    }
  }, []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    try {
      window.localStorage.setItem(KEY, email.trim());
    } catch {
      /* ignore */
    }
    setState("done");
  };

  return (
    <section id="deals" aria-labelledby="pass-title" className="container-x py-16 sm:py-24">
      <Reveal>
        <div className="grid items-center gap-12 overflow-hidden rounded-[28px] bg-surface px-7 py-12 sm:px-12 lg:grid-cols-[1fr_1fr] lg:px-[88px] lg:py-20">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold tracking-[0.08em] text-orange uppercase">
              <span className="size-1.5 rounded-full bg-orange" />
              Weekly bus pass · Coming soon
            </span>
            <h2 id="pass-title" className="mt-5 max-w-[460px] text-[34px] leading-[1.05] font-bold sm:text-[46px]">
              One pass. A whole week of rides.
            </h2>
            <p className="mt-5 max-w-[440px] text-[17px] leading-relaxed text-metro">
              Ride your regular route as often as you need from Monday to Sunday, with one tap at the door. Prices and eligible routes will be announced before launch.
            </p>
            <div className="mt-8 min-h-[56px]">
              <AnimatePresence mode="wait" initial={false}>
                {state === "idle" && (
                  <motion.button
                    key="btn"
                    type="button"
                    onClick={() => setState("form")}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="inline-flex h-14 items-center gap-2.5 rounded-full bg-navy px-7 font-semibold text-white transition hover:bg-navy-900"
                  >
                    <BellRing className="size-5" />
                    Notify me
                  </motion.button>
                )}
                {state === "form" && (
                  <motion.form
                    key="form"
                    onSubmit={submit}
                    noValidate
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="max-w-md"
                  >
                    <label htmlFor="pass-email" className="sr-only">
                      Email address
                    </label>
                    <div className="flex rounded-full border border-line bg-white p-1.5 focus-within:border-navy/40">
                      <input
                        id="pass-email"
                        type="email"
                        autoFocus
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          setError("");
                        }}
                        aria-invalid={!!error}
                        aria-describedby={error ? "pass-error" : undefined}
                        className="min-w-0 flex-1 bg-transparent px-4 text-[15px] outline-none placeholder:text-muted"
                      />
                      <button type="submit" className="h-11 rounded-full bg-orange px-5 text-[15px] font-semibold text-white hover:bg-orange-600">
                        Notify me
                      </button>
                    </div>
                    {error && (
                      <p id="pass-error" role="alert" className="mt-2 pl-4 text-sm text-orange-600">
                        {error}
                      </p>
                    )}
                  </motion.form>
                )}
                {state === "done" && (
                  <motion.p
                    key="done"
                    role="status"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="inline-flex items-center gap-3 rounded-full bg-white py-2 pr-5 pl-2 text-[15px] font-semibold"
                  >
                    <span className="grid size-10 place-items-center rounded-full bg-adenta text-white">
                      <Check className="size-5" />
                    </span>
                    You&apos;re on the list. We&apos;ll email you at launch.
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="relative flex justify-center py-4">
            <motion.div
              initial={{ rotate: -2 }}
              whileHover={{ rotate: 0, y: -4 }}
              transition={{ type: "spring", stiffness: 200, damping: 18 }}
              className="relative min-h-[250px] w-full max-w-[420px] overflow-hidden sm:aspect-[1.586] sm:min-h-0 rounded-[24px] bg-navy p-6 text-white shadow-[0_30px_60px_-24px_rgb(18_21_49/0.6)] sm:p-8"
            >
              <div className="absolute -top-16 -right-16 size-56 rounded-full bg-orange/90" aria-hidden />
              <div className="absolute -top-6 -right-28 size-56 rounded-full border-[18px] border-white/10" aria-hidden />
              <div className="relative flex h-full min-h-[202px] flex-col justify-between gap-8 sm:min-h-0">
                <div className="flex items-start justify-between">
                  <Logo variant="white" className="h-6 sm:h-7" />
                  <span className="rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold tracking-[0.1em] uppercase">7 days</span>
                </div>
                <div>
                  <p className="text-[13px] text-white/70">Weekly commuter pass</p>
                  <p className="mt-1 text-2xl font-bold tracking-tight sm:text-[28px]">Madina ⇄ Adenta Barrier</p>
                  <div className="mt-4 flex gap-1.5">
                    {days.map((d, i) => (
                      <span
                        key={i}
                        className={`grid size-7 place-items-center rounded-full text-[11px] font-bold sm:size-8 ${i < 5 ? "bg-white text-navy" : "bg-white/15 text-white"}`}
                      >
                        {d}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
