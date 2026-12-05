import type { Metadata } from "next";
import Link from "next/link";
import { TabNav } from "@/components/tab-nav";
import { requireSession } from "@/lib/auth";

export const metadata: Metadata = { robots: { index: false, follow: false } };

const tabs = [
  { href: "/dashboard/case/documents", label: "Documents" },
  { href: "/dashboard/case/expenses", label: "Shared expenses" },
  { href: "/dashboard/case/timeline", label: "Timeline" },
  { href: "/dashboard/case/parenting", label: "Parenting schedule" },
];

export default async function CaseLayout({ children }: { children: React.ReactNode }) {
  await requireSession("/dashboard/case/documents");
  return (
    <div className="container-x py-10 sm:py-12">
      <Link href="/dashboard" className="text-sm font-bold text-muted hover:text-ink">
        ← Dashboard
      </Link>
      <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Your case file</h1>
      <p className="mt-1 max-w-2xl text-sm text-muted">
        Private records for you and your coordinator. Nothing here is shared with your ex. Entries can&apos;t be edited or
        back-dated: changes are added as new entries, so the history stays honest.
      </p>
      <div className="mt-6">
        <TabNav label="Case file sections" tabs={tabs} />
      </div>
      <div className="mt-8">{children}</div>
    </div>
  );
}
