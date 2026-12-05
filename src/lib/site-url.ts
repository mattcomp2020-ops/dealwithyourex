import { getEnv } from "./env";

/** Public base URL of the site (BETTER_AUTH_URL), falling back to localhost for development. */
export function siteUrl() {
  const explicit = getEnv("BETTER_AUTH_URL");
  if (explicit) return explicit.replace(/\/$/, "");
  return "http://localhost:3000";
}
