import type { Metadata } from "next";
import Link from "next/link";
import { areas, networks } from "@/data/networks";
import { routesInArea, fareFor, type Route } from "@/lib/routes";
import { cedis, formatDuration, searchHref, todayISO } from "@/lib/journey";

export const metadata: Metadata = { title: "All routes" };

function RouteCard({ r, area }: { r: Route; area: (typeof areas)[number]["id"] }) {
  const first = r.stops[0];
  const last = r.stops[r.stops.length - 1];
  return (
    <li className="rounded-[24px] border border-line bg-white p-6">
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 text-sm font-semibold">
          <span className="size-2.5 rounded-full" style={{ background: r.color }} />
          MMT {r.id} · {networks[r.network].colorName}
        </span>
        <span className="text-sm text-muted">Every {r.headway} min</span>
      </div>
      <p className="mt-3 text-xl font-bold">
        {first} → {last}
      </p>
      <ol className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-metro">
        {r.stops.map((s, i) => (
          <li key={s} className="flex items-center gap-2">
            {s}
            {i < r.stops.length - 1 && <span className="text-line">•</span>}
          </li>
        ))}
      </ol>
      <div className="mt-5 flex items-center justify-between gap-4 border-t border-line pt-4">
        <span className="text-sm text-muted">
          {formatDuration(r.durationMin)} end to end · {cedis(fareFor(r, first, last))}
        </span>
        <Link
          href={searchHref({ area, from: first, to: last, date: todayISO(), passengers: 1 })}
          className="inline-flex h-10 shrink-0 items-center rounded-full border border-navy/15 px-4 text-sm font-semibold whitespace-nowrap hover:border-navy/40"
        >
          Book Ride
        </Link>
      </div>
    </li>
  );
}

export default function RoutesPage() {
  return (
    <div className="container-x py-10 sm:py-16">
      <h1 className="text-[34px] font-bold sm:text-[46px]">All routes</h1>
      <p className="mt-2 max-w-xl text-metro">
        Every MMT Go line by service area. Fares start at GH₵3 plus GH₵1 for each stop travelled. Buses run 5:30 am to 9:30 pm.
      </p>
      <nav aria-label="Areas" className="mt-8 flex flex-wrap gap-2">
        {areas.map((a) => (
          <a key={a.id} href={`#${a.id}`} className="rounded-full bg-surface px-4 py-2 text-sm font-semibold hover:bg-line">
            {a.name}
          </a>
        ))}
      </nav>
      {areas.map((a) => (
        <section key={a.id} id={a.id} aria-labelledby={`h-${a.id}`} className="mt-14">
          <h2 id={`h-${a.id}`} className="text-2xl font-bold sm:text-3xl">
            {a.name}
          </h2>
          <ul className="mt-5 grid gap-4 md:grid-cols-2">
            {routesInArea(a.id).map((r) => (
              <RouteCard key={r.id} r={r} area={a.id} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
