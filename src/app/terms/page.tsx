import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = { title: "Terms of Service" };

export default function TermsPage() {
  return (
    <>
      <PageHeader eyebrow="📜 Legal" title="Terms of Service" />
      <section className="container-x max-w-3xl space-y-4 leading-relaxed text-muted">
        <p className="rounded-xl bg-sand p-4 text-sm">
          Placeholder. Have a lawyer draft your Terms of Service before launch. They should cover
          service scope, the fact that you are not a law firm, refunds and cancellations, limitation of
          liability and acceptable use.
        </p>
      </section>
    </>
  );
}
