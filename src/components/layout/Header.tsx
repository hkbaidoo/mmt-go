"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { asset } from "@/lib/asset";
import { isUpcoming, useBookings } from "@/lib/bookings";

interface NavItem {
  href: string;
  label: string;
  hint: string;
}
interface NavGroup {
  id: string;
  label: string;
  items: NavItem[];
  /** Paths/anchors that mark this group as current. */
  match: (path: string) => boolean;
}

/** Figma header (29:396): four dropdown groups. */
export const navGroups: NavGroup[] = [
  {
    id: "book",
    label: "Book your trip",
    match: (p) => p === "/" || p.startsWith("/book") || p.startsWith("/routes") || p.startsWith("/track"),
    items: [
      { href: "/#book", label: "Book a ride", hint: "Search buses across Greater Accra" },
      { href: "/routes/", label: "All routes", hint: "Every line, stop and fare" },
      { href: "/#track", label: "Track your bus", hint: "Live bus position and arrival time" },
      { href: "/trips/", label: "My Trips", hint: "Your tickets on this device" },
    ],
  },
  {
    id: "passes",
    label: "Passes",
    match: (p) => p.startsWith("/scan"),
    items: [
      { href: "/scan/", label: "Digital tickets", hint: "Scan or upload a QR ticket" },
      { href: "/tips/two-day-weekend-deal/", label: "Two-day weekend deal", hint: "Unlimited weekend rides · coming soon" },
    ],
  },
  {
    id: "deals",
    label: "Rewards & Deals",
    match: (p) => p.startsWith("/tips"),
    items: [
      { href: "/tips/two-day-weekend-deal/", label: "Weekend deal", hint: "One price for Saturday and Sunday" },
      { href: "/tips/", label: "Travel tips", hint: "Guides and local know-how" },
    ],
  },
  {
    id: "help",
    label: "Help",
    match: (p) => p.startsWith("/privacy") || p.startsWith("/terms"),
    items: [
      { href: "/#faq", label: "FAQs", hint: "Answers to common questions" },
      { href: "/#services", label: "How MMT Go works", hint: "Book in three steps" },
      { href: "/#contact", label: "Contact us", hint: "Phone, email and hours" },
    ],
  },
];

/* eslint-disable @next/next/no-img-element */
function NavMenu({ group, current }: { group: NavGroup; current: boolean }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div
      ref={root}
      className="relative"
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse") return;
        window.clearTimeout(closeTimer.current);
        setOpen(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== "mouse") return;
        closeTimer.current = window.setTimeout(() => setOpen(false), 120);
      }}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setOpen(false)}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className={`flex h-[36.5px] items-start gap-1 border-b-[1.5px] text-[17px] font-semibold tracking-[-0.014em] text-[#1d2559] transition-colors hover:text-orange ${
          current ? "border-orange" : "border-transparent"
        }`}
      >
        <span className="flex h-[35px] items-center">{group.label}</span>
        <img
          src={asset("/figma/nav-chevron.svg")}
          alt=""
          width={24}
          height={35}
          className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            id={id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.16 }}
            className="absolute top-full left-1/2 z-50 w-[300px] -translate-x-1/2 pt-3"
          >
            <ul className="rounded-2xl border border-line bg-white p-2 shadow-float">
              {group.items.map((it) => (
                <li key={it.href + it.label}>
                  <Link href={it.href} onClick={() => setOpen(false)} className="block rounded-xl px-4 py-3 transition hover:bg-surface">
                    <span className="block text-[15px] font-semibold text-navy">{it.label}</span>
                    <span className="mt-0.5 block text-[13px] text-muted">{it.hint}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>("book");
  const [scrolled, setScrolled] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  const bookings = useBookings();
  const upcoming = bookings.filter((b) => isUpcoming(b)).length;

  if (lastPath !== pathname) {
    // Close the mobile menu after navigating.
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`sticky top-0 z-[60] bg-white/95 backdrop-blur-md transition-shadow ${scrolled || open ? "shadow-[0_1px_0_rgb(18_21_49/0.08)]" : ""}`}>
      <div
        className={`mx-auto flex max-w-[1680px] items-center justify-between gap-6 px-5 transition-[height] duration-300 sm:px-8 min-[1440px]:px-[54.5px] ${
          scrolled ? "h-[72px] lg:h-[84px]" : "h-[72px] lg:h-[120px]"
        }`}
      >
        <Link href="/" aria-label="MMT Go home" className="shrink-0">
          <Logo className="h-8 lg:h-[43.6px]" />
        </Link>
        <nav aria-label="Main" className="hidden items-start gap-[36px] lg:flex">
          {navGroups.map((g) => (
            <NavMenu key={g.id} group={g} current={g.match(pathname)} />
          ))}
        </nav>
        <div className="flex items-center gap-[11px]">
          <Link
            href="/trips/"
            className="inline-flex h-[47px] items-center gap-[10px] rounded-full bg-[#1d2559] px-[18px] text-[15px] font-semibold tracking-[-0.016em] text-white transition hover:bg-navy-900 sm:px-[21px]"
          >
            <img src={asset("/figma/icon-ticket.svg")} alt="" width={21} height={21} />
            <span>My Trips</span>
            {upcoming > 0 && (
              <span className="grid h-5 min-w-5 place-items-center rounded-full bg-orange px-1 text-[11px] font-bold" aria-label={`${upcoming} upcoming`}>
                {upcoming}
              </span>
            )}
          </Link>
          <Link
            href="/trips/"
            aria-label="Your account: trips and tickets saved on this device"
            className="hidden size-[50px] place-items-center rounded-full bg-[#f2f2f2] transition hover:bg-line sm:grid"
          >
            <img src={asset("/figma/icon-user-02.svg")} alt="" width={23.3} height={23.3} />
          </Link>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-full bg-[#f2f2f2] text-navy lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-menu"
            aria-label="Main"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="max-h-[calc(100dvh-72px)] overflow-auto border-t border-line bg-white lg:hidden"
          >
            <ul className="container-x py-2">
              {navGroups.map((g) => {
                const isOpen = expanded === g.id;
                return (
                  <li key={g.id} className="border-b border-line last:border-0">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setExpanded(isOpen ? null : g.id)}
                      className="flex w-full items-center justify-between py-4 text-left text-lg font-semibold text-[#1d2559]"
                    >
                      {g.label}
                      <img src={asset("/figma/nav-chevron.svg")} alt="" width={24} height={35} className={`transition-transform ${isOpen ? "rotate-180" : ""}`} />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.ul initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                          {g.items.map((it) => (
                            <li key={it.href + it.label}>
                              <Link href={it.href} onClick={() => setOpen(false)} className="block pb-4 pl-3">
                                <span className="block font-semibold text-navy">{it.label}</span>
                                <span className="block text-sm text-muted">{it.hint}</span>
                              </Link>
                            </li>
                          ))}
                        </motion.ul>
                      )}
                    </AnimatePresence>
                  </li>
                );
              })}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
