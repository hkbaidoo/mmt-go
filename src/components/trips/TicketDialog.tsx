"use client";

import Link from "next/link";
import { Download, MapPin } from "lucide-react";
import { Dialog } from "@/components/ui/Dialog";
import { QrImage } from "@/components/tickets/QrImage";
import { buttonClass } from "@/components/ui/Button";
import { paymentLabels, type Booking } from "@/lib/bookings";
import { cedis, formatDate } from "@/lib/journey";
import { downloadTicket, encodeTicket, ticketFromBooking } from "@/lib/ticket";

export function TicketDialog({ booking, onClose }: { booking: Booking | null; onClose: () => void }) {
  return (
    <Dialog open={!!booking} onClose={onClose} title="Your ticket" size="sm">
      {booking && (
        <div>
          <div className="rounded-[20px] bg-surface p-5 text-center">
            <QrImage text={encodeTicket(ticketFromBooking(booking))} size={220} className="mx-auto" alt={`QR ticket ${booking.ref}`} />
            <p className="mt-3 text-lg font-bold tracking-wide">{booking.ref}</p>
            {booking.status === "cancelled" && <p className="mt-1 text-sm font-semibold text-orange-600">Cancelled. This code will not scan.</p>}
          </div>
          <dl className="mt-5 space-y-3 text-[15px]">
            <div className="flex justify-between gap-4"><dt className="text-muted">Trip</dt><dd className="text-right font-semibold">{booking.from} → {booking.to}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-muted">When</dt><dd className="font-semibold">{formatDate(booking.date)} · {booking.departAt}</dd></div>
            {booking.returnLeg && (
              <div className="flex justify-between gap-4"><dt className="text-muted">Return</dt><dd className="text-right font-semibold">{booking.returnLeg.departAt} – {booking.returnLeg.arriveAt} · MMT {booking.returnLeg.routeId}</dd></div>
            )}
            <div className="flex justify-between gap-4"><dt className="text-muted">Bus</dt><dd className="font-semibold">MMT {booking.routeId}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-muted">Riders</dt><dd className="text-right font-semibold">{booking.passengers.map((p) => p.name).join(", ")}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-muted">Paid</dt><dd className="font-semibold">{cedis(booking.total)} · {paymentLabels[booking.payment]}</dd></div>
          </dl>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <button type="button" className={buttonClass("primary")} onClick={() => downloadTicket(ticketFromBooking(booking), { total: booking.total, name: booking.passengers[0]?.name, arriveAt: booking.arriveAt })}>
              <Download className="size-5" />
              Download
            </button>
            {booking.status === "confirmed" && (
              <Link href={`/track/?ref=${booking.ref}`} className={buttonClass("navy")} onClick={onClose}>
                <MapPin className="size-5" />
                Track bus
              </Link>
            )}
          </div>
        </div>
      )}
    </Dialog>
  );
}
