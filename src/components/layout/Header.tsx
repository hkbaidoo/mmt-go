"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Menu, Ticket, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { isUpcoming, useBookings } from "@/lib/bookings";

export const navLinks = [
  { href: "/#book", id: "book", label: "Book" },
  { href: "/#track", id: "track", label: "Track Bus" },
  { href: "/tips/two-day-weekend-deal/", id: "deals", label: "Deals" },
  { href: "/#services", id: "services", label: "Services" },
  { href: "/#contact", id: "contact", label: "Contact" },
];

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("book");
  const [scrolled, setScrolled] = useState(false);
  const bookings = useBookings();
  const upcoming = bookings.filter((b) => isUpcoming(b)).length;
  const home = pathname === "/";

  const [lastPath, setLastPath] = useState(pathname);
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

  useEffect(() => {
    if (!home) return;
    const sections = navLinks.map((l) => document.getElementById(l.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: [0, 0.25, 0.5] },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [home]);

  return (
    <header
      className={`sticky top-0 z-[60] bg-white/90 backdrop-blur-md transition-shadow ${scrolled || open ? "shadow-[0_1px_0_rgb(18_21_49/0.08)]" : ""}`}
    >
      <div className="container-x flex h-[72px] items-center gap-6 lg:h-[84px]">
        <Link href="/" aria-label="MMT Go home" className="shrink-0">
          <Logo className="h-8 lg:h-[38px]" />
        </Link>
        <nav aria-label="Main" className="mx-auto hidden items-center gap-1 lg:flex">
          {navLinks.map((l) => {
            const isActive = home && active === l.id;
            return (
              <Link
                key={l.id}
                href={l.href}
                aria-current={isActive ? "true" : undefined}
                className={`relative rounded-full px-4 py-2 text-[15px] font-medium transition-colors ${
                  isActive ? "text-orange" : "text-navy hover:text-orange"
                }`}
              >
                {l.label}
                {isActive && (
                  <motion.span layoutId="nav-underline" className="absolute inset-x-4 -bottom-0.5 h-[2px] rounded-full bg-orange" />
                )}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <Link
            href="/trips/"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-navy px-4 text-sm font-semibold text-white transition hover:bg-navy-900 sm:px-5 lg:h-12"
          >
            <Ticket className="size-[18px]" />
            <span>My Trips</span>
            {upcoming > 0 && (
              <span className="grid h-5 min-w-5 place-items-center rounded-full bg-orange px-1 text-[11px] font-bold" aria-label={`${upcoming} upcoming`}>
                {upcoming}
              </span>
            )}
          </Link>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-full bg-surface text-navy lg:hidden"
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
            className="overflow-hidden border-t border-line bg-white lg:hidden"
          >
            <ul className="container-x py-3">
              {navLinks.map((l, i) => (
                <motion.li key={l.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i }}>
                  <Link
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between border-b border-line py-4 text-xl font-semibold tracking-tight last:border-0"
                  >
                    {l.label}
                    <span className="text-orange" aria-hidden>→</span>
                  </Link>
                </motion.li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
