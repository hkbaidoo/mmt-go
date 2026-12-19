import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { articles } from "@/data/content";
import { asset } from "@/lib/asset";

export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/tips/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const a = articles.find((x) => x.slug === slug);
  return { title: a?.title ?? "Travel tips", description: a?.summary };
}

export default async function ArticlePage({ params }: PageProps<"/tips/[slug]">) {
  const { slug } = await params;
  const i = articles.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const a = articles[i];
  const next = articles[(i + 1) % articles.length];
  return (
    <article className="pb-20">
      <div className="container-x pt-8 sm:pt-12">
        <Link href="/#stories" className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-navy">
          <ArrowLeft className="size-4" />
          Travel tips &amp; updates
        </Link>
        <header className="mx-auto mt-8 max-w-3xl">
          <p className="text-sm font-semibold tracking-[0.08em] text-orange uppercase">
            {a.tag} · {a.readMinutes} min read
          </p>
          <h1 className="mt-3 text-[36px] leading-[1.05] font-bold sm:text-[54px]">{a.title}</h1>
          <p className="mt-5 text-xl leading-relaxed text-metro">{a.summary}</p>
        </header>
      </div>
      <div className="mx-auto mt-10 max-w-[1200px] px-3 sm:px-5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={asset(a.image)} alt={a.imageAlt} className="aspect-[16/9] w-full rounded-[28px] object-cover sm:aspect-[21/9]" />
      </div>
      <div className="container-x">
        <div className="mx-auto mt-12 max-w-2xl space-y-8 text-[18px] leading-[1.7] text-navy/90">
          {a.body.map((b, k) => (
            <section key={k}>
              {b.heading && <h2 className="mb-2 text-2xl font-bold text-navy">{b.heading}</h2>}
              <p>{b.text}</p>
            </section>
          ))}
        </div>
        <div className="mx-auto mt-16 max-w-2xl rounded-[24px] bg-surface p-6 sm:p-8">
          <p className="text-sm font-semibold text-muted">Read next</p>
          <Link href={`/tips/${next.slug}/`} className="group mt-2 flex items-center justify-between gap-4 text-xl font-bold hover:text-orange">
            {next.title}
            <ArrowRight className="size-5 shrink-0 transition group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </article>
  );
}
