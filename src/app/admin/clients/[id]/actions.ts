"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import {
  addTimelineEntry,
  formErrors,
  LedgerStatusInput,
  ScheduleStatusInput,
  setLedgerStatus,
  setScheduleStatus,
  TimelineInput,
} from "@/lib/case-records";

// Coordinator actions on a client's case file. Recorded with actor "coordinator".

const fields = (fd: FormData) => Object.fromEntries([...fd.entries()].filter(([, v]) => typeof v === "string"));

function done(clientId: string, params: Record<string, string> = {}): never {
  revalidatePath(`/admin/clients/${clientId}`);
  const q = new URLSearchParams(params).toString();
  redirect(`/admin/clients/${encodeURIComponent(clientId)}${q ? `?${q}` : ""}`);
}

export async function coordinatorLedgerStatus(formData: FormData) {
  await requireAdmin("/admin/clients");
  const clientId = String(formData.get("clientId"));
  const parsed = LedgerStatusInput.safeParse(fields(formData));
  if (!parsed.success) done(clientId, { error: formErrors(parsed.error) });
  await setLedgerStatus(clientId, parsed.data!, "coordinator");
  done(clientId);
}

export async function coordinatorScheduleStatus(formData: FormData) {
  await requireAdmin("/admin/clients");
  const clientId = String(formData.get("clientId"));
  const parsed = ScheduleStatusInput.safeParse(fields(formData));
  if (!parsed.success) done(clientId, { error: formErrors(parsed.error) });
  await setScheduleStatus(clientId, parsed.data!, "coordinator");
  done(clientId);
}

export async function coordinatorTimelineEntry(formData: FormData) {
  await requireAdmin("/admin/clients");
  const clientId = String(formData.get("clientId"));
  const parsed = TimelineInput.safeParse(fields(formData));
  if (!parsed.success) done(clientId, { error: formErrors(parsed.error) });
  const res = await addTimelineEntry(clientId, parsed.data!, "coordinator");
  if (res.error) done(clientId, { error: res.error });
  done(clientId, { added: "1" });
}
