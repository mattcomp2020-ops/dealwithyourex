import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { getEnv } from "./env";
import { siteUrl } from "./site-url";

/** Better Auth instance for the current request (it holds the request's D1 client). */
export const getAuth = cache(() =>
  betterAuth({
    baseURL: siteUrl(),
    secret: getEnv("BETTER_AUTH_SECRET"),    // Local development only (NEXTJS_ENV=development in .dev.vars): `npm run preview` rewrites requests to the
    // production host from wrangler.jsonc's routes, so trust the request's own origin there.
    trustedOrigins:
      getEnv("NEXTJS_ENV") === "development" ? (req) => (req ? [new URL(req.url).origin] : []) : undefined,
    database: drizzleAdapter(getDb(), {
      provider: "sqlite",
      schema: {
        user: schema.user,
        session: schema.session,
        account: schema.account,
        verification: schema.verification,
      },
    }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      autoSignIn: true,
    },
    user: {
      additionalFields: {
        stripeCustomerId: { type: "string", required: false, input: false },
      },
    },
    plugins: [nextCookies()],
  }),
);

export async function getSession() {
  const requestHeaders = await headers();
  return getAuth().api.getSession({ headers: requestHeaders });
}

/** Use in server components/actions that require a signed-in user. */
export async function requireSession(next = "/dashboard") {
  const session = await getSession();
  if (!session) redirect(`/login?next=${encodeURIComponent(next)}`);
  return session;
}
