import type { Metadata } from "next";
import { CtaBand } from "@/components/cta-band";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = { title: "FAQ" };

const faqs = [
  {
    q: "Is this confidential?",
    a: "Yes. Your details are only shared with the coordinator handling your case and, if you choose, an attorney you're matched with. We never share your information with your ex beyond what's needed to arrange logistics you've approved.",
  },
  {
    q: "Will my ex know I hired you?",
    a: "For services like a belongings exchange or the communication buffer, your ex will know a coordinator is acting on your behalf. That's the point: they talk to us, not you. We'll always agree with you first on exactly what gets said.",
  },
  {
    q: "Can you make my ex move out?",
    a: "We coordinate move-outs both people have agreed to. If your ex won't leave, removing them requires a legal process that depends on where you live and whose name is on the lease or deed. We'll connect you with a local attorney through Lawyer Up who can explain your options.",
  },
  {
    q: "Are you lawyers?",
    a: "No. Deal With Your Ex is not a law firm and doesn't give legal advice. Our Lawyer Up service matches you with vetted, independent licensed attorneys and gets you organized before you meet them. Attorney fees are separate.",
  },
  {
    q: "How do payments work?",
    a: "You pay online through Stripe, one of the world's most trusted payment processors. We never see or store your card details. You'll get a receipt by email and can see all your orders in your dashboard.",
  },
  {
    q: "What areas do you serve?",
    a: "Anywhere in the US. We work remotely, by phone, text and email. For belongings and move-outs we book independent local couriers and movers near you, and confirm availability before you pay.",
  },
  {
    q: "Will someone from your team come to my home?",
    a: "Only on move day for The Clean Getaway, when a neutral move-day coordinator is there to brief the movers and keep things calm. Everything else we handle remotely: for belongings, we book a vetted courier and manage it for you. Courier and mover fees are separate and quoted up front.",
  },
  {
    q: "What if I'm not safe?",
    a: "If you are in immediate danger, call 911. For free, confidential support 24/7, contact the National Domestic Violence Hotline at 1-800-799-7233 or text START to 88788. We're a logistics service, not a crisis service, but we're happy to work alongside an advocate.",
  },
  {
    q: "Can I get a refund?",
    a: "If we haven't started work on your service, contact us for a full refund. Once work is underway, we'll refund any portion we can't deliver.",
  },
];

export default function FaqPage() {
  return (
    <>
      <PageHeader eyebrow="🤔 FAQ" title="Questions you're probably wondering about." />
      <section className="container-x max-w-3xl space-y-3">
        {faqs.map((f) => (
          <details key={f.q} className="card group p-5 open:pb-6">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
              {f.q}
              <span className="text-xl text-pink-dark transition-transform group-open:rotate-45" aria-hidden="true">+</span>
            </summary>
            <p className="mt-3 leading-relaxed text-muted">{f.a}</p>
          </details>
        ))}
      </section>
      <CtaBand />
    </>
  );
}
