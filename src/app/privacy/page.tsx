import type { Metadata } from "next";
import Link from "next/link";
import { LegalDocument } from "@/components/legal-document";
import { PageHeader } from "@/components/page-header";
import { privacy } from "@/content/privacy";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What personal information Deal With Your Ex collects, why, who receives it, and your choices.",
};

export default function PrivacyPage() {
  return (
    <>
      <PageHeader eyebrow="🔒 Legal" title="Privacy Policy" />
      <LegalDocument
        doc={privacy}
        intro={
          <>
            We don&apos;t sell personal information, and we don&apos;t use private messages or documents to train AI
            models. The rules for using our services are in our <Link href="/terms" className="font-semibold text-ink underline">Terms of Service</Link>.
          </>
        }
      />
    </>
  );
}
