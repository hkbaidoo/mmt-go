import type { Metadata } from "next";
import { Tickets } from "@/components/home/Tickets";

export const metadata: Metadata = { title: "Digital tickets" };

export default function ScanPage() {
  return (
    <div className="py-6 sm:py-10">
      <h1 className="sr-only">Digital tickets</h1>
      <Tickets />
    </div>
  );
}
