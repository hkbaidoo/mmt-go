import { getBooking } from "@/lib/bookings";
import { decodeTicket, type TicketPayload } from "@/lib/ticket";
import { todayISO } from "@/lib/journey";

export type ScanResult =
  | { status: "valid"; ticket: TicketPayload; sample?: boolean }
  | { status: "cancelled" | "expired" | "unknown"; ticket: TicketPayload }
  | { status: "invalid"; raw: string };

/** Validates a scanned code against bookings stored on this device. A real system would ask the ticketing API. */
export function verifyScan(raw: string): ScanResult {
  const ticket = decodeTicket(raw);
  if (!ticket) return { status: "invalid", raw };
  if (ticket.ref === "MMT-SAMPLE") return { status: "valid", ticket, sample: true };
  const booking = getBooking(ticket.ref);
  if (!booking) return { status: "unknown", ticket };
  if (booking.status === "cancelled") return { status: "cancelled", ticket };
  if (booking.date < todayISO()) return { status: "expired", ticket };
  return { status: "valid", ticket };
}
