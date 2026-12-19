"use client";

import { useEffect, useState } from "react";
import { qrDataUrl } from "@/lib/ticket";

export function QrImage({ text, size = 220, className = "", alt = "Ticket QR code" }: { text: string; size?: number; className?: string; alt?: string }) {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    qrDataUrl(text, size * 2).then((u) => live && setSrc(u));
    return () => {
      live = false;
    };
  }, [text, size]);
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} width={size} height={size} className={className} />
  ) : (
    <div style={{ width: size, height: size }} className={`animate-pulse rounded-lg bg-surface ${className}`} aria-label="Generating QR code" />
  );
}
