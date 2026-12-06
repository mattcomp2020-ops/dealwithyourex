import type { Metadata } from "next";
import Link from "next/link";
import { formatPrice, getService } from "@/lib/services";

export const metadata: Metadata = {
  title: "About us",
  description:
    "Why we started Deal With Your Ex, and why 5% of our profits goes to a fund that helps people in domestic violence situations use our service.",
};

// What the fund can pay for, in the words of the job rather than the product name.
const fundHelps = [
  { slug: "belongings-exchange", job: "Getting their belongings back without going near their ex" },
  { slug: "move-out-coordination", job: "Planning and coordinating a move-out" },
  { slug: "clean-break-admin", job: "Separating phone plans, bills, accounts and passwords" },
  { slug: "communication-buffer", job: "Handling messages with their ex so they don't have to" },
];

export default function AboutPage() {
  return (
    <>
      <section className="container-x pb-12 pt-14 sm:pt-20">
        <h1 className="max-w-3xl font-display text-5xl font-extrabold leading-[1.02] tracking-tight sm:text-7xl">
          Why we started Deal With Your Ex.
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted sm:text-xl">
          We wanted a way to handle the practical side of a breakup without having to face your ex, including for
          people who can&apos;t safely face theirs.
        </p>
      </section>

      {/* Our story */}
      <section className="container-x">
        <article className="card mx-auto max-w-3xl overflow-hidden">
          <div className="tape h-4 border-b-2 border-ink" aria-hidden="true" />
          <div className="space-y-5 px-6 py-8 text-lg leading-relaxed sm:px-12 sm:py-12">
            <p>
              A breakup leaves behind a list of practical jobs, and nearly all of them mean talking to your ex: getting
              your things back, sorting out the lease, splitting the phone plan, agreeing on a day to move out.
            </p>
            <p>
              We built a service that does those jobs for you. You tell us what needs to happen. A neutral coordinator
              deals with your ex, books the courier or movers, and keeps a written record of every step.
            </p>
            <p>
              We also had a more personal reason. Some of us have been with partners who had been in abusive
              relationships, and we saw how hard it was for them to go back for their belongings, or even answer a text
              from that person. A calm, neutral person in the middle would have helped them. It would have helped us
              too.
            </p>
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
              The fund helps pay for our services for people leaving abusive relationships. It can go toward any of
              them, including:
            </p>
            <ul className="mt-6 divide-y-2 divide-ink/10 rounded-2xl border-2 border-ink bg-cream text-ink shadow-[5px_5px_0_0_var(--color-pink)]">
              {fundHelps.map((f) => {
                const s = getService(f.slug)!;
                return (
                  <li key={f.slug} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-5 py-4">
                    <span className="font-semibold">{f.job}</span>
                    <span className="text-sm text-muted">
                      {s.name}, normally {formatPrice(s.price)}
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="mt-8 leading-relaxed text-cream/85">
              We&apos;re a logistics service, not a crisis service. In these cases we work with the person&apos;s
              advocate and follow their safety plan, and we never tell their ex anything they haven&apos;t approved.
            </p>
            <p className="mt-4 leading-relaxed text-cream/85">
              We&apos;re still setting up how people apply. If you need help now, or you&apos;re an advocate working with
              someone who does,{" "}
              <Link href="/contact" className="font-bold text-cream underline decoration-pink decoration-[3px] underline-offset-4">
                contact us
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
            . If you think someone may be watching your phone or computer, use a device they can&apos;t access.
          </p>
        </div>
      </section>

      {/* Calm close: no sales pitch after the safety content */}
      <section className="container-x mt-16">
        <div className="mx-auto flex max-w-3xl flex-col gap-6 border-t-2 border-ink/15 pt-10 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-extrabold">Questions about us or the fund?</h2>
            <p className="mt-1 text-muted">We reply within one business day, and nothing you send is shared with your ex.</p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link href="/contact" className="btn-dark">
              Contact us
            </Link>
            <Link href="/how-it-works" className="btn-outline">
              How it works
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
