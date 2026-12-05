"use server";

import * as z from "zod";
import { getDb } from "@/db";
import { contactMessage } from "@/db/schema";

const ContactSchema = z.object({
  name: z.string().trim().min(1, "Please tell us your name.").max(120),
  email: z.email("Please enter a valid email.").trim().max(200),
  phone: z.string().trim().max(40).optional(),
  topic: z.string().trim().max(80).optional(),
  message: z.string().trim().min(10, "Tell us a little more (at least 10 characters).").max(5000),
});

export type ContactState = { ok?: boolean; error?: string };

export async function sendContactMessage(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const parsed = ContactSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Please check the form." };

  await getDb().insert(contactMessage).values({ id: crypto.randomUUID(), ...parsed.data });
  return { ok: true };
}
