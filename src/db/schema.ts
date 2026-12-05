import { sql } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

const timestamps = {
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
    .$onUpdate(() => new Date()),
};

/* ---------- Better Auth core tables ---------- */

export const user = sqliteTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: integer("email_verified", { mode: "boolean" }).notNull().default(false),
  image: text("image"),
  stripeCustomerId: text("stripe_customer_id"),
  // "staff" can open /staff (the playbook); "admin" can open /staff and /admin.
  // Never set by sign-up: admins grant "staff" in /admin/clients, and "admin" is set directly in the database.
  role: text("role", { enum: ["client", "staff", "admin"] }).notNull().default("client"),
  ...timestamps,
});

export const session = sqliteTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
    token: text("token").notNull().unique(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    ...timestamps,
  },
  (t) => [index("session_user_id_idx").on(t.userId)],
);

export const account = sqliteTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: integer("access_token_expires_at", { mode: "timestamp_ms" }),
    refreshTokenExpiresAt: integer("refresh_token_expires_at", { mode: "timestamp_ms" }),
    scope: text("scope"),
    password: text("password"),
    ...timestamps,
  },
  (t) => [index("account_user_id_idx").on(t.userId)],
);

export const verification = sqliteTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
    ...timestamps,
  },
  (t) => [index("verification_identifier_idx").on(t.identifier)],
);

/* ---------- App tables ---------- */

export const orderStatuses = ["pending", "paid", "cancelled", "refunded"] as const;
export type OrderStatus = (typeof orderStatuses)[number];

export const order = sqliteTable(
  "order",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    serviceSlug: text("service_slug").notNull(),
    serviceName: text("service_name").notNull(),
    amount: integer("amount").notNull(), // in cents
    currency: text("currency").notNull().default("usd"),
    status: text("status", { enum: orderStatuses }).notNull().default("pending"),
    notes: text("notes"),
    stripeCheckoutSessionId: text("stripe_checkout_session_id").unique(),
    stripePaymentIntentId: text("stripe_payment_intent_id"),
    paidAt: integer("paid_at", { mode: "timestamp_ms" }),
    ...timestamps,
  },
  (t) => [index("order_user_id_idx").on(t.userId)],
);

export const contactMessage = sqliteTable("contact_message", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  topic: text("topic"),
  message: text("message").notNull(),
  // Set when the owner marks the message as dealt with in /admin/messages.
  handledAt: integer("handled_at", { mode: "timestamp_ms" }),
  ...timestamps,
});

export type Order = typeof order.$inferSelect;

/* ---------- Case file: documents, expenses, timeline, parenting schedule ----------
 * Guardrails (Operations Playbook, chapter 6):
 *  - Records are append-only. Nothing is edited after the fact: status changes are new events,
 *    amount changes are adjustment entries, timeline corrections are new entries.
 *  - `created_at` is always set by the server, so nothing can be back-dated.
 *  - `actor` says who recorded a change: the client, their coordinator, or the system.
 */

export const actors = ["client", "coordinator", "system"] as const;
export type Actor = (typeof actors)[number];

const userRef = () =>
  text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" });

export type ScanField = {
  label: string;
  value: string;
  confidence: "high" | "medium" | "low";
  /** Part of the value was hidden (policy number, VIN, account number). */
  masked: boolean;
  review: "unreviewed" | "confirmed" | "corrected" | "removed";
};

export type ScanResult = {
  documentType: string;
  summary: string;
  fields: ScanField[];
  /** Kinds of sensitive numbers seen on the document and deliberately not extracted. */
  withheld: string[];
  /** The document contained text addressed to an AI or a reader; it was ignored. */
  instructionsIgnored: boolean;
  model: string;
  scannedAt: number;
};

export const caseDocument = sqliteTable(
  "case_document",
  {
    id: text("id").primaryKey(),
    userId: userRef(),
    filename: text("filename").notNull(),
    contentType: text("content_type").notNull(),
    size: integer("size").notNull(),
    sha256: text("sha256").notNull(),
    note: text("note"),
    uploadedBy: text("uploaded_by", { enum: actors }).notNull().default("client"),
    scan: text("scan", { mode: "json" }).$type<ScanResult>(),
    removedAt: integer("removed_at", { mode: "timestamp_ms" }),
    ...timestamps,
  },
  (t) => [index("case_document_user_idx").on(t.userId)],
);

