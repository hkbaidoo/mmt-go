import { Hero } from "@/components/home/Hero";
import { BookingWidget } from "@/components/booking/BookingWidget";
import { PopularRoutes } from "@/components/home/PopularRoutes";
import { DownloadBanner } from "@/components/home/DownloadBanner";
import { TrackSection } from "@/components/home/TrackSection";
import { WeeklyPass } from "@/components/home/WeeklyPass";
import { Tickets } from "@/components/home/Tickets";
import { HowItWorks } from "@/components/home/HowItWorks";
import { Stories } from "@/components/home/Stories";
import { Faq } from "@/components/home/Faq";

export default function Home() {
  return (
    <>
      <Hero />
      <div id="book" className="container-x relative z-10 -mt-12 sm:-mt-14">
        <BookingWidget />
      </div>
      <PopularRoutes />
      <DownloadBanner />
      <TrackSection />
      <WeeklyPass />
      <Tickets />
      <HowItWorks />
      <Stories />
      <Faq />
    </>
  );
}
