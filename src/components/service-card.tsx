import Link from "next/link";
import { formatPrice, type Service } from "@/lib/services";

export function ServiceCard({ service, detailed = false }: { service: Service; detailed?: boolean }) {
  return (
    <article
      id={service.slug}
      className={`card relative flex scroll-mt-24 flex-col p-6 sm:p-7 ${
        service.popular ? "border-ember/50 ring-1 ring-ember/30" : ""
      }`}
    >
      {service.popular && (
        <span className="absolute -top-3 left-6 rounded-full bg-ember px-3 py-1 text-xs font-semibold text-white">
          Most requested
        </span>
      )}
      <h3 className="font-display text-xl font-semibold">{service.name}</h3>
      <p className="mt-1 text-sm font-medium text-sage">{service.tagline}</p>
      <p className="mt-4 text-sm leading-relaxed text-muted">{service.description}</p>
      {detailed && (
        <ul className="mt-5 space-y-2 text-sm">
          {service.includes.map((item) => (
            <li key={item} className="flex gap-2.5">
              <svg className="mt-0.5 h-4 w-4 shrink-0 text-sage" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M16.7 5.3a1 1 0 010 1.4l-8 8a1 1 0 01-1.4 0l-4-4a1 1 0 111.4-1.4L8 12.6l7.3-7.3a1 1 0 011.4 0z" clipRule="evenodd" />
              </svg>
              {item}
            </li>
          ))}
        </ul>
      )}
      {detailed && service.note && (
        <p className="mt-5 rounded-xl bg-sand px-4 py-3 text-xs leading-relaxed text-muted">{service.note}</p>
      )}
      <div className="mt-auto flex items-end justify-between gap-4 pt-6">
        <div>
          <span className="text-xs text-muted">From</span>
          <p className="font-display text-2xl font-semibold">{formatPrice(service.price)}</p>
        </div>
        <Link href={`/dashboard/book/${service.slug}`} className={service.popular ? "btn-primary" : "btn-dark"}>
          Book now
        </Link>
      </div>
    </article>
  );
}
