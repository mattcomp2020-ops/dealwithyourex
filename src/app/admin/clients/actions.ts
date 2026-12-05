"use server";

import { and, eq, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { user } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";

/** Grant or remove staff access (the playbook). Never changes an admin account. */
export async function setStaffAccess(formData: FormData) {
  await requireAdmin("/admin/clients");
  const id = String(formData.get("id") ?? "");
  const makeStaff = formData.get("staff") === "1";
  if (!id) return;
  await getDb()
    .update(user)
    .set({ role: makeStaff ? "staff" : "client" })
    .where(and(eq(user.id, id), ne(user.role, "admin")));
  revalidatePath("/admin/clients");
}
