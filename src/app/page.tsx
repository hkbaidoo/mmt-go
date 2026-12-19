import { Hero } from "@/components/home/Hero";
import { PopularRoutes } from "@/components/home/PopularRoutes";
import { DownloadBanner } from "@/components/home/DownloadBanner";
import { TrackSection } from "@/components/home/TrackSection";
import { HowItWorks } from "@/components/home/HowItWorks";
import { Stories } from "@/components/home/Stories";
import { Faq } from "@/components/home/Faq";

/** Section order follows the Figma page "Overland" (5:475). */
export default function Home() {
  return (
    <>
      <Hero />
      <PopularRoutes />
      {/* Grey band (30:831): app banner, tracking map and travel tips with dividers. */}
      <div className="bg-band pt-12 pb-16 sm:pt-[123px] sm:pb-[173px]">
        <DownloadBanner />
        <div className="container-x">
          <hr className="mt-12 mb-10 border-[#dcdee3] sm:mt-[71px] sm:mb-[63px]" />
        </div>
        <TrackSection />
        <div className="container-x">
          <hr className="mt-12 mb-10 border-[#dcdee3] sm:mt-[66px] sm:mb-[61px]" />
        </div>
        <Stories />
      </div>
      <HowItWorks />
      <Faq />
    </>
  );
}
