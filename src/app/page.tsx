import Link from "next/link";
import { CtaBand } from "@/components/cta-band";
import { HeroBox } from "@/components/hero-box";
import { Marquee } from "@/components/marquee";
import { ServiceCard } from "@/components/service-card";
import { formatPrice, getService, services } from "@/lib/services";

const steps = [
  { emoji: "☕️", title: "Spill the tea", body: "Make a free account and tell us what's going on. It takes about two minutes, and it's completely confidential." },
  { emoji: "📞", title: "We make the calls", body: "Your coordinator handles the scheduling, the movers, the messages and the paperwork. You never have to text them again." },
  { emoji: "✨", title: "Glow up in peace", body: "Get updates and a written record of everything. Meanwhile you're out living your best life." },
];

const situations = [
  { quote: "My ex still has my PlayStation and my grandma's quilt.", tone: "bg-teal-light", tilt: "-rotate-2" },
  { quote: "We're stuck on the same lease until August.", tone: "bg-sun-light", tilt: "rotate-1" },
  { quote: "I physically cannot see them again. I just can't.", tone: "bg-pink-light", tilt: "-rotate-1" },
  { quote: "We share a phone plan, three streaming accounts and a cat.", tone: "bg-plum-light", tilt: "rotate-2" },
];

const promises = [
  { emoji: "🤐", title: "Discreet", body: "What you tell us stays with your coordinator. No judgment, ever." },
  { emoji: "🧊", title: "Drama-free", body: "We keep every interaction calm, civil and factual, even if they don't." },
  { emoji: "📸", title: "Documented", body: "Item lists, booking confirmations and written logs. Receipts, literally." },
  { emoji: "⚖️", title: "By the book", body: "We work within the law and bring in licensed attorneys when you need one." },
];

const stickers = [
  { text: "🙈 Zero awkward run-ins", className: "left-0 top-6 bg-white [--r:-6deg]" },
  { text: "🔒 Confidential", className: "right-0 top-24 bg-sun [--r:5deg]" },
  { text: "✅ Hoodie: recovered", className: "bottom-4 left-6 bg-teal [--r:4deg]" },
];

