import type { Metadata } from "next";
import { LegalPage } from "@/components/layout/LegalPage";

export const metadata: Metadata = { title: "Privacy policy" };

export default function Privacy() {
  return (
    <LegalPage
      title="Privacy policy"
      updated="19 December 2026"
      sections={[
        { h: "What we collect", p: "When you book, we ask for each rider's name and a mobile number, plus an optional email. That information is kept in your browser's storage on this device." },
        { h: "Payments", p: "MMT Go never asks for, stores or transmits mobile money PINs, card numbers or bank details." },
        { h: "Location", p: "Bus tracking shows the location of buses, not riders. The ticket scanner uses your camera only while it is open, and images are processed on your device." },
        { h: "Your choices", p: "Clear your browser's site data to remove saved trips at any time. Cancelling a trip in My Trips keeps a record on this device so you can see it under Cancelled." },
        { h: "Contact", p: "Questions about privacy can be sent to help@mmtgo.example." },
      ]}
    />
  );
}
