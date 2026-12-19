"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { popularRoutes } from "@/data/content";
import { asset } from "@/lib/asset";
import { cedis, searchHref, todayISO } from "@/lib/journey";
import { fareFor, routeById } from "@/lib/routes";
import { Reveal } from "@/components/ui/Reveal";

const AUTOPLAY_MS = 4500;

export function PopularRoutes() {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const holdUntil = useRef(0);
  const reduce = useReducedMotion();

  const cards = () => Array.from(track.current?.children ?? []) as HTMLElement[];

  const goTo = useCallback((i: number, smooth = true) => {
    const el = track.current;
    const list = cards();
    if (!el || !list.length) return;
    const n = (i + list.length) % list.length;
    const maxScroll = el.scrollWidth - el.clientWidth;
    el.scrollTo({ left: Math.min(list[n].offsetLeft - list[0].offsetLeft, maxScroll), behavior: smooth && !reduce ? "smooth" : "auto" });
  }, [reduce]);

  // Active dot follows scroll position.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const onScroll = () => {
      const list = cards();
      if (!list.length) return;
      const atEnd = el.scrollLeft >= el.scrollWidth - el.clientWidth - 4;
      if (atEnd) return setIndex(list.length - 1);
      const x = el.scrollLeft + list[0].offsetLeft;
      let best = 0;
      list.forEach((c, i) => {
        if (Math.abs(c.offsetLeft - x) < Math.abs(list[best].offsetLeft - x)) best = i;
      });
      setIndex(best);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (paused || !inView || reduce) return;
    const t = window.setInterval(() => {
      if (Date.now() < holdUntil.current || document.hidden) return;
      goTo(index + 1);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(t);
  }, [paused, inView, reduce, index, goTo]);

  return (
    <section id="routes" aria-labelledby="routes-title" className="pt-14 pb-16 sm:pt-[71px] sm:pb-[119px]">
      <div className="container-x">
        <Reveal className="mb-6 flex items-center justify-between gap-4 sm:mb-[28px]">
          <h2 id="routes-title" className="text-[26px] leading-tight font-semibold tracking-[-0.02em] text-metro sm:text-[32px]">
            Popular routes
          </h2>
          <Link href="/routes/" className="group inline-flex items-center gap-2.5 pr-1.5 text-[15px] font-semibold tracking-[-0.014em] text-[#7f7f7f] hover:text-navy sm:text-[17px]">
            View all routes
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset("/figma/chevron-small-grey.svg")} alt="" width={5.83} height={11.67} className="transition group-hover:translate-x-0.5" />
          </Link>
        </Reveal>
      </div>
      <div
        className="container-x"
        onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setPaused(false)}
        onTouchStart={() => (holdUntil.current = Date.now() + 8000)}
      >
        <div
          ref={track}
          role="region"
          aria-roledescription="carousel"
          aria-label="Popular routes"
          className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-2 md:-mx-8 md:scroll-px-8 md:px-8 lg:mx-0 lg:scroll-px-0 lg:gap-6 lg:px-0 lg:pt-[40px]"
        >
          {popularRoutes.map((p, i) => {
            const r = routeById(p.routeId)!;
            const href = searchHref({ area: p.area, from: p.from, to: p.to, date: todayISO(), passengers: 1 });
            return (
              <article
                key={p.routeId + p.from}
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${popularRoutes.length}: ${p.from} to ${p.to}`}
                className="group relative isolate flex aspect-[340/480] w-[78%] shrink-0 snap-start flex-col justify-end overflow-hidden rounded-[20px] bg-black px-6 pt-6 pb-7 text-white sm:w-[46%] lg:w-[340px]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={asset(p.image)}
                  alt={p.imageAlt}
                  loading="lazy"
                  className="absolute inset-0 -z-20 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(9_14_27/0.05)_30%,rgb(9_14_27/0.55)_58%,rgb(6_10_20/0.95)_100%)]" aria-hidden />
                <span className="absolute top-5 left-5 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-navy">
                  {p.label} · MMT {r.id}
                </span>
                <p className="text-[16px] font-semibold text-[#f0f0f0]">{cedis(fareFor(r, p.from, p.to))} per rider</p>
                <p className="text-[21px] leading-tight font-semibold tracking-[-0.02em] sm:text-[22px]">
                  {p.from} → {p.to}
                </p>
                <Link
                  href={href}
                  className="mt-4 inline-flex w-fit items-center rounded-full border-[1.5px] border-white px-[22px] py-3 text-[16px] font-medium transition hover:bg-white hover:text-navy"
                >
                  Book Ride
                </Link>
              </article>
            );
          })}
        </div>
        <div className="mt-6 flex justify-center gap-2" role="group" aria-label="Choose a route slide">
          {popularRoutes.map((p, i) => (
            <button
              key={p.routeId + p.from}
              type="button"
              aria-label={`Show ${p.from} to ${p.to}`}
              aria-current={i === index}
              onClick={() => {
                holdUntil.current = Date.now() + 8000;
                goTo(i);
              }}
              className="grid h-6 place-items-center"
            >
              <span className={`block h-1.5 rounded-full transition-all duration-300 ${i === index ? "w-6 bg-orange" : "w-1.5 bg-navy/20 hover:bg-navy/40"}`} />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
