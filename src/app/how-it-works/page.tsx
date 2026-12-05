import type { Metadata } from "next";
import { CtaBand } from "@/components/cta-band";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = { title: "How it works" };

const steps = [
  {
    title: "Create your free account",
    body: "Sign up in under a minute. Your account is where you book services, pay securely and see the status of everything we're handling for you.",
  },
  {
    title: "Book a service",
    body: "Choose from our services and tell us the details: who, where, when and anything we should know. Payment is handled securely by Stripe; we never see your card number.",
  },
  {
    title: "Meet your coordinator",
    body: "Within one business day, a dedicated coordinator reaches out to confirm the plan, ask any questions and set the schedule.",
  },
  {
    title: "We handle the logistics",
    body: "Your coordinator does the scheduling, the messaging, the bookings and the paperwork, and when something physical has to move, books and manages the courier or movers. You get updates and a written record of everything.",
  },
  {
    title: "Clean break, documented",
    body: "When it's done you get a final summary: what happened, what was exchanged and anything still outstanding, so nothing comes back to bite you.",
  },
];

export default function HowItWorksPage() {
  return (
    <>
      <PageHeader
        eyebrow="🪄 How it works"
        title="A calm process for a very messy situation."
        intro="One idea runs through everything we do: you shouldn't have to handle the stressful parts alone."
      />
      <section className="container-x">
        <ol className="relative max-w-3xl space-y-10 border-l-2 border-dashed border-ink pl-8 sm:pl-10">
          {steps.map((step, i) => (
            <li key={step.title} className="relative">
              <span className="absolute -left-[3.05rem] flex h-9 w-9 items-center justify-center rounded-full border-2 border-ink bg-pink font-display font-extrabold text-ink sm:-left-[3.55rem]">
                {i + 1}
              </span>
              <h2 className="font-display text-2xl font-extrabold">{step.title}</h2>
              <p className="mt-2 leading-relaxed text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="container-x mt-16">
        <div className="card max-w-3xl bg-teal-light p-6">
          <h2 className="font-semibold text-teal-dark">What we don&apos;t do</h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-muted">
            <li>We don&apos;t give legal advice. We connect you with independent licensed attorneys who do.</li>
            <li>We don&apos;t send anyone to your home or your ex&apos;s, except a move-day coordinator for The Clean Getaway. Everything else is coordinated remotely, with independent couriers and movers when needed.</li>
            <li>We don&apos;t remove anyone from a home. Contested move-outs go through the proper legal process.</li>
            <li>We don&apos;t send threats, harass, track or monitor anyone. Every interaction is civil and lawful.</li>
          </ul>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
