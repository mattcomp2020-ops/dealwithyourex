import { redirect } from "next/navigation";

export default function CaseIndex() {
  redirect("/dashboard/case/documents");
}
