import type { Metadata } from "next";
import { LegalPage } from "@/components/layout/LegalPage";

export const metadata: Metadata = { title: "Terms and conditions" };

export default function Terms() {
  return (
    <LegalPage
      title="Terms and conditions"
      updated="19 December 2026"
      sections={[
        { h: "Tickets", p: "A ticket is valid for the riders, date, departure and stops shown on it. Show the QR code to the driver when you board." },
        { h: "Fares", p: "Fares are shown in Ghana cedis before you pay and include all charges. Sample fares in this prototype are for demonstration only." },
        { h: "Changes and cancellations", p: "You can cancel an upcoming trip from My Trips. Cancelled tickets stop scanning straight away." },
        { h: "Tracking and arrival times", p: "Arrival times are estimates based on the bus's position and typical speeds. Traffic and road conditions can change them." },
        { h: "Prototype notice", p: "This website is a design prototype. Bookings, payments and tracking are simulated and no real travel is booked." },
      ]}
    />
  );
}
