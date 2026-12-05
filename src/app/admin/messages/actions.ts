"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { contactMessage } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";

/** Marks a contact-form message as handled (or back to new). */
export async function setMessageHandled(formData: FormData) {
  await requireAdmin("/admin/messages");
  const id = String(formData.get("id") ?? "");
  const handled = formData.get("handled") === "1";
  if (!id) return;
  await getDb()
    .update(contactMessage)
    .set({ handledAt: handled ? new Date() : null })
    .where(eq(contactMessage.id, id));
  revalidatePath("/admin", "layout");
}
