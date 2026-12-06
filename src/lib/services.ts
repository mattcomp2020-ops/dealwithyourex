export type Service = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  includes: string[];
  /** Price in cents (USD). */
  price: number;
  note?: string;
  popular?: boolean;
  /** Short label shown in the corner of the service card. */
  badge?: string;
  /** Tailwind classes for the card's accent color (kept as literals so Tailwind sees them). */
  tone: { bg: string; soft: string };
};

// Prices are placeholders: change them here and the whole site (and Stripe Checkout) updates.
export const services: Service[] = [
  {
    slug: "breakup-game-plan",
    tone: { bg: "bg-sun", soft: "bg-sun-light" },
    name: "Breakup Game Plan",
    tagline: "Cry first. Then plan. We help with the plan part.",
    description:
      "A 60-minute private session with a breakup coordinator. We map out housing, money, shared accounts, pets and next steps so you leave with a clear, written plan.",
    includes: [
      "60-minute video or phone session",
      "Personalized written action plan",
      "Housing, finances & shared-asset checklist",
      "7 days of follow-up questions by email",
    ],
    price: 19999,
  },
  {
    slug: "belongings-exchange",
    tone: { bg: "bg-teal", soft: "bg-teal-light" },
    name: "The Stuff Swap",
    tagline: "Get your hoodie back. Skip the eye contact.",
    description:
      "We arrange the whole handoff so the two of you never have to meet: we agree the time and the item list with your ex, then book a local courier or mover to collect or deliver.",
    includes: [
      "Scheduling with your ex handled for you",
      "Agreed item list, so everyone knows what's moving",
      "Courier or mover booked and briefed for you",
      "Written record of what was handed over",
    ],
    price: 34900,
    note: "We coordinate everything remotely and don't send our own staff. The courier or mover's fee is separate and quoted before you book. If we can't reach your ex after an email, a text and a call, we'll tell you and refund everything except $150 (1.5 hours of our time at $100/hr).",
  },
  {
    slug: "move-out-coordination",
    tone: { bg: "bg-pink", soft: "bg-pink-light" },
    name: "The Clean Getaway",
    tagline: "One of you has to go. We make it graceful.",
    description:
      "End-to-end planning for an agreed move-out: movers, timing and utilities, plus a neutral move-day coordinator on site so it stays calm and on schedule.",
    includes: [
      "Moving plan and timeline",
      "Mover booking and scheduling",
      "Neutral move-day coordinator on site",
      "Agreed room-by-room list and final walkthrough",
    ],
    price: 150000,
    popular: true,
    badge: "Coordinator on site",
    note: "Moving-company fees are separate and quoted up front. For move-outs both people have agreed to. If someone won't leave, we'll connect you with an attorney about the lawful options where you live. We never remove anyone ourselves.",
  },
  {
    slug: "legal-connect",
    tone: { bg: "bg-plum-light", soft: "bg-plum-light" },
    name: "Lawyer Up",
    tagline: "The right attorney, minus the drama.",
    description:
      "We match you with a vetted, independent attorney for your situation (lease, property, custody, separation) and organize your documents and timeline before your first meeting.",
    includes: [
      "Matching with a vetted independent attorney",
      "Document and timeline preparation",
      "Questions-to-ask checklist for your consult",
      "Follow-up coordination after the meeting",
    ],
    price: 19900,
    note: "Deal With Your Ex is not a law firm and does not give legal advice. Attorney fees are separate and paid directly to the attorney.",
  },
  {
    slug: "clean-break-admin",
    tone: { bg: "bg-teal", soft: "bg-teal-light" },
    name: "Unsubscribe From Your Ex",
    tagline: "Netflix, Spotify, the phone plan. Untangled.",
    description:
      "We work through everything you shared: subscriptions, utilities, phone plans, streaming, joint bills and passwords, and get you separated and secure.",
    includes: [
      "Shared account and subscription audit",
      "Utility, lease and service transfer requests",
      "Password and device security checkup",
      "Change-of-address checklist",
    ],
    price: 39900,
  },
  {
    slug: "communication-buffer",
    tone: { bg: "bg-sun", soft: "bg-sun-light" },
    name: "The Go-Between",
    tagline: "New phone, who dis? (It's us. We'll handle it.)",
    description:
      "We handle up to 40 logistics messages with your ex (scheduling, belongings, bills) on your behalf. Every exchange stays civil, factual and documented.",
    includes: [
      "Up to 40 logistics messages on your behalf",
      "Civil, factual tone, always",
      "Full written log of every exchange",
      "Weekly summary for you",
    ],
    price: 39900,
    note: "Need more than 40 messages? We'll quote extra messages and get your OK before sending any.",
  },
];

export function getService(slug: string) {
  return services.find((s) => s.slug === slug);
}

export function formatPrice(cents: number, currency = "usd") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}
