"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Bus, Check, ChevronLeft, ChevronRight, Clock, CreditCard, Download, Loader2, MapPin, Pencil, RotateCcw, ShieldCheck, Smartphone, Ticket, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { areas, type AreaId } from "@/data/networks";
import { areaById, isValidTrip, routeById, stopsBetween } from "@/lib/routes";
import { cedis, formatDate, formatDuration, fromHHMM, fromISO, searchDepartures, searchHref, toISO, todayISO, type Departure, type SearchQuery } from "@/lib/journey";
import { newReference, paymentLabels, saveBooking, type Booking, type PaymentMethod } from "@/lib/bookings";
import { downloadTicket, encodeTicket, ticketFromBooking } from "@/lib/ticket";
import { BookingWidget } from "./BookingWidget";
import { QrImage } from "@/components/tickets/QrImage";
import { buttonClass } from "@/components/ui/Button";

const STEPS = ["Choose bus", "Passengers", "Review & pay", "Confirmed"];

function readQuery(params: URLSearchParams): SearchQuery | null {
  const area = params.get("area") as AreaId | null;
  const from = params.get("from") ?? "";
  const to = params.get("to") ?? "";
  const date = params.get("date") ?? todayISO();
  const pax = Number(params.get("pax") ?? 1);
  if (!area || !areas.some((a) => a.id === area) || !isValidTrip(area, from, to)) return null;
  return {
    area,
    from,
    to,
    date: /^\d{4}-\d{2}-\d{2}$/.test(date) && date >= todayISO() ? date : todayISO(),
    passengers: Math.min(6, Math.max(1, pax || 1)),
    trip: params.get("trip") === "return" ? "return" : "oneway",
  };
}

