import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { drizzle } from "drizzle-orm/d1";
import { cache } from "react";
import * as schema from "./schema";

/**
 * Drizzle client for the Cloudflare D1 database bound as `DB`.
 * Workers can't share I/O objects between requests, so call this inside a request
 * (page, server action or route handler) rather than at module scope.
 */
export const getDb = cache(() => drizzle(getCloudflareContext().env.DB, { schema }));

export type Database = ReturnType<typeof getDb>;
