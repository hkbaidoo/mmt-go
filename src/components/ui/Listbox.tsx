"use client";

import { AnimatePresence, motion } from "motion/react";
import { Check } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

export interface Option<T extends string | number> {
  value: T;
  label: string;
  hint?: string;
}

interface ListboxProps<T extends string | number> {
  label: string;
  value: T;
  options: Option<T>[];
  onChange: (v: T) => void;
  icon?: ReactNode;
  /** Render the trigger content; defaults to small label + bold value. */
  className?: string;
  menuClassName?: string;
  align?: "left" | "right";
  disabled?: boolean;
  emptyText?: string;
  /** Custom trigger content (e.g. the tab-style area picker). */
  renderTrigger?: (current: Option<T> | undefined) => ReactNode;
}

/** Accessible select-only combobox with an animated menu (WAI-ARIA listbox pattern). */
export function Listbox<T extends string | number>({
  label,
  value,
  options,
  onChange,
  icon,
  className = "",
  menuClassName = "",
  align = "left",
  disabled,
  emptyText = "No options",
  renderTrigger,
}: ListboxProps<T>) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: "", at: 0 });
  const current = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  useEffect(() => {
    if (open) list.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  const openMenu = () => {
    if (disabled) return;
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen(true);
  };
  const choose = (i: number) => {
    const o = options[i];
    if (!o) return;
    onChange(o.value);
    setOpen(false);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        openMenu();
      }
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(options.length - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === "Home") {
      e.preventDefault();
      setActive(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActive(options.length - 1);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      choose(active);
    } else if (e.key === "Escape" || e.key === "Tab") {
      if (e.key === "Escape") e.preventDefault();
      setOpen(false);
    } else if (e.key.length === 1) {
      const now = Date.now();
      typed.current.text = (now - typed.current.at > 600 ? "" : typed.current.text) + e.key.toLowerCase();
      typed.current.at = now;
      const i = options.findIndex((o) => o.label.toLowerCase().startsWith(typed.current.text));
      if (i >= 0) setActive(i);
    }
  };

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        aria-label={`${label}: ${current?.label ?? "none"}`}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={onKey}
        className={`group flex w-full items-center gap-[13px] text-left outline-none ${className}`}
      >
        {renderTrigger ? (
          renderTrigger(current)
        ) : (
          <>
            {icon && <span className="grid shrink-0 place-items-center">{icon}</span>}
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] leading-4 tracking-[-0.006em] text-metro">{label}</span>
              <span className="mt-1.5 block truncate text-[16.5px] leading-5 font-bold tracking-[-0.023em] text-navy">{current?.label ?? "Select"}</span>
            </span>
          </>
        )}
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            ref={list}
            id={`${id}-list`}
            role="listbox"
            aria-label={label}
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className={`absolute top-[calc(100%+10px)] z-50 max-h-80 min-w-full overflow-auto rounded-2xl border border-line bg-white p-1.5 shadow-float ${
              align === "right" ? "right-0" : "left-0"
            } ${menuClassName}`}
          >
            {options.length === 0 && <li className="px-3 py-2.5 text-sm text-muted">{emptyText}</li>}
            {options.map((o, i) => {
              const selected = o.value === value;
              return (
                <li
                  key={String(o.value)}
                  id={`${id}-${i}`}
                  data-index={i}
                  role="option"
                  aria-selected={selected}
                  onPointerEnter={() => setActive(i)}
                  onClick={() => choose(i)}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] ${
                    i === active ? "bg-surface" : ""
                  } ${selected ? "font-semibold text-navy" : "text-navy/85"}`}
                >
                  <span className="flex-1 whitespace-nowrap">
                    {o.label}
                    {o.hint && <span className="ml-2 text-xs font-medium text-muted">{o.hint}</span>}
                  </span>
                  {selected && <Check className="size-4 text-orange" />}
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
