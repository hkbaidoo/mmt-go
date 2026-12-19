"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useMemo, useState } from "react";
import { TrackingMap } from "@/components/map/TrackingMap";
import { networks, type NetworkId } from "@/data/networks";
import { departureDate, getBooking, useBookings } from "@/lib/bookings";
import { formatDate } from "@/lib/journey";
import { routeById, routesInNetwork } from "@/lib/routes";

const order: NetworkId[] = ["adenta", "tema", "kasoa", "accra"];
const defaults: Record<NetworkId, { routeId: string; stop: string }> = {
  adenta: { routeId: "M1", stop: "Adenta Barrier" },
  tema: { routeId: "T2", stop: "Community 1" },
  kasoa: { routeId: "K1", stop: "Akweley" },
  accra: { routeId: "L1", stop: "37 Station" },
};

export function TrackView() {
  const params = useSearchParams();
  const ref = params.get("ref");
  const bookings = useBookings();
  const booking = useMemo(() => (ref ? bookings.find((b) => b.ref === ref) ?? getBooking(ref) : undefined), [ref, bookings]);
  const [network, setNetwork] = useState<NetworkId>("adenta");
  const [sel, setSel] = useState(defaults.adenta);
  const [openedAt] = useState(() => Date.now());

  if (ref && booking) {
    const route = routeById(booking.routeId)!;
    const mins = Math.round((+departureDate(booking) - openedAt) / 60000);
    const live = mins <= 30;
    return (
      <div className="container-x py-8 sm:py-12">
        <Link href="/trips/" className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-navy">
          <ArrowLeft className="size-4" />
          My Trips
        </Link>
        <div className="mt-4 mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-[28px] font-bold sm:text-[40px]">Track your bus</h1>
            <p className="mt-1 text-metro">
              {booking.ref} · {booking.from} → {booking.to} · {formatDate(booking.date)} at {booking.departAt}
            </p>
          </div>
          <span className="text-[13px] font-medium text-muted">Simulated tracking</span>
        </div>
        {!live && (
          <p className="mb-4 rounded-2xl bg-peach px-4 py-3 text-sm">
            Your bus leaves {formatDate(booking.date)} at {booking.departAt}. Until then the map shows the bus currently running on MMT {booking.routeId}.
          </p>
        )}
        <div className="aspect-[4/5] sm:aspect-[4/3] lg:aspect-[1240/600]">
          <TrackingMap
            network={route.network}
            routeId={route.id}
            stop={booking.from}
            caption={`MMT ${route.id}`}
            demoEtaMinutes={live ? Math.max(1, Math.min(mins, 12)) : undefined}
            className="h-full w-full"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="container-x py-8 sm:py-12">
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[28px] font-bold sm:text-[40px]">Track your bus</h1>
          <p className="mt-1 text-metro">
            {ref ? "We couldn't find that booking on this device. " : ""}Choose a network, then tap your stop on the map.
          </p>
        </div>
        <span className="text-[13px] font-medium text-muted">Simulated tracking</span>
      </div>
      <div className="mb-4 flex gap-2 overflow-x-auto no-scrollbar" role="group" aria-label="Network">
        {order.map((n) => (
          <button
            key={n}
            type="button"
            aria-pressed={network === n}
            onClick={() => {
              setNetwork(n);
              setSel(defaults[n]);
            }}
            className={`flex h-11 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-semibold transition ${network === n ? "bg-navy text-white" : "bg-surface hover:bg-line"}`}
          >
            <span className="size-2.5 rounded-full" style={{ background: networks[n].color }} />
            {networks[n].name}
            <span className={network === n ? "text-white/60" : "text-muted"}>{routesInNetwork(n).length} lines</span>
          </button>
        ))}
      </div>
      <div className="aspect-[4/5] sm:aspect-[4/3] lg:aspect-[1240/600]">
        <TrackingMap
          key={network}
          network={network}
          routeId={sel.routeId}
          stop={sel.stop}
          demoEtaMinutes={3}
          onSelect={(stop, routeId) => setSel({ stop, routeId })}
          className="h-full w-full"
        />
      </div>
      {bookings.some((b) => b.status === "confirmed") && (
        <p className="mt-6 text-sm text-metro">
          Tracking a booking? <Link className="font-semibold text-orange hover:underline" href="/trips/">Open it from My Trips</Link>.
        </p>
      )}
    </div>
  );
}
