"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { deleteCaseFile, getCaseFile, MAX_SCAN_IMAGE_BYTES } from "@/lib/case-files";
import {
  addAdjustment,
  addExpense,
  addTimelineEntry,
  AdjustmentInput,
  ExpenseInput,
  formErrors,
  getDocument,
  LedgerStatusInput,
  markDocumentRemoved,
  proposeChange,
  reviewScanField,
  saveScan,
  ScheduleInput,
  ScheduleStatusInput,
  setLedgerStatus,
  setScheduleStatus,
  TimelineInput,
} from "@/lib/case-records";
import { ScanError, scanConfigured, scanDocument } from "@/lib/doc-scan";

// Every action here acts only on the signed-in client's own records, recorded as actor "client".

const base = "/dashboard/case";
const back = (page: string, params: Record<string, string> = {}): never => {
  const q = new URLSearchParams(params).toString();
  redirect(`${base}/${page}${q ? `?${q}` : ""}`);
};
const fields = (fd: FormData) => Object.fromEntries([...fd.entries()].filter(([, v]) => typeof v === "string"));

export async function scanDocumentAction(formData: FormData) {
  const { user } = await requireSession(`${base}/documents`);
  const docId = String(formData.get("id") ?? "");
  const doc = await getDocument(user.id, docId);
  if (!doc || doc.removedAt) back("documents");
  if (!scanConfigured()) back("documents", { error: "The document scan isn't switched on yet." });
  if (doc!.contentType !== "application/pdf" && doc!.size > MAX_SCAN_IMAGE_BYTES)
    back("documents", { error: "Images over 5 MB can't be scanned. Try a smaller photo or a PDF." });

  const bytes = await getCaseFile(user.id, docId);
  if (!bytes) back("documents", { error: "That file couldn't be found." });
  try {
    const scan = await scanDocument(bytes!, doc!.contentType);
    await saveScan(user.id, docId, scan);
  } catch (err) {
    console.error("scan failed", err);
    back("documents", { error: err instanceof ScanError ? err.message : "The scan failed. Please try again." });
  }
  revalidatePath(`${base}/documents`);
  back("documents", { scanned: docId });
}

export async function reviewFieldAction(formData: FormData) {
  const { user } = await requireSession(`${base}/documents`);
  const action = String(formData.get("action"));
  if (action !== "confirm" && action !== "correct" && action !== "remove") return;
  await reviewScanField(user.id, String(formData.get("id")), Number(formData.get("index")), action, String(formData.get("value") ?? ""));
  revalidatePath(`${base}/documents`);
}

export async function removeDocumentAction(formData: FormData) {
  const { user } = await requireSession(`${base}/documents`);
  const doc = await markDocumentRemoved(user.id, String(formData.get("id")), "client");
  if (doc) await deleteCaseFile(user.id, doc.id);
  revalidatePath(base, "layout");
  back("documents", { removed: "1" });
}

export async function addExpenseAction(formData: FormData) {
  const { user } = await requireSession(`${base}/expenses`);
  const parsed = ExpenseInput.safeParse(fields(formData));
  if (!parsed.success) back("expenses", { error: formErrors(parsed.error) });
  if (parsed.data!.receiptId && !(await getDocument(user.id, parsed.data!.receiptId))) parsed.data!.receiptId = null;
  await addExpense(user.id, parsed.data!, "client");
  revalidatePath(`${base}/expenses`);
  back("expenses", { added: "1" });
}

export async function adjustExpenseAction(formData: FormData) {
  const { user } = await requireSession(`${base}/expenses`);
  const parsed = AdjustmentInput.safeParse(fields(formData));
  if (!parsed.success) back("expenses", { error: formErrors(parsed.error) });
  await addAdjustment(user.id, parsed.data!, "client");
  revalidatePath(`${base}/expenses`);
  back("expenses");
}

export async function expenseStatusAction(formData: FormData) {
  const { user } = await requireSession(`${base}/expenses`);
  const parsed = LedgerStatusInput.safeParse(fields(formData));
  if (!parsed.success) back("expenses", { error: formErrors(parsed.error) });
  await setLedgerStatus(user.id, parsed.data!, "client");
  revalidatePath(base, "layout");
  back("expenses");
}

export async function addTimelineAction(formData: FormData) {
  const { user } = await requireSession(`${base}/timeline`);
  const parsed = TimelineInput.safeParse(fields(formData));
  if (!parsed.success) back("timeline", { error: formErrors(parsed.error) });
  const res = await addTimelineEntry(user.id, parsed.data!, "client");
  if (res.error) back("timeline", { error: res.error });
  revalidatePath(`${base}/timeline`);
  back("timeline", { added: "1" });
}

export async function proposeChangeAction(formData: FormData) {
  const { user } = await requireSession(`${base}/parenting`);
  const parsed = ScheduleInput.safeParse(fields(formData));
  if (!parsed.success) back("parenting", { error: formErrors(parsed.error) });
  const res = await proposeChange(user.id, parsed.data!, "client");
  if (res.error) back("parenting", { error: res.error });
  revalidatePath(`${base}/parenting`);
  back("parenting", { added: "1" });
}

export async function scheduleStatusAction(formData: FormData) {
  const { user } = await requireSession(`${base}/parenting`);
  const parsed = ScheduleStatusInput.safeParse(fields(formData));
  if (!parsed.success) back("parenting", { error: formErrors(parsed.error) });
  await setScheduleStatus(user.id, parsed.data!, "client");
  revalidatePath(base, "layout");
  back("parenting");
}
