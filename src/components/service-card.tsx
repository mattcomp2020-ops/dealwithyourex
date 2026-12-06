import Link from "next/link";
import { formatPrice, type Service } from "@/lib/services";
import { ServiceIcon } from "./service-icon";

export function ServiceCard({ service, detailed = false }: { service: Service; detailed?: boolean }) {
  return (
    <article id={service.slug} className="card relative flex scroll-mt-32 flex-col overflow-hidden">
      {service.badge && (
        <span className="absolute right-4 top-4 rounded-full border-2 border-ink bg-white px-3 py-1 text-xs font-extrabold">
          {service.badge}
        </span>
      )}
      <div className={`${service.tone.bg} border-b-2 border-ink px-6 pb-5 pt-6`}>
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-ink bg-white shadow-[3px_3px_0_0_var(--color-ink)]">
          <ServiceIcon slug={service.slug} />
        </span>
        <h3 className="mt-4 font-display text-2xl font-extrabold leading-tight tracking-tight">{service.name}</h3>
        <p className="mt-1 font-semibold">{service.tagline}</p>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="text-sm leading-relaxed text-muted">{service.description}</p>
        {detailed && (
          <ul className="mt-5 space-y-2 text-sm">
            {service.includes.map((item) => (
              <li key={item} className="flex gap-2.5">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-teal text-[10px] font-black" aria-hidden="true">
                  ✓
                </span>
                {item}
              </li>
            ))}
          </ul>
        )}
        {detailed && service.note && (
          <p className="mt-5 rounded-2xl border-2 border-dashed border-ink/30 bg-cream px-4 py-3 text-xs leading-relaxed text-muted">{service.note}</p>
        )}
        <div className="mt-auto flex items-end justify-between gap-4 pt-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wide text-muted">From</span>
            <p className="font-display text-3xl font-extrabold">{formatPrice(service.price)}</p>
          </div>
          <Link href={`/dashboard/book/${service.slug}`} className={service.popular ? "btn-primary" : "btn-dark"}>
            Book it
          </Link>
        </div>
      </div>
    </article>
  );
}
