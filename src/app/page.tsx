import { Hero } from "@/components/home/Hero";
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
