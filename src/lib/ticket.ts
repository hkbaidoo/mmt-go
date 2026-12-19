"use client";

import QRCode from "qrcode";
import type { Booking } from "@/lib/bookings";
import { cedis, formatDate, todayISO } from "@/lib/journey";
import { asset } from "@/lib/asset";

/** Compact, versioned payload stored in the QR code. A real system would sign this server-side. */
export interface TicketPayload {
  ref: string;
  routeId: string;
  from: string;
  to: string;
  date: string;
  departAt: string;
  riders: number;
}

const PREFIX = "MMTGO1";

export function encodeTicket(t: TicketPayload) {
  return [PREFIX, t.ref, t.routeId, t.from, t.to, t.date, t.departAt, t.riders].join("|");
}

export function decodeTicket(text: string): TicketPayload | null {
  const parts = text.trim().split("|");
  if (parts.length !== 8 || parts[0] !== PREFIX) return null;
  const [, ref, routeId, from, to, date, departAt, riders] = parts;
  if (!/^MMT-[A-Z0-9]{6}$/.test(ref) || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  return { ref, routeId, from, to, date, departAt, riders: Number(riders) || 1 };
}

export const ticketFromBooking = (b: Booking): TicketPayload => ({
  ref: b.ref,
  routeId: b.routeId,
  from: b.from,
  to: b.to,
  date: b.date,
  departAt: b.departAt,
  riders: b.passengers.length,
});

/** Sample ticket shown in the Digital tickets section, always dated today. */
export const sampleTicket = (): TicketPayload => ({
  ref: "MMT-SAMPLE",
  routeId: "M1",
  from: "Madina",
  to: "Adenta Barrier",
  date: todayISO(),
  departAt: "07:30",
  riders: 1,
});

export function qrDataUrl(text: string, size = 320) {
  return QRCode.toDataURL(text, {
    width: size,
    margin: 1,
    errorCorrectionLevel: "M",
    color: { dark: "#1E234C", light: "#FFFFFF" },
  });
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/** Draws a branded ticket PNG and triggers a download. */
export async function downloadTicket(t: TicketPayload, extra?: { total?: number; name?: string; arriveAt?: string }) {
  const W = 720;
  const H = 1080;
  const c = document.createElement("canvas");
  c.width = W * 2;
  c.height = H * 2;
  const ctx = c.getContext("2d");
  if (!ctx) return;
  ctx.scale(2, 2);
  ctx.fillStyle = "#F4F5F8";
  ctx.fillRect(0, 0, W, H);
  roundRect(ctx, 40, 40, W - 80, H - 80, 28);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();

  // next/font gives Montserrat a generated family name, so reuse the page's font stack.
  const family = getComputedStyle(document.body).fontFamily || "system-ui, sans-serif";
  const font = (w: number, s: number) => `${w} ${s}px ${family}`;
  try {
    const logo = await loadImage(asset("/brand/logo.png"));
    const lw = 170;
    ctx.drawImage(logo, 80, 80, lw, (lw * logo.height) / logo.width);
  } catch {
    /* logo optional */
  }
  ctx.fillStyle = "#4F515A";
  ctx.font = font(600, 15);
  ctx.textAlign = "right";
  ctx.fillText(`Ticket ${t.ref}`, W - 80, 105);
  ctx.textAlign = "left";

  ctx.fillStyle = "#1E234C";
  ctx.font = font(800, 38);
  ctx.fillText(t.from, 80, 200);
  ctx.fillStyle = "#F15A24";
  ctx.font = font(700, 20);
  ctx.fillText(`→  MMT ${t.routeId}`, 80, 238);
  ctx.fillStyle = "#1E234C";
  ctx.font = font(800, 38);
  ctx.fillText(t.to, 80, 290);

  const rows: [string, string][] = [
    ["Date", formatDate(t.date, { weekday: "long", day: "numeric", month: "long" })],
    ["Departs", t.departAt + (extra?.arriveAt ? `  ·  arrives ${extra.arriveAt}` : "")],
    ["Riders", String(t.riders)],
  ];
  if (extra?.name) rows.push(["Lead passenger", extra.name]);
  if (extra?.total != null) rows.push(["Total paid", cedis(extra.total)]);
  let y = 350;
  for (const [k, v] of rows) {
    ctx.fillStyle = "#6B6E78";
    ctx.font = font(500, 15);
    ctx.fillText(k, 80, y);
    ctx.fillStyle = "#1E234C";
    ctx.font = font(700, 19);
    ctx.fillText(v, 260, y);
    y += 40;
  }

  ctx.setLineDash([6, 8]);
  ctx.strokeStyle = "#D8DBE3";
  ctx.beginPath();
  ctx.moveTo(80, y + 6);
  ctx.lineTo(W - 80, y + 6);
  ctx.stroke();
  ctx.setLineDash([]);

  const qr = await loadImage(await qrDataUrl(encodeTicket(t), 600));
  const q = 340;
  ctx.drawImage(qr, (W - q) / 2, y + 40, q, q);
  ctx.fillStyle = "#4F515A";
  ctx.font = font(500, 15);
  ctx.textAlign = "center";
  ctx.fillText("Show this code to the driver when you board.", W / 2, y + q + 80);
  ctx.fillText("Demo ticket · MMT Go prototype · not valid for travel", W / 2, y + q + 104);

  const a = document.createElement("a");
  a.download = `MMT-Go-${t.ref}.png`;
  a.href = c.toDataURL("image/png");
  a.click();
}
