import type { Metadata } from "next";
import Link from "next/link";
import { articles } from "@/data/content";
import { asset } from "@/lib/asset";

export const metadata: Metadata = { title: "Travel tips" };

export default function TipsIndex() {
  return (
    <div className="container-x py-10 sm:py-16">
      <h1 className="text-[34px] font-semibold tracking-[-0.02em] sm:text-[46px]">Travel tips</h1>
      <p className="mt-2 max-w-xl text-metro">Guides, deals and local know-how for riding MMT Go around Greater Accra.</p>
      <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {articles.map((a) => (
          <li key={a.slug}>
            <Link href={`/tips/${a.slug}/`} className="group block">
              <div className="aspect-[4/3] overflow-hidden rounded-[22px] bg-surface">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={asset(a.image)} alt={a.imageAlt} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
              </div>
              <p className="mt-4 text-[13px] font-bold tracking-[0.14em] text-orange uppercase">
                {a.tag} · {a.readMinutes} min read
              </p>
              <h2 className="mt-1.5 text-xl font-semibold tracking-[-0.02em] group-hover:text-orange">{a.title}</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-metro">{a.summary}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
