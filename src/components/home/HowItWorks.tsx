import { CalendarClock, Route, Ticket } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";

const steps = [
  {
    icon: Route,
    title: "Find your route",
    text: "Choose your area, then your boarding and drop-off stops. Only stops on the same line are offered, so every trip is a direct ride.",
  },
  {
    icon: CalendarClock,
    title: "Pick a departure",
    text: "Compare departure times, journey length, seats left and fares in Ghana cedis. Book for up to six adults.",
  },
  {
    icon: Ticket,
    title: "Save your ticket",
    text: "Pay with mobile money or card and get a QR ticket at once. Keep it in My Trips and track your bus to the stop.",
  },
];

export function HowItWorks() {
  return (
    <section id="services" aria-labelledby="how-title" className="container-x py-16 sm:py-24">
      <Reveal>
        <p className="text-sm font-semibold tracking-[0.12em] text-orange uppercase">Services</p>
        <h2 id="how-title" className="mt-3 text-[30px] leading-tight font-bold sm:text-[40px]">
          How MMT Go works
        </h2>
      </Reveal>
      <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8 lg:gap-14">
        {steps.map((s, i) => (
          <Reveal key={s.title} delay={i * 0.08}>
            <li className="list-none">
              <span className="grid size-16 place-items-center rounded-[20px] bg-peach text-orange">
                <s.icon className="size-7" strokeWidth={1.7} />
              </span>
              <h3 className="mt-6 text-xl font-bold">
                <span className="text-orange">{i + 1}.</span> {s.title}
              </h3>
              <p className="mt-3 text-[16px] leading-relaxed text-metro">{s.text}</p>
            </li>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
