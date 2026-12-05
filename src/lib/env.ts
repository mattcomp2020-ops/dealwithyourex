import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";

type StringVar =
  | "NEXTJS_ENV"
  | "BETTER_AUTH_URL"
  | "BETTER_AUTH_SECRET"
  | "STRIPE_SECRET_KEY"
  | "STRIPE_WEBHOOK_SECRET"
  | "PLAYBOOK_PUBLIC"
  | "ANTHROPIC_API_KEY";

/**
 * Reads a setting from the Worker's vars/secrets (wrangler.jsonc, `wrangler secret put`, or `.dev.vars`
 * locally), falling back to process.env. Returns undefined when unset or outside a request.
 */
export function getEnv(name: StringVar): string | undefined {
  try {
    const value = (getCloudflareContext().env as unknown as Record<string, unknown>)[name];
    if (typeof value === "string" && value) return value;
  } catch {
    // No Cloudflare context (e.g. during the build's static prerender).
  }
  return process.env[name] || undefined;
}
