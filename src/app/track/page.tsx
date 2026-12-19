import type { Metadata } from "next";
import { Suspense } from "react";
import { TrackView } from "@/components/trips/TrackView";

export const metadata: Metadata = { title: "Track your bus" };

export default function TrackPage() {
  return (
    <Suspense fallback={<div className="container-x py-16 text-muted">Loading map…</div>}>
      <TrackView />
    </Suspense>
  );
}