export function BookingFlow() {
  const params = useSearchParams();
  const router = useRouter();
  const query = useMemo(() => readQuery(new URLSearchParams(params.toString())), [params]);
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<Departure | null>(null);
  const [returnDep, setReturnDep] = useState<Departure | null>(null);
  const [leg, setLeg] = useState<"out" | "return">("out");
  const [passengers, setPassengers] = useState<string[]>([]);
  const [contact, setContact] = useState({ phone: "", email: "" });
  const [payment, setPayment] = useState<PaymentMethod>("mtn");
  const [booking, setBooking] = useState<Booking | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [step, leg]);

  if (!query) {
    return (
      <div className="container-x py-16">
        <h1 className="text-3xl font-bold sm:text-4xl">Plan your ride</h1>
        <p className="mt-3 max-w-lg text-metro">Choose an area and two stops on the same line to see buses.</p>
        <div className="mt-8">
          <BookingWidget compact />
        </div>
      </div>
    );
  }

  const isReturn = query.trip === "return";
  const total = selected ? (selected.fare + (isReturn && returnDep ? returnDep.fare : 0)) * query.passengers : 0;
  const toPassengers = () => {
    setPassengers((p) => Array.from({ length: query.passengers }, (_, i) => p[i] ?? ""));
    setStep(1);
  };

  const confirm = (b: Booking) => {
    saveBooking(b);
    setBooking(b);
    setStep(3);
  };

  return (
    <div className="container-x pt-6 pb-20 sm:pt-10">
      <Progress step={step} />
      <AnimatePresence mode="wait">
        <motion.div
          key={`${step}-${leg}`}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          {step === 0 && leg === "out" && (
            <Results
              query={query}
              onSearch={(q) => {
                setSelected(null);
                setReturnDep(null);
                router.replace(searchHref(q), { scroll: false });
              }}
              onSelect={(d) => {
                setSelected(d);
                setReturnDep(null);
                if (isReturn) setLeg("return");
                else toPassengers();
              }}
            />
          )}
          {step === 0 && leg === "return" && selected && (
            <Results
              query={{ ...query, from: query.to, to: query.from }}
              returnAfter={selected}
              onBack={() => setLeg("out")}
              onSearch={() => undefined}
              onSelect={(d) => {
                setReturnDep(d);
                toPassengers();
              }}
            />
          )}
          {step === 1 && selected && (
            <Layout query={query} dep={selected} ret={isReturn ? returnDep : null} total={total} onBack={() => setStep(0)}>
              <PassengerForm
                passengers={passengers}
                contact={contact}
                onSubmit={(p, c) => {
                  setPassengers(p);
                  setContact(c);
                  setStep(2);
                }}
              />
            </Layout>
          )}
          {step === 2 && selected && (
            <Layout query={query} dep={selected} ret={isReturn ? returnDep : null} total={total} onBack={() => setStep(1)}>
              <Review
                query={query}
                farePerRider={selected.fare + (isReturn && returnDep ? returnDep.fare : 0)}
                passengers={passengers}
                contact={contact}
                total={total}
                payment={payment}
                setPayment={setPayment}
                onEdit={() => setStep(1)}
                onPaid={() =>
                  confirm({
                    ref: newReference(),
                    status: "confirmed",
                    area: query.area,
                    routeId: selected.routeId,
                    towards: selected.towards,
                    from: query.from,
                    to: query.to,
                    date: query.date,
                    departAt: selected.departAt,
                    arriveAt: selected.arriveAt,
                    minutes: selected.minutes,
                    passengers: passengers.map((name) => ({ name: name.trim() })),
                    contact: { phone: contact.phone.trim(), email: contact.email.trim() || undefined },
                    farePerRider: selected.fare,
                    returnLeg:
                      isReturn && returnDep
                        ? {
                            routeId: returnDep.routeId,
                            towards: returnDep.towards,
                            departAt: returnDep.departAt,
                            arriveAt: returnDep.arriveAt,
                            minutes: returnDep.minutes,
                            fare: returnDep.fare,
                          }
                        : undefined,
                    total,
                    payment,
                    createdAt: new Date().toISOString(),
                  })
                }
              />
            </Layout>
          )}
          {step === 3 && booking && <Confirmation booking={booking} />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function Progress({ step }: { step: number }) {
  return (
    <ol className="mb-8 flex items-center gap-2 overflow-x-auto text-sm no-scrollbar sm:mb-12" aria-label="Booking progress">
      {STEPS.map((s, i) => {
        const done = i < step;
        const current = i === step;
        return (
          <li key={s} className="flex shrink-0 items-center gap-2" aria-current={current ? "step" : undefined}>
            <span
              className={`grid size-7 place-items-center rounded-full text-xs font-bold transition ${
                done ? "bg-adenta text-white" : current ? "bg-navy text-white" : "bg-surface text-muted"
              }`}
            >
              {done ? <Check className="size-3.5" /> : i + 1}
            </span>
            <span className={`font-semibold ${current ? "text-navy" : "text-muted"} ${current ? "" : "hidden sm:inline"}`}>{s}</span>
            {i < STEPS.length - 1 && <span className="mx-1 h-px w-6 bg-line sm:w-10" aria-hidden />}
          </li>
        );
      })}
    </ol>
  );
}

/* ---------------- Step 1: results ---------------- */

function Results({
  query,
  onSearch,
  onSelect,
  returnAfter,
  onBack,
}: {
  query: SearchQuery;
  onSearch: (q: SearchQuery) => void;
  onSelect: (d: Departure) => void;
  /** Return leg: only buses leaving at least 15 minutes after this outbound arrival. */
  returnAfter?: Departure;
  onBack?: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [result, setResult] = useState<{ key: string; list: Departure[] } | null>(null);
  const key = `${query.area}|${query.from}|${query.to}|${query.date}|${query.passengers}|${returnAfter?.id ?? ""}`;
  const loading = result?.key !== key;
  const list = result?.list ?? [];

  // Simulated network request so loading states are visible.
  useEffect(() => {
    const t = window.setTimeout(() => {
      let found = searchDepartures(query);
      if (returnAfter) found = found.filter((d) => fromHHMM(d.departAt) >= fromHHMM(returnAfter.arriveAt) + 15);
      setResult({ key, list: found });
    }, 450);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const days = Array.from({ length: 7 }, (_, i) => todayISO(i));
  const shiftDay = (n: number) => {
    const d = fromISO(query.date);
    d.setDate(d.getDate() + n);
    const iso = toISO(d);
    if (iso >= todayISO()) onSearch({ ...query, date: iso });
  };

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          {returnAfter && onBack && (
            <button type="button" onClick={onBack} className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-navy">
              <ArrowLeft className="size-4" />
              Change outbound bus ({returnAfter.departAt})
            </button>
          )}
          <p className="text-sm font-semibold text-orange">
            {areaById(query.area)?.name}
            {query.trip === "return" && (returnAfter ? " · Return journey" : " · Outbound journey")}
          </p>
          <h1 className="mt-1 text-[28px] leading-tight font-bold sm:text-[40px]">
            {query.from} <span className="text-orange">→</span> {query.to}
          </h1>
          <p className="mt-2 text-[15px] text-metro">
            {formatDate(query.date, { weekday: "long", day: "numeric", month: "long" })} · {query.passengers} adult{query.passengers > 1 ? "s" : ""}
          </p>
        </div>
        {!returnAfter && (
          <button type="button" onClick={() => setEditing((e) => !e)} className={buttonClass("outline", "sm")} aria-expanded={editing}>
            <Pencil className="size-4" />
            {editing ? "Close" : "Edit search"}
          </button>
        )}
      </div>
      <AnimatePresence initial={false}>
        {editing && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-visible">
            <div className="pt-6">
              <BookingWidget
                compact
                initial={query}
                onSearch={(q) => {
                  setEditing(false);
                  onSearch(q);
                }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className={`mt-8 flex items-center gap-2 ${returnAfter ? "hidden" : ""}`}>
        <button type="button" onClick={() => shiftDay(-1)} disabled={query.date <= todayISO()} className="grid size-10 shrink-0 place-items-center rounded-full border border-line disabled:opacity-35" aria-label="Previous day">
          <ChevronLeft className="size-5" />
        </button>
        <div className="flex flex-1 gap-2 overflow-x-auto no-scrollbar" role="group" aria-label="Travel date">
          {days.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => onSearch({ ...query, date: d })}
              aria-pressed={d === query.date}
              className={`h-12 shrink-0 rounded-2xl px-4 text-sm font-semibold transition ${d === query.date ? "bg-navy text-white" : "bg-surface text-navy hover:bg-line"}`}
            >
              {d === todayISO() ? "Today" : d === todayISO(1) ? "Tomorrow" : formatDate(d)}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => shiftDay(1)} className="grid size-10 shrink-0 place-items-center rounded-full border border-line" aria-label="Next day">
          <ChevronRight className="size-5" />
        </button>
      </div>

      <div className="mt-6" aria-live="polite" aria-busy={loading}>
        {loading ? (
          <ul className="space-y-3" aria-label="Loading departures">
            {[0, 1, 2, 3].map((i) => (
              <li key={i} className="h-[112px] animate-pulse rounded-[20px] bg-surface" />
            ))}
          </ul>
        ) : list.length === 0 ? (
          <div className="rounded-[24px] border border-line px-6 py-14 text-center">
            <Bus className="mx-auto size-10 text-orange" strokeWidth={1.6} />
            <h2 className="mt-4 text-xl font-bold">{returnAfter ? "No return buses left that day" : "No more buses on this day"}</h2>
            <p className="mx-auto mt-2 max-w-sm text-metro">
              {returnAfter
                ? "Choose an earlier outbound bus to leave time for the trip back. Buses run until 9:30 pm."
                : "The last bus has left. Buses run from 5:30 am to 9:30 pm every day."}
            </p>
            <button type="button" onClick={() => (returnAfter ? onBack?.() : shiftDay(1))} className={`${buttonClass("primary")} mt-6`}>
              {returnAfter ? "Choose another outbound bus" : "See tomorrow\u2019s buses"}
            </button>
          </div>
        ) : (
          <>
            <p className="mb-3 text-sm text-muted">
              {list.length} departure{list.length > 1 ? "s" : ""} · fares per rider
            </p>
            <ul className="space-y-3">
              {list.map((d) => (
                <DepartureRow key={d.id} d={d} riders={query.passengers} onSelect={() => onSelect(d)} />
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}

function DepartureRow({ d, riders, onSelect }: { d: Departure; riders: number; onSelect: () => void }) {
  const soldOut = d.seatsLeft === 0;
  const notEnough = !soldOut && d.seatsLeft < riders;
  const disabled = soldOut || notEnough;
  return (
    <li
      className={`grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-4 rounded-[20px] border bg-white p-5 transition sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_auto_auto] sm:p-6 ${
        disabled ? "border-line opacity-60" : "border-line hover:border-navy/25 hover:shadow-soft"
      }`}
    >
      <div className="flex items-center gap-3 sm:gap-5">
        <div>
          <p className="text-2xl font-bold tracking-tight">{d.departAt}</p>
          <p className="text-xs text-muted">Depart</p>
        </div>
        <div className="flex min-w-[56px] flex-1 flex-col items-center sm:max-w-[140px]">
          <span className="text-xs font-medium text-muted">{formatDuration(d.minutes)}</span>
          <span className="relative my-1.5 h-px w-full bg-line">
            <span className="absolute top-1/2 left-0 size-1.5 -translate-y-1/2 rounded-full bg-navy" />
            <span className="absolute top-1/2 right-0 size-1.5 -translate-y-1/2 rounded-full bg-orange" />
          </span>
          <span className="text-xs text-muted">{d.stops} stop{d.stops > 1 ? "s" : ""}</span>
        </div>
        <div>
          <p className="text-2xl font-bold tracking-tight">{d.arriveAt}</p>
          <p className="text-xs text-muted">Arrive</p>
        </div>
      </div>
      <div className="order-3 col-span-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm sm:order-none sm:col-span-1">
        <span className="inline-flex items-center gap-2 font-semibold">
          <span className="size-2.5 rounded-full" style={{ background: d.color }} />
          MMT {d.routeId}
        </span>
        <span className="text-muted">to {d.towards}</span>
        <span className={`w-full font-medium ${soldOut ? "text-orange-600" : d.seatsLeft <= 8 ? "text-orange" : "text-adenta"}`}>
          {soldOut ? "Sold out" : notEnough ? `Only ${d.seatsLeft} seat${d.seatsLeft > 1 ? "s" : ""} left` : d.seatsLeft <= 8 ? `${d.seatsLeft} seats left` : `${d.seatsLeft} seats available`}
        </span>
      </div>
      <div className="text-right">
        <p className="text-xl font-bold">{cedis(d.fare)}</p>
        {riders > 1 && <p className="text-xs text-muted">{cedis(d.fare * riders)} total</p>}
      </div>
      <button type="button" onClick={onSelect} disabled={disabled} className={`${buttonClass("primary", "md")} order-4 col-span-2 sm:order-none sm:col-span-1`} aria-label={`Select the ${d.departAt} bus, MMT ${d.routeId}, ${cedis(d.fare)} per rider`}>
        Select
      </button>
    </li>
  );
}

/* ---------------- Shared layout with trip summary ---------------- */

function Layout({
  query,
  dep,
  ret,
  total,
  onBack,
  children,
}: {
  query: SearchQuery;
  dep: Departure;
  ret?: Departure | null;
  total: number;
  onBack: () => void;
  children: React.ReactNode;
}) {
  const route = routeById(dep.routeId)!;
  const via = stopsBetween(route, query.from, query.to).slice(1, -1);
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px] lg:gap-12">
      <div>
        <button type="button" onClick={onBack} className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-navy">
          <ArrowLeft className="size-4" />
          Back
        </button>
        {children}
      </div>
      <aside className="h-fit rounded-[24px] bg-surface p-6 lg:sticky lg:top-28" aria-label="Trip summary">
        <p className="text-sm font-semibold text-muted">Your trip</p>
        <p className="mt-2 text-xl font-bold">
          {query.from} → {query.to}
        </p>
        <ul className="mt-5 space-y-3 text-[15px]">
          <li className="flex gap-3"><Clock className="mt-0.5 size-4 shrink-0 text-orange" />{formatDate(query.date)} · {dep.departAt} – {dep.arriveAt}</li>
          <li className="flex gap-3"><Bus className="mt-0.5 size-4 shrink-0 text-orange" />MMT {dep.routeId} towards {dep.towards}</li>
          <li className="flex gap-3"><MapPin className="mt-0.5 size-4 shrink-0 text-orange" />{via.length ? `Via ${via.join(", ")}` : "Direct, no stops between"}</li>
          {ret && (
            <li className="flex gap-3">
              <RotateCcw className="mt-0.5 size-4 shrink-0 text-orange" />
              Return {ret.departAt} – {ret.arriveAt} · MMT {ret.routeId}
            </li>
          )}
          <li className="flex gap-3">
            <Users className="mt-0.5 size-4 shrink-0 text-orange" />
            {query.passengers} adult{query.passengers > 1 ? "s" : ""} × {cedis(dep.fare + (ret?.fare ?? 0))}
            {ret ? " return" : ""}
          </li>
        </ul>
        <div className="mt-6 flex items-baseline justify-between border-t border-line pt-5">
          <span className="font-semibold">Total</span>
          <span className="text-2xl font-bold">{cedis(total)}</span>
        </div>
      </aside>
    </div>
  );
}

/* ---------------- Step 2: passengers ---------------- */

const PHONE = /^(?:\+233|0)[235]\d{8}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function PassengerForm({
  passengers,
  contact,
  onSubmit,
}: {
  passengers: string[];
  contact: { phone: string; email: string };
  onSubmit: (p: string[], c: { phone: string; email: string }) => void;
}) {
  const [names, setNames] = useState(passengers);
  const [phone, setPhone] = useState(contact.phone);
  const [email, setEmail] = useState(contact.email);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const err: Record<string, string> = {};
    names.forEach((n, i) => {
      if (n.trim().length < 2) err[`n${i}`] = "Enter the passenger's full name.";
    });
    if (!PHONE.test(phone.replace(/[\s-]/g, ""))) err.phone = "Enter a Ghana mobile number, e.g. 024 123 4567.";
    if (email.trim() && !EMAIL.test(email.trim())) err.email = "Enter a valid email address or leave it blank.";
    setErrors(err);
    if (Object.keys(err).length) {
      document.getElementById(`f-${Object.keys(err)[0]}`)?.focus();
      return;
    }
    onSubmit(names, { phone: phone.replace(/[\s-]/g, ""), email });
  };

  const field = "mt-2 h-14 w-full rounded-2xl border bg-white px-4 text-[16px] outline-none transition focus:border-navy/50 focus:ring-4 focus:ring-navy/5";
  return (
    <form onSubmit={submit} noValidate>
      <h1 className="text-[28px] font-bold sm:text-[34px]">Passenger details</h1>
      <p className="mt-2 text-metro">We&apos;ll send your ticket and bus updates to this number.</p>
      <div className="mt-8 space-y-5">
        {names.map((n, i) => (
          <div key={i}>
            <label htmlFor={`f-n${i}`} className="text-sm font-semibold">
              {i === 0 ? "Lead passenger full name" : `Passenger ${i + 1} full name`}
            </label>
            <input
              id={`f-n${i}`}
              autoComplete={i === 0 ? "name" : "off"}
              value={n}
              onChange={(e) => setNames((all) => all.map((x, j) => (j === i ? e.target.value : x)))}
              aria-invalid={!!errors[`n${i}`]}
              aria-describedby={errors[`n${i}`] ? `e-n${i}` : undefined}
              className={`${field} ${errors[`n${i}`] ? "border-orange" : "border-line"}`}
            />
            {errors[`n${i}`] && <p id={`e-n${i}`} className="mt-1.5 text-sm text-orange-600">{errors[`n${i}`]}</p>}
          </div>
        ))}
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="f-phone" className="text-sm font-semibold">Mobile number</label>
            <input
              id="f-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="024 123 4567"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              aria-invalid={!!errors.phone}
              aria-describedby={errors.phone ? "e-phone" : undefined}
              className={`${field} ${errors.phone ? "border-orange" : "border-line"}`}
            />
            {errors.phone && <p id="e-phone" className="mt-1.5 text-sm text-orange-600">{errors.phone}</p>}
          </div>
          <div>
            <label htmlFor="f-email" className="text-sm font-semibold">Email <span className="font-normal text-muted">(optional)</span></label>
            <input
              id="f-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? "e-email" : undefined}
              className={`${field} ${errors.email ? "border-orange" : "border-line"}`}
            />
            {errors.email && <p id="e-email" className="mt-1.5 text-sm text-orange-600">{errors.email}</p>}
          </div>
        </div>
      </div>
      <button type="submit" className={`${buttonClass("primary", "lg")} mt-10 w-full sm:w-auto`}>
        Continue to payment
        <ArrowRight className="size-5" />
      </button>
    </form>
  );
}

/* ---------------- Step 3: review & pay ---------------- */

const methods: { id: PaymentMethod; icon: React.ElementType; hint: string; color: string }[] = [
  { id: "mtn", icon: Smartphone, hint: "Approve on your phone", color: "#FFCC00" },
  { id: "telecel", icon: Smartphone, hint: "Approve on your phone", color: "#E60000" },
  { id: "at", icon: Smartphone, hint: "Approve on your phone", color: "#0057B8" },
  { id: "card", icon: CreditCard, hint: "Visa or Mastercard", color: "#1E234C" },
];

function Review({
  query,
  farePerRider,
  passengers,
  contact,
  total,
  payment,
  setPayment,
  onEdit,
  onPaid,
}: {
  query: SearchQuery;
  farePerRider: number;
  passengers: string[];
  contact: { phone: string; email: string };
  total: number;
  payment: PaymentMethod;
  setPayment: (p: PaymentMethod) => void;
  onEdit: () => void;
  onPaid: () => void;
}) {
  const [paying, setPaying] = useState(false);
  const pay = () => {
    setPaying(true);
    window.setTimeout(onPaid, 1700);
  };
  return (
    <div>
      <h1 className="text-[28px] font-bold sm:text-[34px]">Review and pay</h1>
      <section className="mt-8 rounded-[20px] border border-line p-5 sm:p-6" aria-labelledby="rv-pass">
        <div className="flex items-center justify-between">
          <h2 id="rv-pass" className="font-bold">Passengers</h2>
          <button type="button" onClick={onEdit} className="text-sm font-semibold text-orange hover:underline">Edit</button>
        </div>
        <ul className="mt-3 space-y-1 text-[15px]">
          {passengers.map((p, i) => (
            <li key={i}>{p}{i === 0 && <span className="text-muted"> · lead passenger</span>}</li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-muted">{contact.phone}{contact.email ? ` · ${contact.email}` : ""}</p>
      </section>

      <fieldset className="mt-6">
        <legend className="font-bold">Payment method</legend>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {methods.map((m) => (
            <label
              key={m.id}
              className={`flex cursor-pointer items-center gap-4 rounded-[18px] border p-4 transition ${payment === m.id ? "border-navy bg-navy/[0.03] ring-1 ring-navy" : "border-line hover:border-navy/30"}`}
            >
              <input type="radio" name="pay" value={m.id} checked={payment === m.id} onChange={() => setPayment(m.id)} className="sr-only" />
              <span className="grid size-11 shrink-0 place-items-center rounded-xl text-white" style={{ background: m.color }}>
                <m.icon className={`size-5 ${m.id === "mtn" ? "text-navy" : ""}`} />
              </span>
              <span className="flex-1">
                <span className="block font-semibold">{paymentLabels[m.id]}</span>
                <span className="block text-sm text-muted">{m.hint}</span>
              </span>
              <span className={`grid size-5 place-items-center rounded-full border-2 ${payment === m.id ? "border-navy" : "border-line"}`} aria-hidden>
                {payment === m.id && <span className="size-2.5 rounded-full bg-navy" />}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <p className="mt-6 flex gap-3 rounded-2xl bg-peach p-4 text-sm text-navy">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-orange" />
        This is a simulated payment. No money is taken and no payment details are collected. Your demo ticket is issued as soon as you continue.
      </p>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[15px] text-metro">
          {query.passengers} × {cedis(farePerRider)} = <span className="text-xl font-bold text-navy">{cedis(total)}</span>
        </p>
        <button type="button" onClick={pay} disabled={paying} className={`${buttonClass("primary", "lg")} w-full sm:w-auto`} aria-live="polite">
          {paying ? (
            <>
              <Loader2 className="size-5 animate-spin" />
              Confirming with {paymentLabels[payment]}…
            </>
          ) : (
            <>Pay {cedis(total)} (demo)</>
          )}
        </button>
      </div>
    </div>
  );
}

/* ---------------- Step 4: confirmation ---------------- */

function Confirmation({ booking }: { booking: Booking }) {
  const ticket = ticketFromBooking(booking);
  return (
    <div className="mx-auto max-w-3xl">
      <div className="text-center">
        <motion.span
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 16 }}
          className="mx-auto grid size-16 place-items-center rounded-full bg-adenta text-white"
        >
          <Check className="size-8" strokeWidth={2.6} />
        </motion.span>
        <h1 className="mt-5 text-[30px] font-bold sm:text-[40px]">You&apos;re booked</h1>
        <p className="mt-2 text-metro">Show the QR code to the driver when you board. It&apos;s saved in My Trips.</p>
      </div>

      <div className="mt-10 overflow-hidden rounded-[28px] border border-line bg-white shadow-soft">
        <div className="grid gap-8 p-6 sm:p-8 md:grid-cols-[1fr_auto]">
          <div>
            <p className="text-sm font-semibold text-muted">Booking reference</p>
            <p className="mt-1 text-2xl font-bold tracking-wide">{booking.ref}</p>
            <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5 text-[15px]">
              <div className="col-span-2">
                <dt className="text-sm text-muted">Pickup</dt>
                <dd className="font-bold">{booking.from}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-sm text-muted">Destination</dt>
                <dd className="font-bold">{booking.to}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted">Departure</dt>
                <dd className="font-semibold">{formatDate(booking.date)} · {booking.departAt}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted">Arrives</dt>
                <dd className="font-semibold">{booking.arriveAt}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted">Bus</dt>
                <dd className="font-semibold">MMT {booking.routeId} to {booking.towards}</dd>
              </div>
              {booking.returnLeg && (
                <div className="col-span-2">
                  <dt className="text-sm text-muted">Return</dt>
                  <dd className="font-semibold">
                    {booking.to} → {booking.from} · {booking.returnLeg.departAt} – {booking.returnLeg.arriveAt} · MMT {booking.returnLeg.routeId}
                  </dd>
                </div>
              )}
              <div>
                <dt className="text-sm text-muted">Total fare</dt>
                <dd className="font-semibold">{cedis(booking.total)} · {paymentLabels[booking.payment]}</dd>
              </div>
            </dl>
          </div>
          <div className="flex flex-col items-center justify-center rounded-[20px] bg-surface p-5">
            <QrImage text={encodeTicket(ticket)} size={200} alt={`QR ticket ${booking.ref}`} />
            <p className="mt-3 text-xs font-medium text-muted">{booking.passengers.length} rider{booking.passengers.length > 1 ? "s" : ""}</p>
          </div>
        </div>
        <div className="flex flex-col gap-3 border-t border-line bg-surface/60 p-5 sm:flex-row sm:p-6">
          <button
            type="button"
            className={buttonClass("primary")}
            onClick={() => downloadTicket(ticket, { total: booking.total, name: booking.passengers[0]?.name, arriveAt: booking.arriveAt })}
          >
            <Download className="size-5" />
            Download ticket
          </button>
          <Link href={`/track/?ref=${booking.ref}`} className={buttonClass("navy")}>
            <MapPin className="size-5" />
            Track my bus
          </Link>
          <Link href="/trips/" className={buttonClass("outline")}>
            <Ticket className="size-5" />
            My Trips
          </Link>
        </div>
      </div>
    </div>
  );
}
