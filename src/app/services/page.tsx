import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand } from "@/components/cta-band";
import { PageHeader } from "@/components/page-header";
import { ServiceCard } from "@/components/service-card";
import { services } from "@/lib/services";

export const metadata: Metadata = {
  title: "Services & pricing",
  description: "Transparent, upfront pricing for move-outs, belongings exchanges, legal referrals and more.",
};

export default function ServicesPage() {
  return (
    <>
      <PageHeader
        eyebrow="🧰 Services & pricing"
        title="Pick your problem. We'll take it from here."
        intro="Book any service on its own or combine a few. Prices are upfront. Need something that isn't listed? We'll put together a custom plan."
      />
      <section className="container-x grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {services.map((s) => (
          <ServiceCard key={s.slug} service={s} detailed />
        ))}
      </section>
      <section className="container-x mt-12">
        <div className="card flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold">Need a custom plan?</h2>
            <p className="mt-1 text-sm text-muted">
              Complicated situation, multiple properties or a tight deadline? Tell us about it and we&apos;ll quote it.
            </p>
          </div>
          <Link href="/contact" className="btn-outline shrink-0">
            Request a quote
          </Link>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
