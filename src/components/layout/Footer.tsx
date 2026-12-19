"use client";

import Link from "next/link";
import { useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { Dialog } from "@/components/ui/Dialog";
import { useToast } from "@/components/ui/Toast";
import { photoCredits } from "@/data/content";

const social = [
  { name: "Facebook", path: "M14 8h3V4h-3c-2.8 0-4.5 1.8-4.5 4.7V11H7v4h2.5v9h4v-9h3l.5-4h-3.5V9c0-.6.4-1 1-1z" },
  { name: "Instagram", path: "M12 7.4a4.6 4.6 0 1 0 0 9.2 4.6 4.6 0 0 0 0-9.2zm0 7.6a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm4.8-8.9a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2zM12 3.5c-2.3 0-2.6 0-3.5.1-3 .1-4.7 1.8-4.8 4.8C3.6 9.4 3.6 9.7 3.6 12s0 2.6.1 3.5c.1 3 1.8 4.7 4.8 4.8.9.1 1.2.1 3.5.1s2.6 0 3.5-.1c3-.1 4.7-1.8 4.8-4.8.1-.9.1-1.2.1-3.5s0-2.6-.1-3.5c-.1-3-1.8-4.7-4.8-4.8-.9-.1-1.2-.1-3.5-.1z" },
  { name: "X", path: "M17.8 3h3.1l-6.8 7.7 8 10.6h-6.3l-4.9-6.4-5.6 6.4H2.2l7.2-8.3L1.8 3h6.4l4.4 5.9L17.8 3zm-1.1 16.4h1.7L7.3 4.7H5.5l11.2 14.7z" },
  { name: "TikTok", path: "M16.6 3c.4 2.3 1.9 3.8 4.2 4v3.1c-1.5.1-2.9-.4-4.2-1.2v6.1c0 4.5-4.9 7.3-8.8 5-3.9-2.3-3.7-8.4.6-9.9.8-.3 1.7-.4 2.6-.3v3.3c-.4-.1-.9-.1-1.3 0-2 .6-2.4 3.4-.6 4.5 1.6 1 3.7-.1 3.8-2V3h3.7z" },
];

export function Footer() {
  const toast = useToast();
  const [credits, setCredits] = useState(false);
  const year = new Date().getFullYear();
  const col = "space-y-3 text-[15px] text-white/70";
  const link = "transition hover:text-white";
  return (
    <footer id="contact" className="bg-navy-950 text-white">
      <div className="container-x grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr] lg:py-20">
        <div className="max-w-sm">
          <Logo variant="white" className="h-9" />
          <p className="mt-5 text-[15px] leading-relaxed text-white/65">
            City buses you can book and track across Greater Accra: Tema, Accra, Madina, Adenta, Legon and Kasoa.
          </p>
          <div className="mt-6 space-y-1 text-[15px]">
            <p className="text-white/50">Customer care, 6 am to 10 pm daily</p>
            <a className="block font-semibold hover:text-orange" href="tel:+233302000000">
              +233 30 200 0000
            </a>
            <a className="block font-semibold hover:text-orange" href="mailto:help@mmtgo.example">
              help@mmtgo.example
            </a>
          </div>
        </div>
        <div>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-[0.12em] text-white/45">Plan your trip</h2>
          <ul className={col}>
            <li><Link className={link} href="/#book">Book a ride</Link></li>
            <li><Link className={link} href="/routes/">All routes</Link></li>
            <li><Link className={link} href="/track/">Track your bus</Link></li>
            <li><Link className={link} href="/trips/">My Trips</Link></li>
            <li><Link className={link} href="/#download">Get the app</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-[0.12em] text-white/45">Services</h2>
          <ul className={col}>
            <li><Link className={link} href="/tips/two-day-weekend-deal/">Weekend deal</Link></li>
            <li><Link className={link} href="/#tickets">Digital tickets</Link></li>
            <li><Link className={link} href="/#services">How MMT Go works</Link></li>
            <li><Link className={link} href="/#stories">Travel tips</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-[0.12em] text-white/45">Help &amp; support</h2>
          <ul className={col}>
            <li><Link className={link} href="/#faq">FAQs</Link></li>
            <li><Link className={link} href="/privacy/">Privacy policy</Link></li>
            <li><Link className={link} href="/terms/">Terms and conditions</Link></li>
            <li><button type="button" className={link} onClick={() => setCredits(true)}>Photo credits</button></li>
          </ul>
          <div className="mt-7 flex gap-2">
            {social.map((s) => (
              <button
                key={s.name}
                type="button"
                onClick={() => toast(`MMT Go on ${s.name} launches with the app.`)}
                aria-label={`MMT Go on ${s.name}`}
                className="grid size-10 place-items-center rounded-full bg-white/[0.08] text-white/80 transition hover:bg-orange hover:text-white"
              >
                <svg viewBox="0 0 24 24" className="size-[18px]" fill="currentColor" aria-hidden>
                  <path d={s.path} />
                </svg>
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-2 py-6 text-sm text-white/45 sm:flex-row sm:justify-between">
          <p>© {year} MMT Go. All rights reserved.</p>
          <p>Prototype with sample fares, simulated payments and simulated tracking.</p>
        </div>
      </div>
      <Dialog open={credits} onClose={() => setCredits(false)} title="Photo credits">
        <p className="text-[15px] text-muted">
          Route photographs from Wikimedia Commons, resized and cropped under{" "}
          <a className="font-semibold text-navy underline" href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">
            CC BY-SA 4.0
          </a>
          .
        </p>
        <ul className="mt-5 divide-y divide-line">
          {photoCredits.map((c) => (
            <li key={c.href}>
              <a className="flex justify-between gap-4 py-3 text-[15px] hover:text-orange" href={c.href} target="_blank" rel="noreferrer">
                <span className="font-semibold">{c.title}</span>
                <span className="text-muted">{c.author} ↗</span>
              </a>
            </li>
          ))}
        </ul>
      </Dialog>
    </footer>
  );
}
