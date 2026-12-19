"use client";

import { useSyncExternalStore } from "react";
import type { AreaId } from "@/data/networks";

export type PaymentMethod = "mtn" | "telecel" | "at" | "card";
export type BookingStatus = "confirmed" | "cancelled";

export interface Passenger {
  name: string;
}

export interface Booking {
  ref: string;
  status: BookingStatus;
  area: AreaId;
  routeId: string;
  towards: string;
  from: string;
  to: string;
  date: string;
  departAt: string;
  arriveAt: string;
  minutes: number;
  passengers: Passenger[];
  contact: { phone: string; email?: string };
  farePerRider: number;
  /** Present for round trips: the bus back from `to` to `from` on the same day. */
  returnLeg?: { routeId: string; towards: string; departAt: string; arriveAt: string; minutes: number; fare: number };
  total: number;
  payment: PaymentMethod;
  createdAt: string;
}

export const paymentLabels: Record<PaymentMethod, string> = {
  mtn: "MTN Mobile Money",
  telecel: "Telecel Cash",
  at: "AT Money",
  card: "Bank card",
};

const KEY = "mmtgo.bookings.v1";
const listeners = new Set<() => void>();
let cache: Booking[] | null = null;
const EMPTY: Booking[] = [];

function read(): Booking[] {
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(KEY);
    cache = raw ? (JSON.parse(raw) as Booking[]) : [];
  } catch {
    cache = [];
  }
  return cache;
}

function write(next: Booking[]) {
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable: keep the in-memory copy for this visit */
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      l();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

/** All saved bookings, newest first. Server render sees an empty list. */
export function useBookings(): Booking[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function getBooking(ref: string) {
  return read().find((b) => b.ref === ref);
}

export function saveBooking(b: Booking) {
  write([b, ...read().filter((x) => x.ref !== b.ref)]);
}

export function cancelBooking(ref: string) {
  write(read().map((b) => (b.ref === ref ? { ...b, status: "cancelled" as const } : b)));
}

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function newReference() {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return "MMT-" + Array.from(bytes, (n) => ALPHABET[n % ALPHABET.length]).join("");
}

/** Departure as a Date in local time. */
export function departureDate(b: Pick<Booking, "date" | "departAt">) {
  const [y, m, d] = b.date.split("-").map(Number);
  const [hh, mm] = b.departAt.split(":").map(Number);
  return new Date(y, m - 1, d, hh, mm);
}

export function isUpcoming(b: Booking, now = new Date()) {
  const end = departureDate(b).getTime() + b.minutes * 60000;
  return b.status === "confirmed" && end >= now.getTime();
}
