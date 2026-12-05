import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { getEnv } from "./env";
import { siteUrl } from "./site-url";

/** Better Auth instance for the current request (it holds the request's D1 client). */
export const getAuth = cache(() =>
  betterAuth({
    baseURL: siteUrl(),
    secret: getEnv("BETTER_AUTH_SECRET"),
    // Local development only (NEXTJS_ENV=development in .dev.vars): `npm run preview` rewrites requests to the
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
        // input: false means sign-up can never set it; it's changed only in the database.
        role: { type: "string", required: false, input: false, defaultValue: "client" },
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

export function isAdmin(session: Awaited<ReturnType<typeof getSession>>) {
  return session?.user.role === "admin";
}

/** Staff pages (/staff) are open to staff and admins. */
export function isStaff(session: Awaited<ReturnType<typeof getSession>>) {
  return session?.user.role === "staff" || session?.user.role === "admin";
}

/** Use in /staff pages. Anyone who isn't staff gets a plain 404, so the area stays hidden. */
export async function requireStaff(next = "/staff/playbook") {
  const session = await requireSession(next);
  if (!isStaff(session)) notFound();
  return session;
}

/** Use in /admin pages and actions. Anyone who isn't an admin gets a plain 404, so the area stays hidden. */
export async function requireAdmin(next = "/admin") {
  const session = await requireSession(next);
  if (!isAdmin(session)) notFound();
  return session;
}
