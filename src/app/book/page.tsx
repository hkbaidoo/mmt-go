import type { Metadata } from "next";
import { Suspense } from "react";
import { BookingFlow } from "@/components/booking/BookingFlow";

export const metadata: Metadata = { title: "Book a ride" };

export default function BookPage() {
  return (
    <Suspense fallback={<div className="container-x py-16 text-muted">Loading buses…</div>}>
      <BookingFlow />
    </Suspense>
  );
}
