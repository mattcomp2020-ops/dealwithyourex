import "server-only";
import { eq } from "drizzle-orm";
import type Stripe from "stripe";
import { getDb } from "@/db";
import { order } from "@/db/schema";

/** Sync an order's status from a Stripe Checkout Session. Safe to call repeatedly. */
export async function syncOrderFromCheckoutSession(cs: Stripe.Checkout.Session) {
  const paymentIntentId =
    typeof cs.payment_intent === "string" ? cs.payment_intent : (cs.payment_intent?.id ?? null);

  if (cs.status === "complete" && cs.payment_status === "paid") {
    await getDb()
      .update(order)
      .set({ status: "paid", paidAt: new Date(), stripePaymentIntentId: paymentIntentId })
      .where(eq(order.stripeCheckoutSessionId, cs.id));
  } else if (cs.status === "expired") {
    await getDb()
      .update(order)
      .set({ status: "cancelled" })
      .where(eq(order.stripeCheckoutSessionId, cs.id));
  }
}
