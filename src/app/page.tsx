import Link from "next/link";
import { CtaBand } from "@/components/cta-band";
import { HeroBox } from "@/components/hero-box";
import { Marquee } from "@/components/marquee";
import { ServiceCard } from "@/components/service-card";
import { formatPrice, getService, services } from "@/lib/services";

// Each situation points at the service that handles it.
const situations = [
  {
    quote: "My ex still has my PlayStation and my grandma's quilt.",
    slug: "belongings-exchange",
    answer: "We agree the item list with them and send a courier.",
    tone: "bg-teal-light",
  },
  {
    quote: "We're stuck on the same lease until August.",
    slug: "move-out-coordination",
    answer: "Movers, timing, utilities, and a coordinator there on move day.",
    tone: "bg-sun-light",
  },
  {
    quote: "I physically cannot see them again. I just can't.",
    slug: "communication-buffer",
    answer: "They message us. You read a weekly summary, if you want to.",
    tone: "bg-pink-light",
  },
  {
    quote: "We share a phone plan, three streaming accounts and a cat.",
    slug: "clean-break-admin",
    answer: "Every shared account found, split or closed. The cat is a conversation.",
    tone: "bg-plum-light",
  },
];

// A made-up sample case, labeled as such on the page.
const sampleItems = [
  { text: "PlayStation 5 + 2 controllers", kept: true },
  { text: "Grandma's quilt (blue & white)", kept: true },
  { text: "Grey hoodie (the good one)", kept: true },
  { text: "Cast iron pan", kept: true },
  { text: "Air fryer", kept: false },
];

const sampleLog = [
  { at: "Mar 12 · 10:04 AM", text: "Coordinator emailed Sam with the proposed item list." },
  { at: "Mar 13 · 2:31 PM", text: "Sam agreed to the list. Air fryer stays with Sam." },
  { at: "Mar 14 · 9:15 AM", text: "Courier booked for Saturday, 10–12. Quote $85, approved by you." },
  { at: "Mar 16 · 10:42 AM", text: "Courier collected 3 boxes and the quilt. Count confirmed with Sam." },
];

const recordPoints = [
  { dot: "bg-teal", lead: "Time-stamped.", body: "Entries can't be back-dated or quietly edited. Corrections are added as new entries." },
  { dot: "bg-sun", lead: "Yours.", body: "Download it anytime as a single file." },
  { dot: "bg-pink", lead: "Private.", body: "Only you and your coordinator can see it." },
];

const process = [
  { lead: "You tell us what's going on.", body: "A free account and a short form. It takes about two minutes and nobody else sees it." },
  {
    lead: "A coordinator takes it from there.",
    body: "Within one business day they call you, agree the plan, then contact your ex, book the courier or movers and handle the back-and-forth.",
  },
  { lead: "You get the record.", body: "Updates as things happen, and the full written log when it's done." },
];

const thread = [
  { from: "us", text: "Hi Sam, this is Dana from Deal With Your Ex, coordinating for Alex. Could a courier collect the agreed items Saturday between 10 and 12?" },
  { from: "ex", text: "fine. quilt's in the hall closet. tell alex the pan is NOT theirs" },
  { from: "us", text: "Thanks. The pan is on the list you both agreed on 3/13, so it's included. Saturday 10–12 is confirmed. I'll send the courier's name an hour before." },
  { from: "ex", text: "ok" },
];

const limits = [
  { lead: "Give legal advice.", body: "We're not lawyers. Lawyer Up matches you with an independent one who is." },
  { lead: "Show up at anyone's door.", body: "The one exception: a coordinator on move day for The Clean Getaway. Everything else is done remotely." },
  { lead: "Make anyone move out.", body: "We plan move-outs both people agreed to. Contested ones go through the legal process." },
  { lead: "Threaten, track or snoop.", body: "Every message is civil and factual, and everything we do is legal." },
];

const handoff = [
  ["From", "Sam's place"],
  ["To", "You. Not Sam."],
  ["Items", "3 boxes, 1 quilt"],
  ["Courier", "Booked, briefed"],
  ["You", "Don't have to be there"],
];

const sectionTitle = "font-display text-4xl font-extrabold leading-[1.02] tracking-tight sm:text-5xl";

