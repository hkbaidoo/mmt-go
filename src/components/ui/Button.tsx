import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "navy" | "outline" | "outline-light" | "ghost" | "white";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-[background-color,color,border-color,box-shadow,transform] duration-200 active:scale-[0.98] disabled:opacity-45 disabled:active:scale-100";
const variants: Record<Variant, string> = {
  primary: "bg-orange text-white hover:bg-orange-600 shadow-[0_8px_20px_-8px_rgb(241_90_36/0.7)]",
  navy: "bg-navy text-white hover:bg-navy-900",
  outline: "border border-navy/15 text-navy hover:border-navy/40 hover:bg-navy/[0.03]",
  "outline-light": "border border-white/70 text-white hover:bg-white hover:text-navy",
  ghost: "text-navy hover:bg-navy/5",
  white: "bg-white text-navy hover:bg-white/90",
};
const sizes: Record<Size, string> = {
  sm: "h-10 px-4 text-sm",
  md: "h-12 px-5 text-[15px]",
  lg: "h-14 px-7 text-base",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", extra = "") {
  return `${base} ${variants[variant]} ${sizes[size]} ${extra}`;
}

interface Common {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
}

export function Button({ variant, size, className = "", ...rest }: Common & ComponentProps<"button">) {
  return <button type="button" className={buttonClass(variant, size, className)} {...rest} />;
}

export function ButtonLink({ variant, size, className = "", ...rest }: Common & ComponentProps<typeof Link>) {
  return <Link className={buttonClass(variant, size, className)} {...rest} />;
}
