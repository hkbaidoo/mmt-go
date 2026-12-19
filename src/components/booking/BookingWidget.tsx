"use client";

import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ArrowUpDown, CalendarDays, MapPin, Navigation, Search, Users } from "lucide-react";
import { useId, useMemo, useRef, useState } from "react";
import { Listbox } from "@/components/ui/Listbox";
import { areas, type AreaId } from "@/data/networks";
import { destinationsFrom, isValidTrip, stopsInArea } from "@/lib/routes";
import { formatDate, searchHref, todayISO, type SearchQuery } from "@/lib/journey";

interface Props {
  initial?: Partial<SearchQuery>;
  /** Compact layout for the results page header. */
  compact?: boolean;
  onSearch?: (q: SearchQuery) => void;
}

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
  const [spin, setSpin] = useState(0);
  const [error, setError] = useState("");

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
    const q: SearchQuery = { area, from, to, date, passengers: pax };
    if (onSearch) onSearch(q);
    else router.push(searchHref(q));
  };

  const openPicker = () => {
    const el = dateInput.current;
    if (!el) return;
    try {
      el.showPicker();
    } catch {
      el.focus();
    }
  };

  const cell = "relative px-5 py-4 xl:py-0";
  const divider = "border-line xl:border-l";
  return (
    <form
      onSubmit={submit}
      aria-label="Find a bus"
      className={`relative rounded-[24px] bg-white ${compact ? "border border-line" : "shadow-[0_24px_60px_-24px_rgb(18_21_49/0.35)]"}`}
    >
      <div className="grid grid-cols-1 divide-y divide-line md:grid-cols-2 md:divide-y-0 xl:flex xl:h-[96px] xl:items-center xl:divide-y-0 xl:py-3 xl:pr-3">
        <div className={`${cell} md:col-span-2 md:border-b md:border-line xl:w-[168px] xl:shrink-0 xl:border-b-0`}>
          <Listbox
            label="Service area"
            value={area}
            onChange={changeArea}
            options={areas.map((a) => ({ value: a.id, label: a.name }))}
            icon={<Navigation className="size-5" />}
            className="h-12 xl:h-[60px]"
          />
        </div>
        <div className={`relative md:col-span-2 md:grid md:grid-cols-2 md:border-b md:border-line xl:flex xl:min-w-0 xl:flex-[2.2] xl:border-b-0 ${divider}`}>
          <div className={`${cell} border-b border-line md:border-b-0 xl:min-w-0 xl:flex-1`}>
            <Listbox label="From stop" value={from} onChange={changeFrom} options={fromOptions} icon={<MapPin className="size-5" />} className="h-12 pr-10 xl:h-[60px] xl:pr-6" />
          </div>
          <button
            type="button"
            onClick={swap}
            aria-label="Swap pickup and drop-off stops"
            className="absolute top-1/2 right-5 z-10 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-line bg-white text-navy shadow-sm transition hover:border-orange hover:text-orange md:right-auto md:left-1/2 md:-translate-x-1/2 xl:static xl:mx-[-20px] xl:shrink-0 xl:translate-x-0 xl:translate-y-0"
          >
            <motion.span animate={{ rotate: spin }} transition={{ type: "spring", stiffness: 260, damping: 20 }} className="grid">
              <ArrowUpDown className="size-[18px] xl:rotate-90" />
            </motion.span>
          </button>
          <div className={`${cell} md:border-l md:border-line xl:min-w-0 xl:flex-1 xl:border-l-0 xl:pl-8`}>
            <Listbox label="To stop" value={to} onChange={(v) => { setTo(v); setError(""); }} options={toOptions} icon={<MapPin className="size-5" />} className="h-12 xl:h-[60px]" emptyText="No direct buses from this stop" />
          </div>
        </div>
        <div className={`${cell} xl:w-[200px] xl:shrink-0 ${divider}`}>
          <label htmlFor={dateId} className="flex h-12 cursor-pointer items-center gap-3 xl:h-[60px]" onClick={openPicker}>
            <CalendarDays className="size-5 shrink-0 text-orange" />
            <span>
              <span className="block text-xs font-medium text-muted">Departure</span>
              <span className="block text-[15px] font-bold text-navy">{formatDate(date)}</span>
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
        <div className={`${cell} xl:w-[180px] xl:shrink-0 ${divider}`}>
          <Listbox
            label="Passengers"
            value={pax}
            onChange={setPax}
            options={[1, 2, 3, 4, 5, 6].map((n) => ({ value: n, label: `${n} Adult${n > 1 ? "s" : ""}` }))}
            icon={<Users className="size-5" />}
            className="h-12 xl:h-[60px]"
            align="right"
          />
        </div>
        <div className="p-3 md:col-span-2 xl:p-0 xl:pl-2">
          <button
            type="submit"
            className="flex h-14 w-full items-center justify-center gap-2.5 rounded-[18px] bg-orange px-8 text-base font-semibold text-white shadow-[0_10px_24px_-10px_rgb(241_90_36/0.9)] transition hover:bg-orange-600 active:scale-[0.99] xl:h-[72px] xl:w-auto xl:min-w-[200px]"
          >
            <Search className="size-5" />
            Search buses
          </button>
        </div>
      </div>
      {error && (
        <p role="alert" className="px-5 pb-4 text-sm font-medium text-orange-600">
          {error}
        </p>
      )}
    </form>
  );
}
