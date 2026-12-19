"use client";

import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Visually hide the title (still announced). */
  hideTitle?: boolean;
  children: ReactNode;
  size?: "sm" | "md" | "lg" | "full";
}

const widths = { sm: "max-w-md", md: "max-w-xl", lg: "max-w-3xl", full: "max-w-none" };

export function Dialog({ open, onClose, title, hideTitle, children, size = "md" }: DialogProps) {
  const id = useId();
  const panel = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    lastFocus.current = document.activeElement as HTMLElement;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>(
          'a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])',
        );
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    const t = window.setTimeout(() => panel.current?.focus(), 30);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
      window.clearTimeout(t);
      lastFocus.current?.focus?.();
    };
  }, [open, onClose]);

  if (typeof document === "undefined") return null;
  const full = size === "full";
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className={`fixed inset-0 z-[80] flex ${full ? "p-0 sm:p-4" : "items-end p-0 sm:items-center sm:p-6"} justify-center`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-navy-950/55 backdrop-blur-[2px]" onClick={onClose} aria-hidden />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby={id}
            tabIndex={-1}
            className={`relative w-full ${widths[size]} ${
              full ? "h-full sm:rounded-[24px]" : "max-h-[92dvh] rounded-t-[24px] sm:rounded-[24px]"
            } overflow-auto bg-white shadow-float outline-none`}
            initial={{ y: 28, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 20, opacity: 0, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 380, damping: 34 }}
          >
            <div className={`${full ? "absolute right-3 top-3 z-[1000]" : "sticky top-0 z-10 flex items-start justify-between gap-4 bg-white/95 px-6 pt-6 pb-3 backdrop-blur sm:px-8 sm:pt-7"}`}>
              <h2 id={id} className={hideTitle || full ? "sr-only" : "text-xl font-bold sm:text-2xl"}>
                {title}
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="grid size-10 shrink-0 place-items-center rounded-full bg-surface text-navy transition hover:bg-line"
                aria-label="Close"
              >
                <X className="size-5" />
              </button>
            </div>
            <div className={full ? "h-full" : "px-6 pb-7 sm:px-8 sm:pb-8"}>{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
