"use client";

import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Listbox } from "@/components/ui/Listbox";
import { areas, type AreaId } from "@/data/networks";
import { asset } from "@/lib/asset";
import { destinationsFrom, isValidTrip, stopsInArea } from "@/lib/routes";
import { formatDate, searchHref, todayISO, type SearchQuery, type TripType } from "@/lib/journey";
import { setTripSelection } from "@/lib/selection";

interface Props {
  initial?: Partial<SearchQuery>;
  /** Flat variant for the results page (no drop shadow). */
  compact?: boolean;
  onSearch?: (q: SearchQuery) => void;
}

/* eslint-disable @next/next/no-img-element */
const Icon = ({ name, w = 21, h = 21 }: { name: string; w?: number; h?: number }) => (
  <img src={asset(`/figma/${name}.svg`)} alt="" width={w} height={h} className="shrink-0" />
);

/** Figma "Frame 2" (16:1433): area + trip type tabs above the "Find a bus" bar. */
export function BookingWidget({ initial, compact, onSearch }: Props) {
  const router = useRouter();
  const dateId = useId();
  const dateInput = useRef<HTMLInputElement>(null);
  const startArea = (initial?.area && areas.some((a) => a.id === initial.area) ? initial.area : "tema") as AreaId;
  const areaDef = areas.find((a) => a.id === startArea)!;
  const [area, setArea] = useState<AreaId>(startArea);
  const [from, setFrom] = useState(initial?.from && stopsInArea(startArea).includes(initial.from) ? initial.from : areaDef.defaultTrip[0]);
  const [to, setTo] = useState(initial?.to && isValidTrip(startArea, from, initial.to) ? initial.to : areaDef.defaultTrip[1]);
  const [date, setDate] = useState(initial?.date && initial.date >= todayISO() ? initial.date : todayISO());
  const [pax, setPax] = useState(Math.min(6, Math.max(1, initial?.passengers ?? 1)));
  const [trip, setTrip] = useState<TripType>(initial?.trip ?? "oneway");
  const [spin, setSpin] = useState(0);
  const [error, setError] = useState("");

  // On the homepage, the tracking map follows the area and stops chosen here.
  useEffect(() => {
    if (!compact) setTripSelection({ area, from, to });
  }, [compact, area, from, to]);

  const fromOptions = useMemo(() => stopsInArea(area).map((s) => ({ value: s, label: s })), [area]);
  const toOptions = useMemo(() => destinationsFrom(area, from).map((s) => ({ value: s, label: s })), [area, from]);

  const changeArea = (a: AreaId) => {
    const def = areas.find((x) => x.id === a)!;
    setArea(a);
    setFrom(def.defaultTrip[0]);
    setTo(def.defaultTrip[1]);
    setError("");
  };
  const changeFrom = (f: string) => {
    setFrom(f);
    const dests = destinationsFrom(area, f);
    if (!dests.includes(to)) setTo(dests[dests.length - 1] ?? "");
    setError("");
  };
  const swap = () => {
    setSpin((s) => s + 180);
    if (isValidTrip(area, to, from)) {
      setFrom(to);
      setTo(from);
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidTrip(area, from, to)) {
      setError("Choose two different stops on the same line.");
      return;
    }
    const q: SearchQuery = { area, from, to, date, passengers: pax, trip };
    if (onSearch) onSearch(q);
    else router.push(searchHref(q));
  };

  const openPicker = () => {
    try {
      dateInput.current?.showPicker();
    } catch {
      dateInput.current?.focus();
    }
  };

  const tripTab = (t: TripType, label: string) => {
    const on = trip === t;
    return (
      <button
        type="button"
        role="radio"
        aria-checked={on}
        onClick={() => setTrip(t)}
        className={`flex h-[55px] items-center gap-[3px] rounded-t-[14px] px-3 text-[13px] font-semibold tracking-[-0.011em] whitespace-nowrap transition-colors sm:px-[25px] sm:text-[14px] ${
          on ? "bg-white text-orange" : "bg-[#f0f0f0] text-navy hover:bg-[#e8e8e8]"
        }`}
      >
        {on && <Icon name="radio-on" w={24} h={24} />}
        {label}
      </button>
    );
  };

  const field = "relative min-w-0 px-[23px] py-[9px]";
  return (
    <form onSubmit={submit} aria-label="Find a bus" className="relative">
      {/* Tabs: area picker + trip type */}
      <div className="flex items-end">
        <div className="min-w-0 flex-1 sm:flex-none">
          <Listbox
            label="Service area"
            value={area}
            onChange={changeArea}
            options={areas.map((a) => ({ value: a.id, label: a.name }))}
            className="h-[55px] gap-2 rounded-t-[14px] border-r border-[#eee] bg-white px-4 sm:px-[19px]"
            renderTrigger={(current) => (
              <>
                <Icon name="icon-pin" />
                <span className="text-[13px] tracking-[-0.006em] text-metro">Area</span>
                <span className="truncate text-[16px] font-bold tracking-[-0.02em] text-navy">{current?.label}</span>
                <Icon name="icon-chevron-down" w={15} h={13} />
              </>
            )}
          />
        </div>
        <div role="radiogroup" aria-label="Trip type" className="flex shrink-0">
          {tripTab("oneway", "One way")}
          {tripTab("return", "Round trip")}
        </div>
      </div>

      {/* Find a bus bar */}
      <div
        className={`rounded-[17px] rounded-tl-none bg-white p-[17px] ${compact ? "border border-line" : "shadow-[0_9px_16px_rgb(18_38_88/0.1)]"}`}
      >
        <div className="grid grid-cols-1 gap-y-1 md:grid-cols-2 xl:flex xl:items-center">
          {/* From / To with the swap button on their shared border */}
          <div className="relative grid grid-cols-1 border-b border-[#dee3ea] pb-1 md:col-span-2 md:grid-cols-[274fr_294fr] md:pb-2 xl:flex-[568_0_0] xl:border-b-0 xl:pb-0">
            <div className={`${field} border-b border-[#dee3ea] pr-14 md:border-r md:border-b-0 md:pr-[23px]`}>
              <Listbox label="From stop" value={from} onChange={changeFrom} options={fromOptions} icon={<Icon name="icon-pin" />} className="h-[41px]" />
            </div>
            <div className={`${field} md:pl-[43px]`}>
              <Listbox label="To stop" value={to} onChange={(v) => { setTo(v); setError(""); }} options={toOptions} icon={<Icon name="icon-pin" />} className="h-[41px]" emptyText="No direct buses from this stop" />
            </div>
            <button
              type="button"
              onClick={swap}
              aria-label="Swap pickup and drop-off stops"
              className="absolute top-1/2 right-3 z-10 grid size-[37px] -translate-y-1/2 place-items-center rounded-full border border-[#dfe3ec] bg-white transition hover:border-orange md:right-auto md:left-[calc(274/568*100%)] md:-translate-x-1/2"
            >
              <motion.span animate={{ rotate: spin }} transition={{ type: "spring", stiffness: 260, damping: 20 }} className="grid">
                <span className="grid rotate-90 md:rotate-0">
                  <Icon name="icon-swap" />
                </span>
              </motion.span>
            </button>
          </div>
          <div className={`${field} border-b border-[#dee3ea] md:border-r md:border-b-0 xl:flex-[209_0_0] xl:border-l`}>
            <label htmlFor={dateId} className="flex h-[41px] cursor-pointer items-center gap-[13px]" onClick={openPicker}>
              <Icon name="icon-calendar" />
              <span>
                <span className="block text-[13px] leading-4 tracking-[-0.006em] text-metro">Departure</span>
                <span className="mt-1.5 block text-body leading-5 font-bold text-navy">{formatDate(date)}</span>
              </span>
            </label>
            <input
              ref={dateInput}
              id={dateId}
              type="date"
              required
              value={date}
              min={todayISO()}
              max={todayISO(60)}
              onChange={(e) => e.target.value && setDate(e.target.value)}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              aria-label={`Departure date, ${formatDate(date, { weekday: "long", day: "numeric", month: "long" })}`}
            />
          </div>
          <div className={`${field} xl:flex-[208_0_0]`}>
            <Listbox
              label="Passengers"
              value={pax}
              onChange={setPax}
              options={[1, 2, 3, 4, 5, 6].map((n) => ({ value: n, label: `${n} Adult${n > 1 ? "s" : ""}` }))}
              icon={<Icon name="icon-user" />}
              className="h-[41px]"
              align="right"
            />
          </div>
          <div className="pt-2 md:col-span-2 xl:pt-0">
            <button
              type="submit"
              className="flex h-[70px] w-full items-center justify-center gap-[10px] rounded-full bg-orange px-6 text-[16px] font-semibold tracking-[-0.02em] text-white transition hover:bg-orange-600 active:scale-[0.99] xl:w-[217px]"
            >
              <Icon name="icon-search" />
              Find Bus
            </button>
          </div>
        </div>
        {error && (
          <p role="alert" className="px-[23px] pt-3 text-sm font-medium text-orange-600">
            {error}
          </p>
        )}
      </div>
    </form>
  );
}
