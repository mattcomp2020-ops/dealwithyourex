import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getMessageCounts } from "@/lib/admin-data";
import { AdminNav } from "./_components/admin-nav";

// No title here: layout metadata is sent even to visitors who then get a 404, so keep it neutral.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Each page and action also checks the role; this keeps non-admins from seeing the shell.
  const { user } = await requireAdmin();
  const messages = await getMessageCounts();

  return (
    <div className="container-x py-10 sm:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Case board</h1>
          <p className="mt-1 text-sm text-muted">Signed in as {user.email}. Only owner accounts can see this.</p>
        </div>
        <div className="flex flex-wrap gap-5">
          <Link href="/staff/playbook" className="text-sm font-bold underline decoration-pink decoration-2 underline-offset-4">
            Staff playbook →
          </Link>
          <Link href="/dashboard" className="text-sm font-bold underline decoration-pink decoration-2 underline-offset-4">
            Client view →
          </Link>
        </div>
      </div>
      <div className="mt-6">
        <AdminNav newMessages={messages.new} />
      </div>
      <div className="mt-8">{children}</div>
    </div>
  );
}