export default function Home() {
  const featured = getService("move-out-coordination")!;

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -left-24 top-24 h-72 w-72 rounded-full bg-pink-light blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-20 top-0 h-80 w-80 rounded-full bg-teal-light blur-3xl" aria-hidden="true" />
        <div className="container-x relative grid items-center gap-10 pt-12 pb-16 sm:pt-20 lg:grid-cols-[1.1fr_1fr] lg:pb-24">
          <div>
            <p className="eyebrow">💅 Breakup logistics, handled</p>
            <h1 className="mt-6 font-display text-6xl font-extrabold leading-[0.95] tracking-tight sm:text-7xl lg:text-8xl">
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
              Breakups are messy. We clean up the logistics (moving out, getting your stuff back, splitting the
              bills, finding a lawyer) so you can get back to being fabulous.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/signup" className="btn-primary px-7 py-4 text-base">
                Make it our problem →
              </Link>
              <Link href="/services" className="btn-outline px-7 py-4 text-base">
                See services &amp; prices
              </Link>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
              <li>🔐 Secure payments by Stripe</li>
              <li>🤫 Totally confidential</li>
              <li>⚡ Reply within 1 business day</li>
            </ul>
          </div>

          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="relative px-4 py-10 sm:px-10">
              <HeroBox />
            </div>
            {stickers.map((s) => (
              <span
                key={s.text}
                className={`absolute rotate-[var(--r)] rounded-full border-2 border-ink px-4 py-2 text-sm font-bold shadow-[3px_3px_0_0_var(--color-ink)] motion-safe:animate-float ${s.className}`}
              >
                {s.text}
              </span>
            ))}
          </div>
        </div>
      </section>

      <Marquee />

      {/* Services */}
      <section className="container-x pt-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">🧰 Pick your problem</p>
            <h2 className="mt-5 max-w-2xl font-display text-4xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl">
              Whatever the mess, we&apos;ve got a service for it.
            </h2>
          </div>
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

      {/* Featured */}
      <section className="container-x mt-24">
        <div className="card grid overflow-hidden lg:grid-cols-2">
          <div className="relative flex min-h-72 items-center justify-center border-b-2 border-ink bg-pink p-10 lg:border-b-0 lg:border-r-2">
            <span className="absolute left-5 top-5 -rotate-3 rounded-full border-2 border-ink bg-sun px-3 py-1 text-xs font-extrabold uppercase tracking-wide">
              ⭐ Most booked
            </span>
            <span className="text-[9rem] leading-none drop-shadow-[6px_6px_0_var(--color-ink)]" aria-hidden="true">
              {featured.emoji}
            </span>
          </div>
          <div className="p-7 sm:p-10">
            <h2 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">{featured.name}</h2>
            <p className="mt-2 text-lg font-semibold text-pink-dark">{featured.tagline}</p>
            <p className="mt-5 leading-relaxed text-muted">{featured.description}</p>
            <ul className="mt-6 grid gap-2.5 text-sm font-medium sm:grid-cols-2">
              {featured.includes.map((i) => (
                <li key={i} className="flex gap-2">
                  <span aria-hidden="true">✅</span>
                  {i}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap items-center gap-5">
              <p className="font-display text-5xl font-extrabold">{formatPrice(featured.price)}</p>
              <Link href={`/dashboard/book/${featured.slug}`} className="btn-primary px-7 py-4 text-base">
                Book the getaway
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Sound familiar */}
      <section className="container-x mt-24 text-center">
        <p className="eyebrow">👀 Sound familiar?</p>
        <h2 className="mx-auto mt-5 max-w-3xl font-display text-4xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl">
          We&apos;ve heard it all. We handle it all.
        </h2>
        <div className="mt-12 grid gap-6 text-left sm:grid-cols-2 lg:grid-cols-4">
          {situations.map((s) => (
            <figure key={s.quote} className={`relative rounded-3xl border-2 border-ink p-6 shadow-[5px_5px_0_0_var(--color-ink)] ${s.tone} ${s.tilt}`}>
              <blockquote className="font-display text-xl font-bold leading-snug">&ldquo;{s.quote}&rdquo;</blockquote>
              <span className={`absolute -bottom-3 left-8 h-6 w-6 rotate-45 border-b-2 border-r-2 border-ink ${s.tone}`} aria-hidden="true" />
            </figure>
          ))}
        </div>
        <p className="mt-12 text-muted">
          Yep. All of that. <Link href="/contact" className="font-bold text-ink underline decoration-pink decoration-[3px] underline-offset-4">Tell us yours →</Link>
        </p>
      </section>

      {/* How it works */}
      <section className="mt-24 border-y-2 border-ink bg-plum py-20 text-cream">
        <div className="container-x">
          <p className="eyebrow">🪄 How it works</p>
          <h2 className="mt-5 max-w-2xl font-display text-4xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl">
            Three steps to a clean break.
          </h2>
          <ol className="mt-12 grid gap-6 md:grid-cols-3">
            {steps.map((step, i) => (
              <li key={step.title} className="rounded-3xl border-2 border-ink bg-cream p-7 text-ink shadow-[6px_6px_0_0_var(--color-pink)]">
                <div className="flex items-center justify-between">
                  <span className="font-display text-6xl font-extrabold text-pink-dark">0{i + 1}</span>
                  <span className="text-4xl" aria-hidden="true">{step.emoji}</span>
                </div>
                <h3 className="mt-4 font-display text-2xl font-extrabold">{step.title}</h3>
                <p className="mt-2 leading-relaxed text-muted">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Promises */}
      <section className="container-x mt-24">
        <p className="eyebrow">🤝 The fine print (the nice kind)</p>
        <h2 className="mt-5 max-w-2xl font-display text-4xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl">
          Cheeky on the outside. Seriously professional on the inside.
        </h2>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {promises.map((p) => (
            <div key={p.title} className="card p-6">
              <span className="text-4xl" aria-hidden="true">{p.emoji}</span>
              <h3 className="mt-4 font-display text-xl font-extrabold">{p.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{p.body}</p>
            </div>
          ))}
        </div>
      </section>

      <CtaBand />
    </>
  );
}
