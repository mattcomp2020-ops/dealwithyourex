import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { formatPrice, getService, services } from "@/lib/services";
import { stripeConfigured } from "@/lib/stripe";
import { CheckoutForm } from "./checkout-form";

export const metadata: Metadata = { title: "Book a service" };

export default async function BookPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ checkout?: string }>;
}) {
  const { slug } = await params;
  const { checkout } = await searchParams;
  const service = getService(slug);
  if (!service) notFound();
  await requireSession(`/dashboard/book/${slug}`);

  return (
    <div className="container-x py-12">
      <Link href="/services" className="text-sm font-medium text-muted hover:text-ink">← All services</Link>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_1.1fr]">
        <section>
          <p className="eyebrow">Book a service</p>
          <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight">{service.name}</h1>
          <p className="mt-2 font-medium text-teal-dark">{service.tagline}</p>
          <p className="mt-5 leading-relaxed text-muted">{service.description}</p>
          <ul className="mt-6 space-y-2.5 text-sm">
            {service.includes.map((item) => (
              <li key={item} className="flex gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-pink" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
          {service.note && <p className="mt-6 rounded-xl bg-sand px-4 py-3 text-xs leading-relaxed text-muted">{service.note}</p>}
        </section>
        <section className="card h-fit p-6 sm:p-8">
          {checkout === "cancelled" && (
            <p className="mb-5 rounded-xl bg-sand px-4 py-3 text-sm text-muted">
              Checkout was cancelled and you haven&apos;t been charged. You can try again whenever you&apos;re ready.
            </p>
          )}
          <div className="flex items-baseline justify-between border-b-2 border-ink/10 pb-5">
            <span className="font-semibold">Total</span>
            <span className="font-display text-3xl font-extrabold">{formatPrice(service.price)}</span>
          </div>
          <div className="mt-6">
            <CheckoutForm
              slug={service.slug}
              priceLabel={formatPrice(service.price)}
              paymentsEnabled={stripeConfigured()}
            />
          </div>
        </section>
      </div>
    </div>
  );
}

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}
