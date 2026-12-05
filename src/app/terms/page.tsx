import type { Metadata } from "next";
import Link from "next/link";
import { LegalDocument } from "@/components/legal-document";
import { PageHeader } from "@/components/page-header";
import { terms } from "@/content/terms";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The terms that govern your use of Deal With Your Ex and its services.",
};

export default function TermsPage() {
  return (
    <>
      <PageHeader eyebrow="📜 Legal" title="Terms of Service" />
      <LegalDocument
        doc={terms}
        intro={
          <>
            How we handle personal information is in our <Link href="/privacy" className="font-semibold text-ink underline">Privacy Policy</Link>.
          </>
        }
      />
    </>
  );
}
