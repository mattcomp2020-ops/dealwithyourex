import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand } from "@/components/cta-band";

export const metadata: Metadata = {
  title: "About us",
  description:
    "Why we started Deal With Your Ex, and why 5% of our profits goes to a fund that helps people in domestic violence situations use our service.",
};

const fundPoints = [
  {
    lead: "It covers our services.",
    body: "Getting belongings back, moving out, separating shared accounts or having someone else handle the messages, at no cost to the person we're helping.",
  },
  {
    lead: "We follow their safety plan.",
    body: "We're a logistics service, not a crisis service. When someone is leaving an abusive relationship, we work alongside their advocate, not around them.",
  },
  {
    lead: "Nothing is shared without their OK.",
    body: "We never tell an ex anything beyond what's needed for logistics the person has approved.",
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="container-x pb-12 pt-14 sm:pt-20">
        <h1 className="max-w-3xl font-display text-5xl font-extrabold leading-[1.02] tracking-tight sm:text-7xl">
          Why we started Deal With Your Ex.
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted sm:text-xl">
          Ending a relationship comes with a pile of logistics. For most people, sorting them out with their ex is
          awkward. For some, it isn&apos;t safe.
        </p>
      </section>

      {/* The letter */}
      <section className="container-x">
        <article className="card mx-auto max-w-3xl overflow-hidden">
          <div className="tape h-4 border-b-2 border-ink" aria-hidden="true" />
          <div className="space-y-5 px-6 py-8 text-lg leading-relaxed sm:px-12 sm:py-12">
            <p>
              Most breakups end with a to-do list nobody wants. Someone has to get the PlayStation back. Someone has to
              figure out the lease, cancel the shared streaming accounts and agree on a day to move out. Usually that
              means more texts, more calls and more time in the same room as the person you&apos;re trying to move on
              from.
            </p>
            <p>
              We wanted a place where you could deal with all of that without dealing with your ex directly. You tell
              us what needs to happen. A neutral coordinator handles the back-and-forth, the bookings and the
              paperwork, and writes every step down.
            </p>
            <p>
              There&apos;s a more personal reason too. Some of us have been with partners who had been in abusive
              relationships. We saw how something as ordinary as getting your things back can feel impossible when the
              other person makes you feel unsafe. Having someone calm and neutral in the middle would have helped them,
              and it would have helped us. We think it can help a lot of other people.
            </p>
            <p className="pt-2 font-hand text-3xl text-pink-dark">The people behind Deal With Your Ex</p>
          </div>
        </article>
      </section>

      {/* The fund */}
      <section className="mt-24 border-y-2 border-ink bg-plum py-20 text-cream">
        <div className="container-x grid items-start gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="font-display text-[9rem] font-extrabold leading-none tracking-tight text-sun sm:text-[12rem]">5%</p>
            <h2 className="mt-4 font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
              of our profits goes to a fund for people in domestic violence situations.
            </h2>
          </div>
          <div>
            <p className="text-lg leading-relaxed text-cream/85">
              Leaving an abusive relationship shouldn&apos;t depend on whether you can afford help getting your things
              back. The fund pays for people in domestic violence situations to use our service.
            </p>
            <ul className="mt-8 space-y-4">
              {fundPoints.map((p) => (
                <li key={p.lead} className="rounded-2xl border-2 border-ink bg-cream p-5 text-ink shadow-[4px_4px_0_0_var(--color-pink)]">
                  <p className="font-bold">{p.lead}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{p.body}</p>
                </li>
              ))}
            </ul>
            <p className="mt-8 leading-relaxed text-cream/85">
              We&apos;re still setting up how people apply. If you need help, or you&apos;re an advocate working with
              someone who does,{" "}
              <Link href="/contact" className="font-bold text-cream underline decoration-pink decoration-[3px] underline-offset-4">
                get in touch
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      {/* Safety */}
      <section className="container-x mt-16">
        <div className="mx-auto max-w-3xl rounded-3xl border-2 border-ink bg-sun-light p-6 sm:p-8">
          <h2 className="font-display text-2xl font-extrabold">If you&apos;re not safe right now</h2>
          <p className="mt-2 leading-relaxed">
            Call 911. For free, confidential support 24/7, call the National Domestic Violence Hotline at{" "}
            <a href="tel:18007997233" className="whitespace-nowrap font-bold underline">
              1-800-799-7233
            </a>{" "}
            or text START to{" "}
            <a href="sms:88788" className="font-bold underline">
              88788
            </a>
            .
          </p>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
