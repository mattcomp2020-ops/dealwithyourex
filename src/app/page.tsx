import Link from "next/link";
import { CtaBand } from "@/components/cta-band";
import { ServiceCard } from "@/components/service-card";
import { services } from "@/lib/services";

const steps = [
  {
    title: "Tell us what's going on",
    body: "Create a free account or reach out. Share as much or as little as you're comfortable with. Everything stays confidential.",
  },
  {
    title: "Pick your plan",
    body: "Book a single service or combine a few. Pay securely online with transparent, upfront pricing.",
  },
  {
    title: "We take it from there",
    body: "Your coordinator handles the scheduling, the logistics and the awkward conversations, and keeps you updated the whole way.",
  },
];

const promises = [
  { title: "Discreet", body: "Your situation stays between you and your coordinator. No judgment, ever." },
  { title: "Neutral", body: "We keep every interaction calm, civil and factual, even when emotions run high." },
  { title: "Documented", body: "Inventories, photos and written logs, so there's never a he-said-she-said." },
  { title: "Lawful", body: "We work within the law and bring in licensed attorneys when legal help is needed." },
];

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-x-0 top-0 -z-10 h-[520px] bg-gradient-to-b from-sand to-cream" aria-hidden="true" />
        <div className="container-x grid items-center gap-12 pt-16 pb-20 sm:pt-24 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <p className="eyebrow">Breakup logistics, handled</p>
            <h1 className="mt-4 font-display text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
              Breakups are hard. <span className="text-ember">Dealing with your ex</span> doesn&apos;t have to be.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
              Moving out, swapping belongings, untangling shared bills, finding the right lawyer. We
              handle the practical side of a breakup so you can focus on yourself.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/signup" className="btn-primary px-6 py-3 text-base">
                Get started
              </Link>
              <Link href="/services" className="btn-outline px-6 py-3 text-base">
                See services &amp; pricing
              </Link>
            </div>
            <p className="mt-6 text-sm text-muted">Free account · Secure payments by Stripe · Confidential</p>
          </div>

          <div className="relative pb-24">
            <div className="card rotate-1 p-6 shadow-xl shadow-ink/5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold">Your move-out plan</p>
                <span className="rounded-full bg-sage-light px-2.5 py-1 text-xs font-semibold text-sage">On track</span>
              </div>
              <ul className="mt-5 space-y-3.5 text-sm">
                {[
                  ["Movers booked for Saturday 9am", true],
                  ["Belongings inventoried (142 items)", true],
                  ["Utilities transfer requested", true],
                  ["Coordinator on site move day", false],
                  ["Keys returned & walkthrough", false],
                ].map(([label, done]) => (
                  <li key={label as string} className="flex items-center gap-3">
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                        done ? "border-sage bg-sage text-white" : "border-line"
                      }`}
                      aria-hidden="true"
                    >
                      {done && (
                        <svg viewBox="0 0 20 20" className="h-3 w-3" fill="currentColor">
                          <path d="M16.7 5.3a1 1 0 010 1.4l-8 8a1 1 0 01-1.4 0l-4-4a1 1 0 111.4-1.4L8 12.6l7.3-7.3a1 1 0 011.4 0z" />
                        </svg>
                      )}
                    </span>
                    <span className={done ? "text-muted line-through decoration-muted/40" : ""}>{label as string}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="card absolute bottom-0 -left-2 max-w-[250px] -rotate-2 p-4 shadow-lg shadow-ink/5 sm:-left-8">
              <p className="text-xs font-semibold text-sage">Message from your coordinator</p>
              <p className="mt-1.5 text-sm leading-snug">
                &ldquo;All set for Saturday. You don&apos;t need to be there. I&apos;ll send photos when it&apos;s done.&rdquo;
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="container-x pt-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">What we do</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              Every practical part of a breakup
            </h2>
          </div>
          <Link href="/services" className="text-sm font-semibold text-ember hover:text-ember-dark">
            View all services →
          </Link>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <ServiceCard key={s.slug} service={s} />
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="container-x mt-24">
        <div className="rounded-3xl bg-sage-light/70 px-6 py-14 sm:px-12">
          <p className="eyebrow text-sage">How it works</p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">Three steps to a clean break</h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {steps.map((step, i) => (
              <li key={step.title}>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-sage font-display text-lg font-semibold text-white">
                  {i + 1}
                </span>
                <h3 className="mt-4 text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Promises */}
      <section className="container-x mt-24">
        <p className="eyebrow">Our promise</p>
        <h2 className="mt-3 max-w-2xl font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          Calm, professional help when everything feels chaotic
        </h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {promises.map((p) => (
            <div key={p.title} className="border-t-2 border-ember pt-5">
              <h3 className="font-semibold">{p.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{p.body}</p>
            </div>
          ))}
        </div>
      </section>

      <CtaBand />
    </>
  );
}
