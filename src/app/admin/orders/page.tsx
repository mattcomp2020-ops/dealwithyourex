import { orderStatuses, type OrderStatus } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { formatAdminDate, getOrderTotals, getOrders, orderRef } from "@/lib/admin-data";
import { formatPrice } from "@/lib/services";
import { EmptyState, FilterTabs, StatusPill, statusMeta } from "../_components/ui";

export const metadata = { title: "Orders" };

export default async function AdminOrders({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireAdmin("/admin/orders");
  const { status: raw } = await searchParams;
  const status = orderStatuses.includes(raw as OrderStatus) ? (raw as OrderStatus) : undefined;
  const [orders, totals] = await Promise.all([getOrders(status), getOrderTotals()]);
  const all = orderStatuses.reduce((n, s) => n + totals[s].n, 0);

  return (
    <div className="space-y-6">
      <FilterTabs
        active={status ?? "all"}
        items={[
          { key: "all", label: "All", href: "/admin/orders", n: all },
          ...orderStatuses.map((s) => ({
            key: s,
            label: statusMeta[s].label,
            href: `/admin/orders?status=${s}`,
            n: totals[s].n,
            dot: statusMeta[s].dot,
          })),
        ]}
      />

      {orders.length === 0 ? (
        <EmptyState title={status ? `No ${statusMeta[status].label.toLowerCase()} orders` : "No orders yet"}>
          Orders appear here as soon as a client starts checkout.
        </EmptyState>
      ) : (
        <ul className="space-y-3">
          {orders.map((o) => (
            <li key={o.id} className="card p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-display text-lg font-extrabold">{o.serviceName}</p>
                  <p className="text-xs text-muted">
                    Ref {orderRef(o.id)} · Ordered {formatAdminDate(o.createdAt, true)}
                    {o.paidAt && ` · Paid ${formatAdminDate(o.paidAt, true)}`}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusPill status={o.status} />
                  <span className="font-display text-xl font-extrabold tabular-nums">{formatPrice(o.amount, o.currency)}</span>
                </div>
              </div>

              <div className="mt-4 grid gap-4 border-t-2 border-ink/5 pt-4 sm:grid-cols-[14rem_1fr]">
                <div className="text-sm">
                  <p className="font-semibold">{o.clientName}</p>
                  <a href={`mailto:${o.clientEmail}`} className="break-all text-pink-dark underline-offset-2 hover:underline">
                    {o.clientEmail}
                  </a>
                  {o.stripePaymentIntentId && (
                    <p className="mt-2">
                      <a
                        href={`https://dashboard.stripe.com/payments/${o.stripePaymentIntentId}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-bold text-muted underline-offset-2 hover:text-ink hover:underline"
                      >
                        View payment in Stripe ↗
                      </a>
                    </p>
                  )}
                </div>
                <div className="text-sm">
                  <p className="text-xs font-bold text-muted">Client notes</p>
                  {o.notes ? (
                    <p className="mt-1 whitespace-pre-wrap leading-relaxed">{o.notes}</p>
                  ) : (
                    <p className="mt-1 text-muted">None left at checkout.</p>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
