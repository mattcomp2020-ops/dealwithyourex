import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { ContactForm } from "./contact-form";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="💌 Contact"
        title="Spill it. We're listening."
        intro="Not sure which service you need? Send us a note. It's free, confidential and there's no obligation."
      />
      <section className="container-x grid gap-10 lg:grid-cols-[1.6fr_1fr]">
        <ContactForm />
        <aside className="space-y-6 text-sm leading-relaxed text-muted">
          <div>
            <h2 className="font-semibold text-ink">Response time</h2>
            <p className="mt-1">We reply within one business day, usually much sooner.</p>
          </div>
          <div>
            <h2 className="font-semibold text-ink">Your privacy</h2>
            <p className="mt-1">What you share here is only seen by our coordinators. We never contact your ex without your go-ahead.</p>
          </div>
          <div className="rounded-2xl bg-sand p-5">
            <h2 className="font-semibold text-ink">In danger?</h2>
            <p className="mt-1">
              Call 911. For confidential 24/7 support, call the National Domestic Violence Hotline at{" "}
              <a className="font-semibold text-ink underline" href="tel:18007997233">1-800-799-7233</a>.
            </p>
          </div>
        </aside>
      </section>
    </>
  );
}
