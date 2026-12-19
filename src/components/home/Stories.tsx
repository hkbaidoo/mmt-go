import Link from "next/link";
import { articles, type Article } from "@/data/content";
import { asset } from "@/lib/asset";
import { Reveal } from "@/components/ui/Reveal";

/** Featured tips for the bento grid (Figma 30:849): one large card, two stacked. */
const FEATURED = ["keep-your-trip-handy-offline", "two-day-weekend-deal", "market-day-in-community-1"];

/* eslint-disable @next/next/no-img-element */
function TipCard({ a, large }: { a: Article; large?: boolean }) {
  return (
    <article className="group relative isolate flex h-full overflow-hidden rounded-[22px] bg-[#1e1e1e]">
      <img
        src={asset(a.image)}
        alt={a.imageAlt}
        loading="lazy"
        className="absolute inset-0 -z-20 h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.04]"
      />
      {/* Figma overlay: transparent → #121419 from roughly a quarter of the way down. */}
      <img
        src={asset(large ? "/figma/tip-overlay-large.svg" : "/figma/tip-overlay-small.svg")}
        alt=""
        className={`absolute -z-10 max-w-none ${
          large ? "top-[-9.76%] left-[-4.58%] h-[111.16%] w-[108.17%]" : "top-[-58.8%] left-[-10.14%] h-[164.81%] w-[116.75%]"
        }`}
      />
      <div
        className={`mt-auto w-full max-w-[468px] [text-shadow:0_1px_14px_rgb(0_0_0/0.45)] ${
          large ? "px-6 pb-7 sm:px-[56px] sm:pb-[64px]" : "px-6 pb-6 sm:px-[26px] sm:pb-[31px]"
        }`}
      >
        <p className="text-[13px] font-bold tracking-[0.167em] text-orange uppercase sm:text-[15.5px]">{a.tag}</p>
        <h3 className="pt-[12px] text-[26px] leading-[1.2] font-semibold tracking-[-0.02em] text-white sm:pt-[15.5px] sm:text-[clamp(26px,2.35vw,33.6px)]">
          <Link href={`/tips/${a.slug}/`} className="after:absolute after:inset-0 after:content-['']">
            {a.title}
          </Link>
        </h3>
        <span
          aria-hidden
          className={`relative inline-flex h-12 items-center gap-3 rounded-full border-[1.3px] border-white px-5 text-[17px] font-semibold tracking-[-0.02em] text-white transition group-hover:bg-white/15 sm:h-[59.7px] sm:px-[30px] sm:text-[20.76px] ${
            large ? "mt-6 sm:mt-[32px]" : "mt-5 sm:mt-[24.6px]"
          }`}
        >
          {a.cta ?? "Read guide"}
          <img src={asset("/figma/chevron-small-white.svg")} alt="" width={8.9} height={16.9} className="shrink-0 transition group-hover:translate-x-0.5" />
        </span>
      </div>
    </article>
  );
}

export function Stories() {
  const [big, ...rest] = FEATURED.map((slug) => articles.find((a) => a.slug === slug)!);
  return (
    <section id="stories" aria-labelledby="stories-title" className="container-x py-16 sm:py-24">
      <Reveal className="flex items-center justify-between gap-4">
        <h2 id="stories-title" className="text-[30px] leading-tight font-semibold tracking-[-0.014em] sm:text-[36px]">
          Travel Tips
        </h2>
        <Link href="/tips/" className="group inline-flex items-center gap-2.5 pr-1.5 text-[15px] font-semibold tracking-[-0.014em] text-[#6f6f6f] hover:text-navy sm:text-[17px]">
          All travel tips
          <img src={asset("/figma/chevron-small-grey.svg")} alt="" width={5.83} height={11.67} className="transition group-hover:translate-x-0.5" />
        </Link>
      </Reveal>
      <div className="mt-8 grid gap-5 sm:mt-[42px] lg:grid-cols-[651fr_550fr] lg:gap-[41.5px]">
        <Reveal className="aspect-[4/5] sm:aspect-[16/11] lg:aspect-square">
          <TipCard a={big} large />
        </Reveal>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1 lg:grid-rows-2 lg:gap-[46.7px]">
          {rest.map((a, i) => (
            <Reveal key={a.slug} delay={0.08 * (i + 1)} className="aspect-[4/3] sm:aspect-[550/400] lg:aspect-auto">
              <TipCard a={a} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
