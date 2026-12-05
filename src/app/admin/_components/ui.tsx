import Link from "next/link";
import type { OrderStatus } from "@/db/schema";

export const statusMeta: Record<OrderStatus, { label: string; dot: string; pill: string }> = {
  pending: { label: "Awaiting payment", dot: "bg-sun", pill: "bg-sun-light text-ink" },
  paid: { label: "Paid · in progress", dot: "bg-teal", pill: "bg-teal-light text-teal-dark" },
  cancelled: { label: "Cancelled", dot: "bg-muted/40", pill: "bg-line/70 text-muted" },
  refunded: { label: "Refunded", dot: "bg-plum", pill: "bg-plum-light text-plum" },
};

export function StatusPill({ status }: { status: OrderStatus }) {
  const s = statusMeta[status];
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${s.pill}`}>
      <span className={`h-2 w-2 rounded-full ${s.dot}`} aria-hidden="true" />
      {s.label}
    </span>
  );
}

export function CountChip({ n }: { n: number }) {
  return <span className="rounded-md bg-ink/8 px-1.5 py-0.5 text-xs font-bold tabular-nums text-muted">{n}</span>;
}

/** Row of filter links; the active one is filled in. */
export function FilterTabs({
  items,
  active,
}: {
  items: { key: string; label: string; href: string; n: number; dot?: string }[];
  active: string;
}) {
  return (
    <nav aria-label="Filter" className="flex flex-wrap gap-2">
      {items.map((it) => {
        const on = it.key === active;
        return (
          <Link
            key={it.key}
            href={it.href}
            aria-current={on ? "page" : undefined}
            className={`inline-flex items-center gap-2 rounded-full border-2 px-3.5 py-1.5 text-sm font-bold transition-colors ${
              on ? "border-ink bg-ink text-cream" : "border-ink/15 bg-white hover:border-ink"
            }`}
          >
            {it.dot && <span className={`h-2 w-2 rounded-full ${it.dot}`} aria-hidden="true" />}
            {it.label}
            <span className={`tabular-nums ${on ? "text-cream/70" : "text-muted"}`}>{it.n}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-ink/20 px-6 py-10 text-center">
      <p className="font-semibold">{title}</p>
      {children && <p className="mt-1 text-sm text-muted">{children}</p>}
    </div>
  );
}
