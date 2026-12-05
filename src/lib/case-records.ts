import "server-only";
import { and, asc, desc, eq, inArray, isNull } from "drizzle-orm";
import * as z from "zod";
import { getDb } from "@/db";
import {
  caseDocument,
  expenseCategories,
  ledgerEntry,
  ledgerEvent,
  ledgerStatuses,
  scheduleChange,
  scheduleEvent,
  scheduleKinds,
  timelineEntry,
  timelineSources,
  type Actor,
  type LedgerStatus,
  type ScanResult,
  type ScheduleStatus,
} from "@/db/schema";
import { redactValue } from "./redact";

/*
 * Everything a client's case file holds. Shared by the client pages (/dashboard/case) and the owner view
 * (/admin/clients/[id]), so both follow the same rules: append-only, server timestamps, actor recorded.
 */

const id = () => crypto.randomUUID();
const today = () => new Date().toISOString().slice(0, 10);

/* ---------- labels ---------- */

export const actorLabel: Record<Actor, string> = { client: "you", coordinator: "your coordinator", system: "the website" };
export const actorLabelForStaff: Record<Actor, string> = { client: "client", coordinator: "coordinator", system: "website" };

export const sourceLabel: Record<(typeof timelineSources)[number], string> = {
  client_statement: "Client statement",
  document: "Document",
  platform_event: "Platform event",
  third_party_confirmation: "Third-party confirmation",
};

export const ledgerStatusLabel: Record<LedgerStatus, string> = {
  claimed: "Claimed",
  agreed: "Agreed",
  paid: "Paid",
  disputed: "Disputed",
};

export const scheduleStatusLabel: Record<ScheduleStatus, string> = {
  proposed: "Proposed",
  agreed: "Agreed by both",
  declined: "Declined",
  withdrawn: "Withdrawn",
};

export const categoryLabel: Record<(typeof expenseCategories)[number], string> = {
  kids: "Kids",
  home: "Home",
  bills: "Bills",
  moving: "Moving",
  pets: "Pets",
  other: "Other",
};

export const kindLabel: Record<(typeof scheduleKinds)[number], string> = {
  swap: "Swap days",
  exchange: "Exchange time or place",
  holiday: "Holiday or trip",
  other: "Other change",
};

/* ---------- validation ---------- */

const pastDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date.")
  .refine((d) => d <= today(), "That date is in the future.");
const anyDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date.");
const optText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Please keep it under ${max} characters.`)
    .optional()
    .transform((v) => v || null);

export const ExpenseInput = z.object({
  description: z.string().trim().min(2, "Say what it was for.").max(200),
  category: z.enum(expenseCategories),
  amount: z
    .string()
    .trim()
    .regex(/^\d{1,6}(\.\d{1,2})?$/, "Enter an amount like 42.50.")
    .transform((v) => Math.round(Number(v) * 100))
    .refine((c) => c > 0, "Enter an amount above zero."),
  paidBy: z.enum(["client", "other"]),
  otherSharePct: z.coerce.number().int().min(0).max(100),
  spentOn: pastDate,
  receiptId: optText(64),
  note: optText(500),
});

export const AdjustmentInput = z.object({
  entryId: z.string().min(1),
  amount: z
    .string()
    .trim()
    .regex(/^-?\d{1,6}(\.\d{1,2})?$/, "Enter the change, like -10.00 or 5.25.")
    .transform((v) => Math.round(Number(v) * 100))
    .refine((c) => c !== 0, "The change can't be zero."),
  reason: z.string().trim().min(3, "Say why the amount changed.").max(300),
});

export const LedgerStatusInput = z.object({
  entryId: z.string().min(1),
  status: z.enum(ledgerStatuses),
  note: optText(500),
});

export const TimelineInput = z.object({
  occurredOn: pastDate,
  occurredAt: z
    .string()
    .regex(/^(\d{2}:\d{2})?$/)
    .optional()
    .transform((v) => v || null),
  title: z.string().trim().min(3, "Give the entry a short title.").max(160),
  details: optText(4000),
  source: z.enum(["client_statement", "document", "third_party_confirmation"]),
  documentId: optText(64),
  correctsId: optText(64),
});

export const ScheduleInput = z.object({
  kind: z.enum(scheduleKinds),
  title: z.string().trim().min(3, "Say what the change is.").max(160),
  startsOn: anyDate,
  endsOn: anyDate.optional().or(z.literal("")).transform((v) => v || null),
  time: optText(40),
  location: optText(160),
  details: optText(1000),
});

export const ScheduleStatusInput = z.object({
  changeId: z.string().min(1),
  status: z.enum(["agreed", "declined", "withdrawn"]),
  note: optText(500),
});

/* ---------- documents ---------- */

export async function listDocuments(userId: string) {
  return getDb()
    .select()
    .from(caseDocument)
    .where(and(eq(caseDocument.userId, userId), isNull(caseDocument.removedAt)))
    .orderBy(desc(caseDocument.createdAt));
}

export async function getDocument(userId: string, documentId: string) {
  const [doc] = await getDb()
    .select()
    .from(caseDocument)
    .where(and(eq(caseDocument.id, documentId), eq(caseDocument.userId, userId)));
  return doc ?? null;
}

export async function recordDocument(input: {
  userId: string;
  id: string;
  filename: string;
  contentType: string;
  size: number;
  sha256: string;
  note: string | null;
  actor: Actor;
}) {
  const db = getDb();
  await db.insert(caseDocument).values({ ...input, uploadedBy: input.actor });
  await addPlatformEvent(input.userId, `Document uploaded: ${input.filename}`, `SHA-256 ${input.sha256}`, input.id);
}

export async function markDocumentRemoved(userId: string, documentId: string, actor: Actor) {
  const doc = await getDocument(userId, documentId);
  if (!doc || doc.removedAt) return null;
  await getDb().update(caseDocument).set({ removedAt: new Date() }).where(eq(caseDocument.id, documentId));
  await addPlatformEvent(userId, `Document removed: ${doc.filename}`, `Removed by ${actorLabelForStaff[actor]}. The file is no longer stored.`, documentId);
  return doc;
}

export async function saveScan(userId: string, documentId: string, scan: ScanResult) {
  await getDb()
    .update(caseDocument)
    .set({ scan })
    .where(and(eq(caseDocument.id, documentId), eq(caseDocument.userId, userId)));
}

/** Confirm, correct or remove one scanned field. Corrections go through the same redaction rules. */
export async function reviewScanField(
  userId: string,
  documentId: string,
  index: number,
  action: "confirm" | "correct" | "remove",
  newValue?: string,
) {
  const doc = await getDocument(userId, documentId);
  const field = doc?.scan?.fields[index];
  if (!doc?.scan || !field) return;
  const fields = [...doc.scan.fields];
  if (action === "confirm") fields[index] = { ...field, review: "confirmed" };
  if (action === "remove") fields[index] = { ...field, review: "removed" };
  if (action === "correct" && newValue?.trim()) {
    const r = redactValue(field.label, newValue);
    fields[index] = { ...field, value: r.value, masked: r.masked, review: "corrected" };
  }
  await saveScan(userId, documentId, { ...doc.scan, fields });
}

/* ---------- expense ledger ---------- */

export async function listLedger(userId: string) {
  const db = getDb();
  const entries = await db.select().from(ledgerEntry).where(eq(ledgerEntry.userId, userId)).orderBy(desc(ledgerEntry.spentOn), desc(ledgerEntry.createdAt));
  const ids = entries.map((e) => e.id);
  const events = ids.length
    ? await db.select().from(ledgerEvent).where(inArray(ledgerEvent.entryId, ids)).orderBy(asc(ledgerEvent.createdAt))
    : [];

  const expenses = entries.filter((e) => e.kind === "expense");
  const rows = expenses.map((e) => {
    const history = events.filter((ev) => ev.entryId === e.id);
    const adjustments = entries.filter((a) => a.kind === "adjustment" && a.adjustsId === e.id).reverse();
    const current = adjustments.reduce((sum, a) => sum + a.amount, e.amount);
    const status = (history.at(-1)?.status ?? "claimed") as LedgerStatus;
    const otherShare = Math.round((current * e.otherSharePct) / 100);
    return { ...e, history, adjustments, current, status, otherShare, clientShare: current - otherShare };
  });

  // Totals per status. Nothing here says anyone owes anything: disputed amounts are shown apart.
  const totals = Object.fromEntries(
    ledgerStatuses.map((s) => {
      const these = rows.filter((r) => r.status === s);
      return [s, { count: these.length, amount: these.reduce((n, r) => n + r.current, 0) }];
    }),
  ) as Record<LedgerStatus, { count: number; amount: number }>;

  return { rows, totals };
}

export async function addExpense(userId: string, input: z.infer<typeof ExpenseInput>, actor: Actor) {
  const db = getDb();
  const entryId = id();
  await db.insert(ledgerEntry).values({
    id: entryId,
    userId,
    kind: "expense",
    description: input.description,
    category: input.category,
    amount: input.amount,
    paidBy: input.paidBy,
    otherSharePct: input.otherSharePct,
    spentOn: input.spentOn,
    receiptId: input.receiptId,
    enteredBy: actor,
  });
  await db.insert(ledgerEvent).values({ id: id(), entryId, status: "claimed", actor, note: input.note });
}

async function getExpense(userId: string, entryId: string) {
  const [entry] = await getDb()
    .select()
    .from(ledgerEntry)
    .where(and(eq(ledgerEntry.id, entryId), eq(ledgerEntry.userId, userId), eq(ledgerEntry.kind, "expense")));
  return entry ?? null;
}

export async function addAdjustment(userId: string, input: z.infer<typeof AdjustmentInput>, actor: Actor) {
  const entry = await getExpense(userId, input.entryId);
  if (!entry) return;
  await getDb().insert(ledgerEntry).values({
    id: id(),
    userId,
    kind: "adjustment",
    adjustsId: entry.id,
    description: input.reason,
    category: entry.category,
    amount: input.amount,
    paidBy: entry.paidBy,
    otherSharePct: entry.otherSharePct,
    spentOn: today(),
    enteredBy: actor,
  });
}

export async function setLedgerStatus(userId: string, input: z.infer<typeof LedgerStatusInput>, actor: Actor) {
  const entry = await getExpense(userId, input.entryId);
  if (!entry) return;
  await getDb().insert(ledgerEvent).values({ id: id(), entryId: entry.id, status: input.status, actor, note: input.note });
  await addPlatformEvent(
    userId,
    `Expense marked ${ledgerStatusLabel[input.status].toLowerCase()}: ${entry.description}`,
    `Recorded by ${actorLabelForStaff[actor]}.${input.note ? ` Note: ${input.note}` : ""}`,
  );
}

/* ---------- timeline ---------- */

export async function listTimeline(userId: string) {
  return getDb()
    .select()
    .from(timelineEntry)
    .where(eq(timelineEntry.userId, userId))
    .orderBy(desc(timelineEntry.occurredOn), desc(timelineEntry.occurredAt), desc(timelineEntry.createdAt));
}

export async function addTimelineEntry(userId: string, input: z.infer<typeof TimelineInput>, actor: Actor) {
  // A client can only call their own words a "client statement"; documents must be theirs; only a
  // coordinator records a third-party confirmation (they're the one who checked it).
  const source = actor === "client" && input.source === "third_party_confirmation" ? "client_statement" : input.source;
  let documentId = input.documentId;
  if (documentId && !(await getDocument(userId, documentId))) documentId = null;
  if (source === "document" && !documentId) return { error: "Choose the document this entry comes from." };
  let correctsId = input.correctsId;
  if (correctsId) {
    const [orig] = await getDb()
      .select({ id: timelineEntry.id })
      .from(timelineEntry)
      .where(and(eq(timelineEntry.id, correctsId), eq(timelineEntry.userId, userId)));
    if (!orig) correctsId = null;
  }
  await getDb()
    .insert(timelineEntry)
    .values({ id: id(), userId, ...input, source, documentId, correctsId, enteredBy: actor });
  return {};
}

const OFFICE_TZ = "America/New_York";

async function addPlatformEvent(userId: string, title: string, details: string | null, documentId: string | null = null) {
  const now = new Date();
  await getDb()
    .insert(timelineEntry)
    .values({
      id: id(),
      userId,
      occurredOn: now.toLocaleDateString("en-CA", { timeZone: OFFICE_TZ }),
      occurredAt: now.toLocaleTimeString("en-GB", { timeZone: OFFICE_TZ, hour: "2-digit", minute: "2-digit" }),
      title,
      details,
      source: "platform_event",
      documentId,
      enteredBy: "system",
    });
}

export async function logExport(userId: string, actor: Actor, documents: number, entries: number) {
  await addPlatformEvent(userId, "Records exported", `Exported by ${actorLabelForStaff[actor]}: ${entries} timeline entries, ${documents} documents in the manifest.`);
}

/* ---------- parenting schedule ---------- */

export async function listSchedule(userId: string) {
  const db = getDb();
  const changes = await db.select().from(scheduleChange).where(eq(scheduleChange.userId, userId)).orderBy(desc(scheduleChange.startsOn), desc(scheduleChange.createdAt));
  const ids = changes.map((c) => c.id);
  const events = ids.length
    ? await db.select().from(scheduleEvent).where(inArray(scheduleEvent.changeId, ids)).orderBy(asc(scheduleEvent.createdAt))
    : [];
  return changes.map((c) => {
    const history = events.filter((e) => e.changeId === c.id);
    return { ...c, history, status: (history.at(-1)?.status ?? "proposed") as ScheduleStatus };
  });
}

export async function proposeChange(userId: string, input: z.infer<typeof ScheduleInput>, actor: Actor) {
  if (input.endsOn && input.endsOn < input.startsOn) return { error: "The end date is before the start date." };
  const db = getDb();
  const changeId = id();
  await db.insert(scheduleChange).values({ id: changeId, userId, ...input, enteredBy: actor });
  await db.insert(scheduleEvent).values({ id: id(), changeId, status: "proposed", actor });
  return {};
}

/** Agreed/declined record the other parent's answer; only a proposed change can move, and only once. */
export async function setScheduleStatus(userId: string, input: z.infer<typeof ScheduleStatusInput>, actor: Actor) {
  const db = getDb();
  const [change] = await db
    .select()
    .from(scheduleChange)
    .where(and(eq(scheduleChange.id, input.changeId), eq(scheduleChange.userId, userId)));
  if (!change) return;
  const [last] = await db.select().from(scheduleEvent).where(eq(scheduleEvent.changeId, change.id)).orderBy(desc(scheduleEvent.createdAt)).limit(1);
  if (last && last.status !== "proposed") return;
  await db.insert(scheduleEvent).values({ id: id(), changeId: change.id, status: input.status, actor, note: input.note });
  await addPlatformEvent(
    userId,
    `Schedule change ${scheduleStatusLabel[input.status].toLowerCase()}: ${change.title}`,
    `Recorded by ${actorLabelForStaff[actor]}.${input.note ? ` Note: ${input.note}` : ""}`,
  );
}

/* ---------- formatting ---------- */

export function formatDay(d: string) {
  const [y, m, day] = d.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, day)).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}

export function formatStamp(d: Date) {
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "America/New_York",
    timeZoneName: "short",
  });
}

export function formErrors(error: z.ZodError) {
  return error.issues[0]?.message ?? "Please check the form.";
}

/** Ledger amounts always show cents ($80.00), unlike service prices. */
export function formatMoney(cents: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 }).format(cents / 100);
}
