import "server-only";
import { count, desc, eq, isNotNull, isNull, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { contactMessage, order, user, type OrderStatus } from "@/db/schema";

/** Owner-facing dates are shown in this time zone (Workers run in UTC). */
export const ADMIN_TIME_ZONE = "America/New_York";

export function formatAdminDate(date: Date | number | null | undefined, withTime = false) {
  if (date == null) return "—";
  return new Intl.DateTimeFormat("en-US", {
    timeZone: ADMIN_TIME_ZONE,
    month: "short",
    day: "numeric",
    year: "numeric",
    ...(withTime ? { hour: "numeric", minute: "2-digit" } : {}),
  }).format(date);
}

export function orderRef(id: string) {
  return id.slice(0, 8).toUpperCase();
}

const orderWithClient = {
  id: order.id,
  serviceName: order.serviceName,
  amount: order.amount,
  currency: order.currency,
  status: order.status,
  notes: order.notes,
  stripePaymentIntentId: order.stripePaymentIntentId,
  createdAt: order.createdAt,
  paidAt: order.paidAt,
  clientName: user.name,
  clientEmail: user.email,
};

export type AdminOrder = Awaited<ReturnType<typeof getOrders>>[number];

export async function getOrders(status?: OrderStatus, limit = 200) {
  const db = getDb();
  return db
    .select(orderWithClient)
    .from(order)
    .innerJoin(user, eq(order.userId, user.id))
    .where(status ? eq(order.status, status) : undefined)
    .orderBy(desc(order.createdAt))
    .limit(limit);
}

/** Number of orders and their total (in cents) for each status. */
export async function getOrderTotals() {
  const rows = await getDb()
    .select({ status: order.status, n: count(), total: sql<number>`coalesce(sum(${order.amount}), 0)` })
    .from(order)
    .groupBy(order.status);
  const totals: Record<OrderStatus, { n: number; total: number }> = {
    pending: { n: 0, total: 0 },
    paid: { n: 0, total: 0 },
    cancelled: { n: 0, total: 0 },
    refunded: { n: 0, total: 0 },
  };
  for (const r of rows) totals[r.status] = { n: r.n, total: Number(r.total) };
  return totals;
}

export type MessageFilter = "new" | "handled" | "all";

export async function getMessages(filter: MessageFilter, limit = 200) {
  const where =
    filter === "new" ? isNull(contactMessage.handledAt) : filter === "handled" ? isNotNull(contactMessage.handledAt) : undefined;
  return getDb().select().from(contactMessage).where(where).orderBy(desc(contactMessage.createdAt)).limit(limit);
}

export async function getMessageCounts() {
  const [row] = await getDb()
    .select({
      all: count(),
      fresh: sql<number>`coalesce(sum(case when ${contactMessage.handledAt} is null then 1 else 0 end), 0)`,
    })
    .from(contactMessage);
  const all = row?.all ?? 0;
  const fresh = Number(row?.fresh ?? 0);
  return { all, new: fresh, handled: all - fresh };
}

export async function getClients(limit = 500) {
  const rows = await getDb()
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
      orders: count(order.id),
      paidTotal: sql<number>`coalesce(sum(case when ${order.status} = 'paid' then ${order.amount} else 0 end), 0)`,
      lastOrderAt: sql<number | null>`max(${order.createdAt})`,
    })
    .from(user)
    .leftJoin(order, eq(order.userId, user.id))
    .groupBy(user.id)
    .orderBy(desc(user.createdAt))
    .limit(limit);
  return rows.map((r) => ({ ...r, paidTotal: Number(r.paidTotal), lastOrderAt: r.lastOrderAt ? new Date(r.lastOrderAt) : null }));
}
