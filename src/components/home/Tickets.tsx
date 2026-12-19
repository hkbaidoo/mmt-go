"use client";

import { Camera, Download, ImageUp } from "lucide-react";
import { useMemo, useState } from "react";
import { Dialog } from "@/components/ui/Dialog";
import { Reveal } from "@/components/ui/Reveal";
import { QrImage } from "@/components/tickets/QrImage";
import { Scanner } from "@/components/tickets/Scanner";
import { downloadTicket, encodeTicket, sampleTicket } from "@/lib/ticket";
import { cedis } from "@/lib/journey";

export function Tickets() {
  const [mode, setMode] = useState<"camera" | "upload" | null>(null);
  const sample = useMemo(() => sampleTicket(), []);
  return (
    <section id="tickets" aria-labelledby="tickets-title" className="container-x py-10 sm:py-16">
      <Reveal>
        <div className="relative grid items-center gap-12 overflow-hidden rounded-[28px] bg-navy px-7 py-12 text-white sm:px-12 lg:grid-cols-[1.1fr_1fr] lg:px-[88px] lg:py-20">
          <div aria-hidden className="pointer-events-none absolute -bottom-40 -left-24 size-[420px] rounded-full border-[60px] border-white/[0.04]" />
          <div className="relative">
            <p className="text-sm font-semibold tracking-[0.12em] text-[#ffae74] uppercase">Digital tickets</p>
            <h2 id="tickets-title" className="mt-3 text-[34px] leading-[1.05] font-bold sm:text-[46px]">
              Scan your ticket
            </h2>
            <p className="mt-5 max-w-[460px] text-[17px] leading-relaxed text-white/75">
              Check any MMT Go ticket in seconds. Use your camera or upload a QR image to see the trip, the date and whether it&apos;s still valid. Try it with the sample ticket.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setMode("camera")}
                className="inline-flex h-14 items-center gap-2.5 rounded-full bg-orange px-6 font-semibold transition hover:bg-orange-600"
              >
                <Camera className="size-5" />
                Scan QR code
              </button>
              <button
                type="button"
                onClick={() => setMode("upload")}
                className="inline-flex h-14 items-center gap-2.5 rounded-full border border-white/40 px-6 font-semibold transition hover:bg-white hover:text-navy"
              >
                <ImageUp className="size-5" />
                Upload image
              </button>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[340px]">
            <div className="rounded-[24px] bg-white p-6 text-navy shadow-[0_30px_60px_-24px_rgb(0_0_0/0.6)]">
              <div className="flex items-center justify-between text-xs font-semibold text-muted">
                <span>SAMPLE TICKET</span>
                <span>MMT {sample.routeId}</span>
              </div>
              <p className="mt-3 text-xl font-bold tracking-tight">
                {sample.from} → {sample.to}
              </p>
              <p className="mt-1 text-sm text-metro">
                Today · {sample.departAt} · 1 adult · {cedis(6)}
              </p>
              <div className="relative my-5 border-t border-dashed border-line">
                <span className="absolute -top-3 -left-9 size-6 rounded-full bg-navy" />
                <span className="absolute -top-3 -right-9 size-6 rounded-full bg-navy" />
              </div>
              <QrImage text={encodeTicket(sample)} size={196} className="mx-auto" alt="Sample ticket QR code" />
              <button
                type="button"
                onClick={() => downloadTicket(sample, { total: 6, arriveAt: "07:41" })}
                className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-surface text-sm font-semibold transition hover:bg-line"
              >
                <Download className="size-4" />
                Download sample ticket
              </button>
            </div>
          </div>
        </div>
      </Reveal>
      <Dialog open={mode !== null} onClose={() => setMode(null)} title="Scan a ticket" size="sm">
        {mode && <Scanner mode={mode} onClose={() => setMode(null)} />}
      </Dialog>
    </section>
  );
}
