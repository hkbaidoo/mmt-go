export function LegalPage({ title, updated, sections }: { title: string; updated: string; sections: { h: string; p: string }[] }) {
  return (
    <div className="container-x py-12 sm:py-20">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-[34px] font-bold sm:text-[46px]">{title}</h1>
        <p className="mt-2 text-sm text-muted">Last updated {updated}</p>
        <p className="mt-6 rounded-2xl bg-peach p-4 text-sm">
          MMT Go is a prototype. These pages describe how the finished service is intended to work and are not a legal agreement.
        </p>
        <div className="mt-10 space-y-8 text-[17px] leading-relaxed text-navy/90">
          {sections.map((s) => (
            <section key={s.h}>
              <h2 className="mb-2 text-xl font-bold text-navy">{s.h}</h2>
              <p>{s.p}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
