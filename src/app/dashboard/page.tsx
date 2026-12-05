import { desc, eq } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { getDb } from "@/db";
import { order, type OrderStatus } from "@/db/schema";
import { SignOutButton } from "@/components/sign-out-button";
import { requireSession } from "@/lib/auth";
import { syncOrderFromCheckoutSession } from "@/lib/orders";
import { formatPrice, services } from "@/lib/services";
import { getStripe, stripeConfigured } from "@/lib/stripe";

export const metadata: Metadata = { title: "Dashboard" };

const statusStyles: Record<OrderStatus, { label: string; className: string }> = {
  paid: { label: "Paid · In progress", className: "bg-teal-light text-teal-dark" },
  pending: { label: "Awaiting payment", className: "bg-sand text-muted" },
  cancelled: { label: "Cancelled", className: "bg-line/60 text-muted" },
  refunded: { label: "Refunded", className: "bg-line/60 text-muted" },
};

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string; session_id?: string }>;
}) {
  const { user } = await requireSession();
  const { checkout, session_id } = await searchParams;

  // Confirm payment right away on return from Stripe (the webhook does this too).
  if (checkout === "success" && session_id && stripeConfigured()) {
    try {
      const cs = await getStripe().checkout.sessions.retrieve(session_id);
      if (cs.metadata?.userId === user.id) await syncOrderFromCheckoutSession(cs);
    } catch (err) {
      console.error("Could not confirm checkout session", err);
    }
  }

  const orders = await getDb().select().from(order).where(eq(order.userId, user.id)).orderBy(desc(order.createdAt));
  const firstName = user.name.split(" ")[0] || "there";

  return (
    <div className="container-x py-12">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow">Your dashboard</p>
          <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight">Hi, {firstName}.</h1>
          <p className="mt-2 text-muted">Signed in as {user.email}</p>
        </div>
        <SignOutButton />
      </div>

      {checkout === "success" && (
        <div className="mt-8 rounded-2xl border border-teal/30 bg-teal-light px-5 py-4 text-sm">
          <p className="font-semibold text-teal-dark">Payment received. Thank you!</p>
          <p className="mt-1 text-muted">Your coordinator will reach out within one business day to get started.</p>
        </div>
      )}

      <section className="mt-10">
        <h2 className="font-display text-2xl font-extrabold">Your orders</h2>
        {orders.length === 0 ? (
          <div className="card mt-4 p-8 text-center">
            <p className="font-semibold">No orders yet</p>
            <p className="mt-1 text-sm text-muted">When you book a service it&apos;ll show up here.</p>
          </div>
        ) : (
          <ul className="card mt-4 divide-y divide-line">
            {orders.map((o) => {
              const s = statusStyles[o.status];
              return (
                <li key={o.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                  <div>
                    <p className="font-semibold">{o.serviceName}</p>
                    <p className="text-xs text-muted">
                      Ordered {o.createdAt.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })} · Ref{" "}
                      {o.id.slice(0, 8).toUpperCase()}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${s.className}`}>{s.label}</span>
                    <span className="w-20 text-right font-semibold">{formatPrice(o.amount, o.currency)}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl font-extrabold">Book a service</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <Link
              key={s.slug}
              href={`/dashboard/book/${s.slug}`}
              className="card group flex items-center justify-between gap-4 p-5 transition-colors hover:border-pink/50"
            >
              <div>
                <p className="font-semibold group-hover:text-pink-dark">{s.name}</p>
                <p className="mt-0.5 text-sm text-muted">{formatPrice(s.price)}</p>
              </div>
              <span className="text-pink-dark" aria-hidden="true">→</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-12 rounded-2xl bg-sand p-6 text-sm text-muted">
        Questions about an order? <Link href="/contact" className="font-semibold text-ink underline">Contact us</Link> and
        mention your order reference.
      </section>
    </div>
  );
}
