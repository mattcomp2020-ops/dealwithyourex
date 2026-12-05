import type { Metadata } from "next";
import Link from "next/link";
import { getSession, isAdmin, requireStaff } from "@/lib/auth";
import { getPlaybookFile, PLAYBOOK_PDF, playbookIsPublic } from "@/lib/staff-files";

// Neutral title: metadata is sent even to visitors who end up with a 404.
export const metadata: Metadata = { title: "Team", robots: { index: false, follow: false } };

const essentials = [
  { k: "1", t: "Nothing goes to the ex without approval.", d: "Exact words, recipient, channel and timing, approved by the client." },
  { k: "2", t: "Safety stops everything.", d: "Threats, stalking, a protective order or fear: pause outbound work and escalate." },
  { k: "3", t: "We coordinate. We don't compel.", d: "The other person can say no. Never pressure, repossess or remove anyone." },
  { k: "4", t: "Not lawyers, therapists or collectors.", d: "No legal advice or debt collection. Refer, e.g. via Lawyer Up." },
  { k: "5", t: "Never touch the ex's accounts.", d: "No passwords, codes, tracking, locating or address-finding." },
  { k: "6", t: "Minimum information, minimum sharing.", d: "No case details in email subjects, previews or texts." },
  { k: "7", t: "Facts, not labels.", d: "\"Client reports…\" for claims. Never call it abuse, theft or fraud." },
  { k: "8", t: "Every case has an owner and a next step.", d: "Done means verified, not assumed." },
];

export default async function StaffPlaybook() {
  // While PLAYBOOK_PUBLIC is on, anyone with the link can read this page; otherwise staff only.
  const isPublic = playbookIsPublic();
  const session = isPublic ? await getSession() : await requireStaff();
  const pdf = await getPlaybookFile(PLAYBOOK_PDF);
  const meta = pdf.metadata;
  const published = Boolean(pdf.value);

  return (
    <div className="container-x py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-extrabold tracking-tight">Staff area</h1>
          <p className="mt-1 text-sm text-muted">
            {session ? `Signed in as ${session.user.email}. ` : ""}
            {isPublic ? "This page is temporarily open to anyone with the link." : "Internal and confidential: don't share outside the team."}
          </p>
        </div>
        {isAdmin(session) && (
          <Link href="/admin" className="text-sm font-bold underline decoration-pink decoration-2 underline-offset-4">
            Owner view →
          </Link>
        )}
      </div>

      <section className="card mt-8 overflow-hidden">
        <div className="flex flex-wrap items-center gap-5 border-b-2 border-ink bg-sun p-6">
          <span className="grid h-16 w-16 place-items-center rounded-2xl border-2 border-ink bg-white text-4xl" aria-hidden="true">
            📘
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-2xl font-extrabold">Operations Playbook</h2>
            <p className="text-sm font-semibold">How we run every case: calmly, legally, and without ever making things worse.</p>
          </div>
          {published && (
            <p className="text-right text-xs font-bold">
              {meta?.version ?? ""}
              {meta?.updated && <span className="block font-semibold opacity-75">Updated {meta.updated}</span>}
            </p>
          )}
        </div>
        <div className="p-6">
          {published ? (
            <div className="flex flex-wrap gap-3">
              <a href="/staff/playbook/view" className="btn-primary">Read the playbook</a>
              <a href="/staff/playbook/download" className="btn-outline">Download PDF</a>
            </div>
          ) : (
            <p className="text-sm text-muted">The playbook hasn&apos;t been published yet. Run <code>npm run publish</code> in docs/playbook.</p>
          )}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl font-extrabold">The eight rules</h2>
        <p className="mt-1 text-sm text-muted">The one-page version. Everything in the playbook is how to keep these.</p>
        <ol className="mt-5 grid gap-3 sm:grid-cols-2">
          {essentials.map((r) => (
            <li key={r.k} className="flex gap-3 rounded-2xl border-2 border-ink bg-white p-4">
              <span className="grid h-8 w-8 flex-none place-items-center rounded-lg border-2 border-ink bg-sun font-display font-extrabold">{r.k}</span>
              <span>
                <span className="block font-display font-bold leading-snug">{r.t}</span>
                <span className="text-sm text-muted">{r.d}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-10 rounded-2xl border-2 border-ink bg-pink-light p-5 text-sm">
        <p className="font-display text-lg font-extrabold">Emergency</p>
        <p className="mt-1">
          Immediate danger: the client should call <b>911</b> when safe. 24/7 support: National Domestic Violence Hotline{" "}
          <a href="tel:18007997233" className="font-bold underline">1-800-799-7233</a> or text START to 88788. Pause all
          outbound work and escalate to the safety lead.
        </p>
      </section>
    </div>
  );
}
