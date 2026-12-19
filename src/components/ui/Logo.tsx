import { asset } from "@/lib/asset";

/** Official MMT GO logo. Aspect ratio is locked to the source artwork (3166 × 745). */
export function Logo({ variant = "color", className = "h-9" }: { variant?: "color" | "white"; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={asset(variant === "white" ? "/brand/logo-white.png" : "/brand/logo.png")}
      alt="MMT Go"
      width={3166}
      height={745}
      className={`${className} w-auto select-none`}
      draggable={false}
    />
  );
}