export default function Home() {
  const lowest = Math.min(...services.map((s) => s.price));

  return (
    <>
      {/* Hero */}
      <section className="container-x grid items-center gap-10 pb-16 pt-14 sm:pt-20 lg:grid-cols-[1.1fr_1fr] lg:pb-24">
        <div>
          <h1 className="font-display text-6xl font-extrabold leading-[0.95] tracking-tight sm:text-7xl lg:text-8xl">
            Your ex.
            <br />
            Our{" "}
            <span className="relative inline-block whitespace-nowrap">
              <span className="relative z-10">problem.</span>
              <svg className="absolute -bottom-2 left-0 z-0 w-full" viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true">
                <path d="M4 16 C 60 4, 120 22, 180 10 S 270 6, 296 14" className="stroke-pink" strokeWidth="10" fill="none" strokeLinecap="round" />
              </svg>
            </span>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-muted sm:text-xl">
            We get your stuff back, plan the move-out, split the shared accounts and do the talking with your ex. Then
            we hand you a written record of every step.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/signup" className="btn-primary px-7 py-4 text-base">
              Make it our problem →
            </Link>
            <Link href="/services" className="btn-outline px-7 py-4 text-base">
              See services &amp; prices
            </Link>
          </div>
          <p className="mt-8 text-sm font-semibold text-muted">
            Services from {formatPrice(lowest)} · Payments by Stripe · Not a law firm
          </p>
        </div>

        <div className="mx-auto w-full max-w-md lg:max-w-none">
          <HeroBox />
          <div className="relative -mt-10 ml-auto mr-2 w-64 rounded-lg border-2 border-ink bg-white p-4 font-mono text-xs leading-relaxed shadow-[4px_4px_0_0_var(--color-ink)]">
            <p className="mb-2 flex items-center justify-between border-b-2 border-dashed border-ink/30 pb-2 font-display text-sm font-extrabold tracking-wide">
              <span>HANDOFF</span>
              <span className="text-pink-dark">SAT 10–12</span>
            </p>
            <dl className="grid grid-cols-[4.5rem_1fr]">
              {handoff.map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="uppercase text-muted">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <Marquee />

      {/* Which one is you */}
      <section className="border-b-2 border-ink bg-white py-16 sm:py-20">
        <div className="container-x">
          <h2 className={sectionTitle}>Which one is you?</h2>
          <p className="mt-3 max-w-xl text-muted">Pick the one that sounds like your week. Here&apos;s what we&apos;d do about it.</p>
          <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {situations.map((s) => {
              const service = getService(s.slug)!;
              return (
                <Link key={s.slug} href={`/services#${s.slug}`} className="group block rounded-3xl focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-pink">
                  <figure className={`relative rounded-3xl border-2 border-ink p-6 shadow-[5px_5px_0_0_var(--color-ink)] transition-transform motion-safe:group-hover:-translate-y-1 ${s.tone}`}>
                    <blockquote className="font-display text-xl font-bold leading-snug">&ldquo;{s.quote}&rdquo;</blockquote>
                    <span className={`absolute -bottom-3 left-8 h-6 w-6 rotate-45 border-b-2 border-r-2 border-ink ${s.tone}`} aria-hidden="true" />
                  </figure>
                  <p className="mt-6 pl-2 text-sm font-bold">
                    {service.name} · {formatPrice(service.price)} <span className="text-pink-dark" aria-hidden="true">→</span>
                  </p>
                  <p className="pl-2 text-sm text-muted">{s.answer}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="container-x pt-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="max-w-2xl font-display text-4xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl">
            Six services. Flat prices.
          </h2>
          <Link href="/services" className="btn-outline">
            Compare all services
          </Link>
        </div>
        <div className="mt-12 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <ServiceCard key={s.slug} service={s} />
          ))}
        </div>
      </section>

      {/* The written record */}
      <section className="container-x mt-24">
        <div className="grid items-start gap-12 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="lg:sticky lg:top-36">
            <h2 className={sectionTitle}>Everything gets written down.</h2>
            <p className="mt-5 text-lg leading-relaxed text-muted">
              Every service ends with a record like this one: what was agreed, who said what, when things moved. It lives in
              your case file, and you can export it if a landlord, a lawyer or a court ever asks.
            </p>
            <ul className="mt-6 space-y-3 text-[15px]">
              {recordPoints.map((p) => (
                <li key={p.lead} className="flex gap-3">
                  <span className={`mt-1.5 h-3 w-3 shrink-0 rounded-full border-2 border-ink ${p.dot}`} aria-hidden="true" />
                  <span>
                    <b>{p.lead}</b> {p.body}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <article className="card overflow-hidden" aria-label="Sample handoff record">
            <div className="tape h-4 border-b-2 border-ink" aria-hidden="true" />
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-ink px-6 py-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-muted">Handoff record</p>
                <p className="font-display text-2xl font-extrabold">The Stuff Swap</p>
              </div>
              <p className="font-mono text-xs text-muted">Case DWYE-0142 · sample, names changed</p>
            </div>
            <div className="grid sm:grid-cols-[1.25fr_1fr]">
              <div className="border-b-2 border-ink px-6 pb-6 pt-4 sm:border-b-0 sm:border-r-2">
                <p className="text-xs font-bold uppercase tracking-wider text-muted">Agreed item list</p>
                <ul className="ruled mt-2 font-hand text-2xl leading-8">
                  {sampleItems.map((i) => (
                    <li key={i.text} className={i.kept ? "" : "text-muted line-through decoration-pink decoration-2"}>
                      <span aria-hidden="true">{i.kept ? "☑" : "☐"}</span> {i.text}
                    </li>
                  ))}
                  <li className="text-xl text-pink-dark">stays w/ Sam, agreed 3/13</li>
                </ul>
              </div>
              <ol className="space-y-4 px-6 py-5 text-sm">
                {sampleLog.map((e) => (
                  <li key={e.at}>
                    <p className="font-mono text-xs text-muted">{e.at}</p>
                    <p>{e.text}</p>
                  </li>
                ))}
                <li>
                  <p className="font-mono text-xs text-muted">Mar 16 · 1:20 PM</p>
                  <p>
                    <b>Delivered to you.</b> Nothing missing.
                  </p>
                </li>
              </ol>
            </div>
          </article>
        </div>
      </section>

      {/* How it works */}
      <section className="mt-24 border-y-2 border-ink bg-plum py-20 text-cream">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-4xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl">Your ex texts us now.</h2>
            <div className="mt-8 space-y-5 text-lg leading-relaxed text-cream/85">
              {process.map((p) => (
                <p key={p.lead}>
                  <b className="text-sun">{p.lead}</b> {p.body}
                </p>
              ))}
            </div>
            <Link href="/how-it-works" className="mt-8 inline-block font-bold text-cream underline decoration-pink decoration-[3px] underline-offset-4">
              More on how it works →
            </Link>
          </div>
          <div className="mx-auto w-full max-w-sm rounded-[2.5rem] border-2 border-ink bg-cream p-3 text-ink shadow-[8px_8px_0_0_var(--color-pink)]">
            <div className="rounded-[2rem] border-2 border-ink bg-white">
              <div className="flex items-center gap-3 border-b-2 border-ink px-5 py-4">
                <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-ink bg-teal-light font-display text-sm font-extrabold" aria-hidden="true">
                  S
                </span>
                <div>
                  <p className="text-sm font-bold">Sam</p>
                  <p className="text-xs text-muted">Messages handled by your coordinator, Dana</p>
                </div>
              </div>
              <div className="space-y-3 px-4 py-5 text-sm leading-snug">
                {thread.map((m, i) => (
                  <p
                    key={i}
                    className={
                      m.from === "us"
                        ? "ml-8 rounded-2xl rounded-br-md border-2 border-ink bg-teal-light px-4 py-3"
                        : "mr-12 rounded-2xl rounded-bl-md border-2 border-ink bg-cream px-4 py-3"
                    }
                  >
                    {m.text}
                  </p>
                ))}
                <p className="pt-1 text-center text-xs text-muted">Alex didn&apos;t have to read any of this.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Limits */}
      <section className="container-x mt-24">
        <div className="card grid overflow-hidden lg:grid-cols-[1fr_1.4fr]">
          <div className="border-b-2 border-ink bg-sun p-8 sm:p-10 lg:border-b-0 lg:border-r-2">
            <h2 className={sectionTitle}>Things we won&apos;t do, even if you ask nicely.</h2>
            <p className="mt-5 leading-relaxed">Knowing where the line is matters more than anything else on this page.</p>
            {/* Safety note lives inside the card so it isn't the last thing before the sign-up pitch. */}
            <p className="mt-6 border-t-2 border-ink/15 pt-5 text-sm leading-relaxed">
              If you&apos;re in danger, call 911. The National Domestic Violence Hotline is free and confidential, 24/7:{" "}
              <a href="tel:18007997233" className="whitespace-nowrap font-bold underline">
                1-800-799-7233
              </a>
              .
            </p>
          </div>
          <ul className="divide-y-2 divide-ink/10 p-4 sm:p-6">
            {limits.map((l) => (
              <li key={l.lead} className="flex gap-4 p-4">
                <span className="font-display text-2xl font-extrabold text-pink-dark" aria-hidden="true">
                  ✕
                </span>
                <div>
                  <p className="font-bold">{l.lead}</p>
                  <p className="text-sm text-muted">{l.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
