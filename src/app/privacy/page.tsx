import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <>
      <PageHeader eyebrow="📜 Legal" title="Privacy Policy" />
      <section className="container-x max-w-3xl space-y-4 leading-relaxed text-muted">
        <p className="rounded-xl bg-sand p-4 text-sm">
          Placeholder. Have a lawyer draft your Privacy Policy before launch. It should describe what
          personal data you collect (account details, contact form messages, order history), that
          payments are processed by Stripe, how long data is kept and how clients can request deletion.
        </p>
      </section>
    </>
  );
}
