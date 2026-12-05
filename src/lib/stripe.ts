import "server-only";
import Stripe from "stripe";
import { getEnv } from "./env";

let client: Stripe | null = null;

export function stripeConfigured() {
  return Boolean(getEnv("STRIPE_SECRET_KEY"));
}

export function getStripe() {
  const key = getEnv("STRIPE_SECRET_KEY");
  if (!key) throw new Error("STRIPE_SECRET_KEY is not set");
  // fetch-based HTTP client: works on Cloudflare Workers as well as Node.
  client ??= new Stripe(key, { httpClient: Stripe.createFetchHttpClient() });
  return client;
}

/** Web Crypto signature verification for webhooks (Workers have no synchronous HMAC). */
export const stripeCryptoProvider = Stripe.createSubtleCryptoProvider();

export { siteUrl } from "./site-url";
