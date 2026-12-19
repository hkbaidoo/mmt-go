"use client";

import Link from "next/link";
import { useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { Dialog } from "@/components/ui/Dialog";
import { useToast } from "@/components/ui/Toast";
import { photoCredits } from "@/data/content";

const social = [
  { name: "Facebook", path: "M14 8h3V4h-3c-2.8 0-4.5 1.8-4.5 4.7V11H7v4h2.5v9h4v-9h3l.5-4h-3.5V9c0-.6.4-1 1-1z" },
  { name: "X", path: "M17.8 3h3.1l-6.8 7.7 8 10.6h-6.3l-4.9-6.4-5.6 6.4H2.2l7.2-8.3L1.8 3h6.4l4.4 5.9L17.8 3zm-1.1 16.4h1.7L7.3 4.7H5.5l11.2 14.7z" },
  { name: "Instagram", path: "M12 7.4a4.6 4.6 0 1 0 0 9.2 4.6 4.6 0 0 0 0-9.2zm0 7.6a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm4.8-8.9a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2zM12 3.5c-2.3 0-2.6 0-3.5.1-3 .1-4.7 1.8-4.8 4.8C3.6 9.4 3.6 9.7 3.6 12s0 2.6.1 3.5c.1 3 1.8 4.7 4.8 4.8.9.1 1.2.1 3.5.1s2.6 0 3.5-.1c3-.1 4.7-1.8 4.8-4.8.1-.9.1-1.2.1-3.5s0-2.6-.1-3.5c-.1-3-1.8-4.7-4.8-4.8-.9-.1-1.2-.1-3.5-.1z" },
];

const columns: { title: string; links: { label: string; href?: string; action?: "credits" }[] }[] = [
  {
    title: "Company",
    links: [
      { label: "Home", href: "/" },
      { label: "How it works", href: "/#services" },
      { label: "Travel tips", href: "/tips/" },
      { label: "Weekend deal", href: "/tips/two-day-weekend-deal/" },
    ],
  },
  {
    title: "Services",
    links: [
      { label: "Book a ride", href: "/#book" },
      { label: "All routes", href: "/routes/" },
      { label: "Track your bus", href: "/track/" },
      { label: "Digital tickets", href: "/scan/" },
      { label: "My Trips", href: "/trips/" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "FAQ", href: "/#faq" },
      { label: "Privacy", href: "/privacy/" },
      { label: "Terms", href: "/terms/" },
      { label: "Photo credits", action: "credits" },
    ],
  },
];

/** Text that rolls up to a duplicate on hover, as in the Figma footer items. */
function Roll({ children }: { children: string }) {
  return (
    <span className="relative block h-[30px] overflow-hidden">
      <span className="block transition-transform duration-300 ease-out group-hover:-translate-y-full group-focus-visible:-translate-y-full">
        <span className="block">{children}</span>
        <span className="block text-orange" aria-hidden>
          {children}
        </span>
      </span>
    </span>
  );
}

export function Footer() {
  const toast = useToast();
  const [credits, setCredits] = useState(false);
  const year = new Date().getFullYear();
  const label = "text-[14px] leading-5 font-medium tracking-[0.02em] text-tema uppercase";
  const value = "text-[20px] leading-[30px] tracking-[-0.02em] text-white sm:text-[22px] xl:text-[24px]";
  return (
    <footer id="contact" className="bg-[#07151d] text-white">
      <div className="mx-auto max-w-[1440px] px-5 pt-20 pb-[64px] sm:px-10 sm:pt-[clamp(96px,15vw,216px)]">
        {/* Contact row */}
        <div className="grid gap-8 border-b border-white/12 pb-8 sm:grid-cols-2 sm:py-8 lg:grid-cols-4">
          <div className="space-y-2">
            <p className={label}>Email</p>
            <a className={`${value} block hover:text-orange`} href="mailto:help@mmtgo.example">
              help@mmtgo.example
            </a>
          </div>
          <div className="space-y-2">
            <p className={label}>Phone</p>
            <a className={`${value} block hover:text-orange`} href="tel:+233302000000">
              +233 30 200 0000
            </a>
          </div>
          <div className="space-y-2">
            <p className={label}>Customer care</p>
            <p className={value}>
              Every day
              <br />
              6:00 AM – 10:00 PM
            </p>
          </div>
          <div className="space-y-2">
            <p className={label}>Head office</p>
            <p className={value}>
              Accra, Greater Accra
              <br />
              Ghana
            </p>
          </div>
        </div>

        {/* Brand + links */}
        <div className="flex flex-col gap-12 pt-12 lg:flex-row lg:justify-between lg:pt-[36px]">
          <div className="max-w-[340px] lg:pr-8">
            <Logo variant="white" className="h-[39px]" />
            <p className="mt-6 text-[16px] leading-6">City buses you can book, ticket and track across Greater Accra.</p>
            <Link
              href="/#book"
              className="group relative mt-10 inline-flex h-11 items-center overflow-hidden rounded-[4px] bg-white px-5 text-[14px] font-medium tracking-[0.02em] text-[#1d2228] uppercase"
            >
              <span className="transition-transform duration-300 group-hover:-translate-y-[150%]">Book a ride</span>
              <span className="absolute inset-0 grid translate-y-full place-items-center bg-orange text-white transition-transform duration-300 group-hover:translate-y-0" aria-hidden>
                Book a ride
              </span>
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:w-[800px] lg:max-w-[60%] lg:gap-6">
            {columns.map((col) => (
              <div key={col.title}>
                <h2 className={label}>{col.title}</h2>
                <ul className="mt-8 space-y-6">
                  {col.links.map((l) => (
                    <li key={l.label} className={value}>
                      {l.href ? (
                        <Link href={l.href} className="group block w-fit">
                          <Roll>{l.label}</Roll>
                        </Link>
                      ) : (
                        <button type="button" onClick={() => setCredits(true)} className="group block w-fit text-left">
                          <Roll>{l.label}</Roll>
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-16 flex flex-col gap-4 border-t border-white/12 pt-6 pb-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-2 text-[15px] leading-6 sm:flex-row sm:items-center sm:gap-4 sm:text-[16px]">
            <p>© {year} MMT Go. All rights reserved.</p>
            <span className="hidden h-4 w-px bg-white/16 sm:block" aria-hidden />
            <p className="text-white/70">Prototype: simulated payments and tracking.</p>
          </div>
          <div className="flex gap-2">
            {social.map((s) => (
              <button
                key={s.name}
                type="button"
                onClick={() => toast(`MMT Go on ${s.name} launches with the app.`)}
                aria-label={`MMT Go on ${s.name}`}
                className="grid size-8 place-items-center rounded-full border border-white/12 bg-white/12 transition hover:bg-orange"
              >
                <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
                  <path d={s.path} />
                </svg>
              </button>
            ))}
          </div>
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