export const ledgerStatuses = ["claimed", "agreed", "paid", "disputed"] as const;
export type LedgerStatus = (typeof ledgerStatuses)[number];
export const expenseCategories = ["kids", "home", "bills", "moving", "pets", "other"] as const;

export const ledgerEntry = sqliteTable(
  "ledger_entry",
  {
    id: text("id").primaryKey(),
    userId: userRef(),
    // "adjustment" entries change the amount of an earlier entry (adjusts_id) instead of editing it.
    kind: text("kind", { enum: ["expense", "adjustment"] }).notNull().default("expense"),
    adjustsId: text("adjusts_id"),
    description: text("description").notNull(),
    category: text("category", { enum: expenseCategories }).notNull().default("other"),
    amount: integer("amount").notNull(), // cents; adjustments may be negative
    paidBy: text("paid_by", { enum: ["client", "other"] }).notNull().default("client"),
    otherSharePct: integer("other_share_pct").notNull().default(50),
    spentOn: text("spent_on").notNull(), // YYYY-MM-DD, as stated by whoever recorded it
    receiptId: text("receipt_id"),
    enteredBy: text("entered_by", { enum: actors }).notNull().default("client"),
    ...timestamps,
  },
  (t) => [index("ledger_entry_user_idx").on(t.userId)],
);

export const ledgerEvent = sqliteTable(
  "ledger_event",
  {
    id: text("id").primaryKey(),
    entryId: text("entry_id")
      .notNull()
      .references(() => ledgerEntry.id, { onDelete: "cascade" }),
    status: text("status", { enum: ledgerStatuses }).notNull(),
    actor: text("actor", { enum: actors }).notNull(),
    note: text("note"),
    ...timestamps,
  },
  (t) => [index("ledger_event_entry_idx").on(t.entryId)],
);

export const timelineSources = ["client_statement", "document", "platform_event", "third_party_confirmation"] as const;
export type TimelineSource = (typeof timelineSources)[number];

export const timelineEntry = sqliteTable(
  "timeline_entry",
  {
    id: text("id").primaryKey(),
    userId: userRef(),
    occurredOn: text("occurred_on").notNull(), // YYYY-MM-DD: when it happened, as stated
    occurredAt: text("occurred_at"), // optional HH:MM
    title: text("title").notNull(),
    details: text("details"),
    source: text("source", { enum: timelineSources }).notNull(),
    documentId: text("document_id"),
    correctsId: text("corrects_id"),
    enteredBy: text("entered_by", { enum: actors }).notNull(),
    ...timestamps,
  },
  (t) => [index("timeline_entry_user_idx").on(t.userId)],
);

export const scheduleStatuses = ["proposed", "agreed", "declined", "withdrawn"] as const;
export type ScheduleStatus = (typeof scheduleStatuses)[number];
export const scheduleKinds = ["swap", "exchange", "holiday", "other"] as const;

export const scheduleChange = sqliteTable(
  "schedule_change",
  {
    id: text("id").primaryKey(),
    userId: userRef(),
    kind: text("kind", { enum: scheduleKinds }).notNull(),
    title: text("title").notNull(),
    startsOn: text("starts_on").notNull(),
    endsOn: text("ends_on"),
    time: text("time"),
    location: text("location"),
    details: text("details"),
    enteredBy: text("entered_by", { enum: actors }).notNull().default("client"),
    ...timestamps,
  },
  (t) => [index("schedule_change_user_idx").on(t.userId)],
);

export const scheduleEvent = sqliteTable(
  "schedule_event",
  {
    id: text("id").primaryKey(),
    changeId: text("change_id")
      .notNull()
      .references(() => scheduleChange.id, { onDelete: "cascade" }),
    status: text("status", { enum: scheduleStatuses }).notNull(),
    actor: text("actor", { enum: actors }).notNull(),
    note: text("note"),
    ...timestamps,
  },
  (t) => [index("schedule_event_change_idx").on(t.changeId)],
);

export type CaseDocument = typeof caseDocument.$inferSelect;
export type LedgerEntry = typeof ledgerEntry.$inferSelect;
export type TimelineEntry = typeof timelineEntry.$inferSelect;
export type ScheduleChange = typeof scheduleChange.$inferSelect;
