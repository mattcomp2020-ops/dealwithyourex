import { redirect } from "next/navigation";
import { requireStaff } from "@/lib/auth";
import { playbookIsPublic } from "@/lib/staff-files";

export default async function StaffHome() {
  if (!playbookIsPublic()) await requireStaff("/staff");
  redirect("/staff/playbook");
}
