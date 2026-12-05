import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import {
  formatAdminDate,
  getClients,
  getMessageCounts,
  getMessages,
  getOrderTotals,
  getOrders,
  orderRef,
  type AdminOrder,
} from "@/lib/admin-data";
import { formatPrice } from "@/lib/services";
import type { OrderStatus } from "@/db/schema";
import { CountChip, EmptyState, statusMeta } from "./_components/ui";

export const metadata = { title: "Overview" };

const columns: { key: string; title: string; statuses: OrderStatus[]; dot: string; href: string }[] = [
  { key: "pending", title: "Awaiting payment", statuses: ["pending"], dot: "bg-sun", href: "/admin/orders?status=pending" },
  { key: "paid", title: "Paid · in progress", statuses: ["paid"], dot: "bg-teal", href: "/admin/orders?status=paid" },
  { key: "closed", title: "Closed", statuses: ["cancelled", "refunded"], dot: "bg-plum", href: "/admin/orders" },
];

export default async function AdminOverview() {
  await requireAdmin();
  const [totals, recentOrders, messageCounts, newMessages, clients] = await Promise.all([
    getOrderTotals(),
    getOrders(undefined, 60),
    getMessageCounts(),
    getMessages("new", 4),
    getClients(),
  ]);
  const clientCount = clients.filter((c) => c.role === "client").length;

  return (
    <div className="space-y-12">
      {/* Headline numbers */}
      <section aria-label="Totals" className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <div className="card col-span-2 bg-sun p-6 lg:col-span-1">
          <p className="text-sm font-bold">Paid revenue</p>
          <p className="mt-2 font-display text-4xl font-extrabold tabular-nums">{formatPrice(totals.paid.total)}</p>
          <p className="mt-1 text-xs font-semibold text-ink/70">
            {totals.refunded.n > 0 ? `${formatPrice(totals.refunded.total)} refunded` : "Refunds excluded"}
          </p>
        </div>
        <Stat label="In progress" value={totals.paid.n} hint="Paid, being worked on" href="/admin/orders?status=paid" />
        <Stat label="Awaiting payment" value={totals.pending.n} hint="Checkout started" href="/admin/orders?status=pending" />
        <Stat
          label="New messages"
          value={messageCounts.new}
          hint={`${messageCounts.all} total`}
          href="/admin/messages"
          highlight={messageCounts.new > 0}
        />
        <Stat label="Clients" value={clientCount} hint="Accounts created" href="/admin/clients" />
      </section>

      {/* Pipeline board */}
      <section aria-labelledby="pipeline">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="pipeline" className="font-display text-2xl font-extrabold">Pipeline</h2>
          <Link href="/admin/orders" className="text-sm font-bold text-pink-dark hover:text-ink">
            All orders →
          </Link>
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          {columns.map((col) => {
            const items = recentOrders.filter((o) => col.statuses.includes(o.status));
            const total = col.statuses.reduce((n, s) => n + totals[s].n, 0);
            return (
              <div key={col.key} className="rounded-3xl bg-sand/70 p-3">
                <div className="flex items-center gap-2 px-2 py-1.5">
                  <span className={`h-2.5 w-2.5 rounded-full ${col.dot}`} aria-hidden="true" />
                  <h3 className="text-sm font-bold">{col.title}</h3>
                  <CountChip n={total} />
                  <Link href={col.href} className="ml-auto text-xs font-bold text-muted hover:text-ink">
                    View
                  </Link>
                </div>
                <ul className="mt-2 space-y-2.5">
                  {items.slice(0, 5).map((o) => (
                    <OrderCard key={o.id} o={o} />
                  ))}
                </ul>
                {items.length === 0 && <p className="px-2 py-6 text-center text-sm text-muted">Nothing here yet.</p>}
              </div>
            );
          })}
        </div>
      </section>

      {/* New messages */}
      <section aria-labelledby="inbox">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="inbox" className="font-display text-2xl font-extrabold">Needs a reply</h2>
          <Link href="/admin/messages" className="text-sm font-bold text-pink-dark hover:text-ink">
            All messages →
          </Link>
        </div>
        <div className="mt-4">
          {newMessages.length === 0 ? (
            <EmptyState title="You're all caught up">New contact-form messages will show up here.</EmptyState>
          ) : (
            <ul className="card divide-y-2 divide-ink/5">
              {newMessages.map((m) => (
                <li key={m.id} className="flex flex-col gap-1 p-5 sm:flex-row sm:items-start sm:gap-6">
                  <div className="sm:w-56 sm:shrink-0">
                    <p className="font-semibold">{m.name}</p>
                    <p className="text-xs text-muted">{formatAdminDate(m.createdAt, true)}</p>
                  </div>
                  <p className="line-clamp-2 text-sm text-muted">
                    {m.topic && <span className="font-semibold text-ink">{m.topic}: </span>}
                    {m.message}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}

function Stat({
  label,
  value,
  hint,
  href,
  highlight,
}: {
  label: string;
  value: number;
  hint: string;
  href: string;
  highlight?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`card block p-6 transition-transform motion-safe:hover:-translate-y-0.5 ${highlight ? "bg-pink-light" : ""}`}
    >
      <p className="text-sm font-bold">{label}</p>
      <p className="mt-2 font-display text-4xl font-extrabold tabular-nums">{value}</p>
      <p className="mt-1 text-xs text-muted">{hint}</p>
    </Link>
  );
}

function OrderCard({ o }: { o: AdminOrder }) {
  return (
    <li className="rounded-2xl border-2 border-ink/10 bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <p className="font-semibold leading-snug">{o.serviceName}</p>
        <p className="font-bold tabular-nums">{formatPrice(o.amount, o.currency)}</p>
      </div>
      <dl className="mt-2 space-y-1 text-sm text-muted">
        <div className="flex gap-2">
          <dt className="sr-only">Client</dt>
          <dd className="truncate">
            <span className="font-semibold text-ink">{o.clientName}</span> · {o.clientEmail}
          </dd>
        </div>
        <div className="flex gap-2 text-xs">
          <dt className="sr-only">Ordered</dt>
          <dd>
            {formatAdminDate(o.createdAt)} · Ref {orderRef(o.id)}
            {o.status !== "pending" && o.status !== "paid" && ` · ${statusMeta[o.status].label}`}
          </dd>
        </div>
      </dl>
      {o.notes && <p className="mt-2 line-clamp-2 rounded-lg bg-cream px-3 py-2 text-xs text-muted">“{o.notes}”</p>}
    </li>
  );
}
