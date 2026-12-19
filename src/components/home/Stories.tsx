import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { articles } from "@/data/content";
import { asset } from "@/lib/asset";
import { Reveal } from "@/components/ui/Reveal";

export function Stories() {
  return (
    <section id="stories" aria-labelledby="stories-title" className="container-x py-16 sm:py-24">
      <Reveal>
        <h2 id="stories-title" className="text-[30px] leading-tight font-bold sm:text-[40px]">
          Travel tips &amp; updates
        </h2>
      </Reveal>
      <div className="mt-10 space-y-6 sm:space-y-8">
        {articles.map((a, i) => (
          <Reveal key={a.slug}>
            <article className="group grid items-center gap-6 overflow-hidden rounded-[28px] border border-line bg-white md:grid-cols-2 md:gap-0">
              <Link
                href={`/tips/${a.slug}/`}
                tabIndex={-1}
                aria-hidden
                className={`relative block aspect-[16/10] overflow-hidden md:aspect-auto md:h-full md:min-h-[360px] ${i % 2 ? "md:order-2" : ""}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={asset(a.image)}
                  alt=""
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.035]"
                />
              </Link>
              <div className="px-6 pb-8 sm:px-10 md:py-12 lg:px-14">
                <p className="text-sm font-semibold tracking-[0.08em] text-orange uppercase">{a.tag}</p>
                <h3 className="mt-3 text-[26px] leading-tight font-bold sm:text-[32px]">
                  <Link href={`/tips/${a.slug}/`} className="hover:text-orange">
                    {a.title}
                  </Link>
                </h3>
                <p className="mt-4 max-w-[460px] text-[17px] leading-relaxed text-metro">{a.summary}</p>
                <Link
                  href={`/tips/${a.slug}/`}
                  className="mt-7 inline-flex h-12 items-center gap-2 rounded-full border border-navy/15 px-5 text-[15px] font-semibold transition hover:border-navy/40"
                  aria-label={`Read guide: ${a.title}`}
                >
                  Read guide
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
