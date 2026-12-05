import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getSession, isStaff } from "@/lib/auth";
import { getEnv } from "@/lib/env";

/** Keys in the private PLAYBOOK KV namespace (uploaded by `npm run publish` in docs/playbook). */
export const PLAYBOOK_HTML = "playbook.html";
export const PLAYBOOK_PDF = "playbook.pdf";

export type PlaybookMeta = { version?: string; updated?: string; pages?: number };

export async function getPlaybookFile(key: string) {
  const { env } = getCloudflareContext();
  return env.PLAYBOOK.getWithMetadata<PlaybookMeta>(key, "arrayBuffer");
}

/** Headers for staff-only files: never cached, never indexed, never framed by other sites. */
export const privateHeaders = {
  "Cache-Control": "private, no-store, max-age=0",
  "X-Robots-Tag": "noindex, nofollow",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
} as const;

/**
 * Temporary switch: PLAYBOOK_PUBLIC="true" (wrangler.jsonc vars) lets anyone with the link read the playbook.
 * Set it to "false" (or remove it) and redeploy to make it staff-only again.
 */
export function playbookIsPublic() {
  return getEnv("PLAYBOOK_PUBLIC") === "true";
}

/** For route handlers: null when the visitor may read the playbook, otherwise a plain 404 response. */
export async function staffOr404(): Promise<Response | null> {
  if (playbookIsPublic()) return null;
  const session = await getSession();
  return isStaff(session) ? null : new Response("Not found", { status: 404, headers: privateHeaders });
}
