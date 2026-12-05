"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import * as z from "zod";
import { getDb } from "@/db";
import { order, user } from "@/db/schema";
import { requireSession } from "@/lib/auth";
import { getService } from "@/lib/services";
import { getStripe, siteUrl, stripeConfigured } from "@/lib/stripe";

export type CheckoutState = { error?: string };

const CheckoutSchema = z.object({
  slug: z.string(),
  notes: z.string().trim().max(2000, "Please keep notes under 2,000 characters.").optional(),
});

export async function startCheckout(_prev: CheckoutState, formData: FormData): Promise<CheckoutState> {
  const parsed = CheckoutSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid request." };

  const service = getService(parsed.data.slug);
  if (!service) return { error: "That service doesn't exist." };

  const { user: sessionUser } = await requireSession(`/dashboard/book/${service.slug}`);

  if (!stripeConfigured()) {
    return { error: "Online payments aren't switched on yet. Please contact us to book this service." };
  }

  let checkoutUrl: string;
  try {
    const stripe = getStripe();
    const [dbUser] = await getDb().select().from(user).where(eq(user.id, sessionUser.id));

    let customerId = dbUser?.stripeCustomerId;
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: sessionUser.email,
        name: sessionUser.name,
        metadata: { userId: sessionUser.id },
      });
      customerId = customer.id;
      await getDb().update(user).set({ stripeCustomerId: customerId }).where(eq(user.id, sessionUser.id));
    }

    const orderId = crypto.randomUUID();
    const base = siteUrl();
    const checkout = await stripe.checkout.sessions.create({
      mode: "payment",
      customer: customerId,
      client_reference_id: sessionUser.id,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: service.price,
            product_data: { name: service.name, description: service.tagline },
          },
        },
      ],
      metadata: { orderId, userId: sessionUser.id, serviceSlug: service.slug },
      payment_intent_data: { metadata: { orderId, userId: sessionUser.id } },
      success_url: `${base}/dashboard?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${base}/dashboard/book/${service.slug}?checkout=cancelled`,
    });

    await getDb().insert(order).values({
      id: orderId,
      userId: sessionUser.id,
      serviceSlug: service.slug,
      serviceName: service.name,
      amount: service.price,
      currency: "usd",
      status: "pending",
      notes: parsed.data.notes || null,
      stripeCheckoutSessionId: checkout.id,
    });

    if (!checkout.url) throw new Error("Stripe did not return a checkout URL");
    checkoutUrl = checkout.url;
  } catch (err) {
    console.error("startCheckout failed", err);
    return { error: "We couldn't start checkout. Please try again in a moment." };
  }

  redirect(checkoutUrl);
}
