"use client";

import Link from "next/link";
import { Bus, CalendarDays, ImageUp, MapPin, QrCode, ScanLine, Ticket, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { Dialog } from "@/components/ui/Dialog";
import { buttonClass } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { cancelBooking, departureDate, isUpcoming, useBookings, type Booking } from "@/lib/bookings";
import { cedis, formatDate } from "@/lib/journey";
import { routeById } from "@/lib/routes";
import { TicketDialog } from "./TicketDialog";
import { Scanner } from "@/components/tickets/Scanner";

type Tab = "upcoming" | "past" | "cancelled";

export function TripsView() {
  const bookings = useBookings();
  const toast = useToast();
  const [tab, setTab] = useState<Tab>("upcoming");
  const [ticket, setTicket] = useState<Booking | null>(null);
  const [cancelling, setCancelling] = useState<Booking | null>(null);
  const [scan, setScan] = useState<"camera" | "upload" | null>(null);
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);

  const groups: Record<Tab, Booking[]> = {
    upcoming: bookings.filter((b) => isUpcoming(b)).sort((a, b) => +departureDate(a) - +departureDate(b)),
    past: bookings.filter((b) => b.status === "confirmed" && !isUpcoming(b)),
    cancelled: bookings.filter((b) => b.status === "cancelled"),
  };
  const list = groups[tab];

  return (
    <div className="container-x py-10 sm:py-16">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[34px] font-bold sm:text-[46px]">My Trips</h1>
          <p className="mt-2 text-metro">Tickets are saved on this device. Open one to show your QR code or track your bus.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={buttonClass("outline")} onClick={() => setScan("camera")}>
            <ScanLine className="size-4" />
            Scan QR
          </button>
          <button type="button" className={buttonClass("outline")} onClick={() => setScan("upload")}>
            <ImageUp className="size-4" />
            Upload QR image
          </button>
          <Link href="/#book" className={buttonClass("primary")}>Book a ride</Link>
        </div>
      </div>

      <div className="mt-8 flex gap-1 rounded-full bg-surface p-1 sm:w-fit" role="tablist" aria-label="Trips">
        {(["upcoming", "past", "cancelled"] as Tab[]).map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`h-11 flex-1 rounded-full px-5 text-sm font-semibold capitalize transition sm:flex-none ${tab === t ? "bg-white text-navy shadow-sm" : "text-muted hover:text-navy"}`}
          >
            {t}
            {mounted && groups[t].length > 0 && <span className="ml-1.5 text-muted">{groups[t].length}</span>}
          </button>
        ))}
      </div>

      <div className="mt-6" role="tabpanel">
        {!mounted ? (
          <div className="h-40 animate-pulse rounded-[24px] bg-surface" />
        ) : list.length === 0 ? (
          <div className="rounded-[24px] border border-dashed border-line px-6 py-16 text-center">
            <Ticket className="mx-auto size-10 text-orange" strokeWidth={1.6} />
            <h2 className="mt-4 text-xl font-bold">{tab === "upcoming" ? "No upcoming trips" : tab === "past" ? "No past trips yet" : "No cancelled trips"}</h2>
            <p className="mx-auto mt-2 max-w-sm text-metro">
              {tab === "upcoming" ? "Book a ride and your QR ticket will appear here." : "Trips you take or cancel will show up here."}
            </p>
            {tab === "upcoming" && (
              <Link href="/#book" className={`${buttonClass("primary")} mt-6`}>
                Plan a ride
              </Link>
            )}
          </div>
        ) : (
          <ul className="grid gap-4 lg:grid-cols-2">
            {list.map((b) => {
              const r = routeById(b.routeId);
              return (
                <li key={b.ref} className="rounded-[24px] border border-line bg-white p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="flex items-center gap-2 text-sm font-semibold text-muted">
                        <span className="size-2.5 rounded-full" style={{ background: r?.color }} />
                        MMT {b.routeId} · {b.ref}
                      </p>
                      <p className="mt-2 text-xl font-bold">
                        {b.from} → {b.to}
                      </p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${b.status === "cancelled" ? "bg-peach text-orange-600" : tab === "past" ? "bg-surface text-muted" : "bg-[#e9f8ef] text-[#125535]"}`}>
                      {b.status === "cancelled" ? "Cancelled" : tab === "past" ? "Completed" : "Confirmed"}
                    </span>
                  </div>
                  <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-metro">
                    <li className="flex items-center gap-1.5"><CalendarDays className="size-4 text-orange" />{formatDate(b.date)} · {b.departAt}</li>
                    <li className="flex items-center gap-1.5"><Bus className="size-4 text-orange" />{b.passengers.length} rider{b.passengers.length > 1 ? "s" : ""}</li>
                    {b.returnLeg && <li>Return {b.returnLeg.departAt}</li>}
                    <li className="font-semibold text-navy">{cedis(b.total)}</li>
                  </ul>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <button type="button" className={buttonClass("navy", "sm")} onClick={() => setTicket(b)}>
                      <QrCode className="size-4" />
                      View ticket
                    </button>
                    {b.status === "confirmed" && tab === "upcoming" && (
                      <>
                        <Link href={`/track/?ref=${b.ref}`} className={buttonClass("outline", "sm")}>
                          <MapPin className="size-4" />
                          Track bus
                        </Link>
                        <button type="button" className={buttonClass("ghost", "sm", "text-orange-600")} onClick={() => setCancelling(b)}>
                          <XCircle className="size-4" />
                          Cancel
                        </button>
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <TicketDialog booking={ticket} onClose={() => setTicket(null)} />
      <Dialog open={scan !== null} onClose={() => setScan(null)} title="Check a ticket" size="sm">
        {scan && <Scanner mode={scan} onClose={() => setScan(null)} />}
      </Dialog>
      <Dialog open={!!cancelling} onClose={() => setCancelling(null)} title="Cancel this trip?" size="sm">
        {cancelling && (
          <div>
            <p className="text-metro">
              {cancelling.from} → {cancelling.to} on {formatDate(cancelling.date)} at {cancelling.departAt}. Your QR code will stop working. In this demo no refund is processed.
            </p>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button type="button" className={buttonClass("outline")} onClick={() => setCancelling(null)}>
                Keep trip
              </button>
              <button
                type="button"
                className={buttonClass("primary")}
                onClick={() => {
                  cancelBooking(cancelling.ref);
                  toast(`Trip ${cancelling.ref} cancelled.`, "success");
                  setCancelling(null);
                }}
              >
                Cancel trip
              </button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
