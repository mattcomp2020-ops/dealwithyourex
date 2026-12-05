import { eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDb } from "@/db";
import { user } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { formatBytes } from "@/lib/case-files";
import {
  actorLabelForStaff,
  categoryLabel,
  formatDay,
  formatMoney,
  formatStamp,
  kindLabel,
  ledgerStatusLabel,
  listDocuments,
  listLedger,
  listSchedule,
  listTimeline,
  scheduleStatusLabel,
  sourceLabel,
} from "@/lib/case-records";
import { ledgerPill, schedulePill, sourcePill } from "@/lib/case-styles";
import { documentTypes } from "@/lib/doc-scan";
import { EmptyState } from "../../_components/ui";
import { coordinatorLedgerStatus, coordinatorScheduleStatus, coordinatorTimelineEntry } from "./actions";

export const metadata = { title: "Case file" };

const btn = "rounded-full border-2 border-ink/20 bg-white px-3 py-1 text-xs font-bold hover:border-ink";
const noteInput = "w-44 rounded-lg border-2 border-ink/20 px-2 py-1 text-xs";

export default async function ClientCaseFile({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { id } = await params;
  await requireAdmin(`/admin/clients/${id}`);
  const flash = await searchParams;
  const [client] = await getDb().select({ id: user.id, name: user.name, email: user.email, role: user.role }).from(user).where(eq(user.id, id));
  if (!client) notFound();

  const [documents, ledger, schedule, timeline] = await Promise.all([listDocuments(id), listLedger(id), listSchedule(id), listTimeline(id)]);
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" });

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link href="/admin/clients" className="text-sm font-bold text-muted hover:text-ink">← Clients</Link>
          <h2 className="mt-2 font-display text-2xl font-extrabold">{client.name}</h2>
          <a href={`mailto:${client.email}`} className="text-sm text-pink-dark underline-offset-2 hover:underline">{client.email}</a>
        </div>
        <a href={`/admin/clients/${id}/export`} className="btn-dark">Export records</a>
      </div>

      {flash.error && <p role="alert" className="rounded-2xl border-2 border-pink/50 bg-pink-light px-5 py-3 text-sm">{flash.error}</p>}
      {flash.added && <p role="status" className="rounded-2xl border-2 border-teal/40 bg-teal-light px-5 py-3 text-sm">Added to the timeline.</p>}

      <p className="max-w-3xl text-sm text-muted">
        Everything you record here is labelled &ldquo;coordinator&rdquo; in the client&apos;s history. Record only what you
        actually confirmed (Playbook, chapter 6): agreement means the other person said yes to you; nothing here is a
        legal finding or proof of coverage.
      </p>

      <section>
        <h3 className="font-display text-xl font-extrabold">Shared expenses</h3>
        {ledger.rows.length === 0 ? (
          <div className="mt-3"><EmptyState title="No expenses" /></div>
        ) : (
          <ul className="mt-3 space-y-2">
            {ledger.rows.map((e) => (
              <li key={e.id} className="rounded-2xl border-2 border-ink/10 bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold">
                    {e.description} <span className="text-xs font-normal text-muted">· {formatDay(e.spentOn)} · {categoryLabel[e.category]} · paid by {e.paidBy === "client" ? "client" : "other party"} · other share {e.otherSharePct}%</span>
                  </p>
                  <span className="flex items-center gap-2">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${ledgerPill[e.status]}`}>{ledgerStatusLabel[e.status]}</span>
                    <b className="tabular-nums">{formatMoney(e.current)}</b>
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted">
                  {e.history.map((h) => `${ledgerStatusLabel[h.status]} (${actorLabelForStaff[h.actor]}, ${formatStamp(h.createdAt)}${h.note ? `: ${h.note}` : ""})`).join(" → ")}
                </p>
                <form action={coordinatorLedgerStatus} className="mt-2 flex flex-wrap items-center gap-2">
                  <input type="hidden" name="clientId" value={id} />
                  <input type="hidden" name="entryId" value={e.id} />
                  <input name="note" placeholder="How confirmed (optional)" maxLength={500} className={noteInput} aria-label="Note" />
                  {(["agreed", "paid", "disputed"] as const).filter((s) => s !== e.status).map((s) => (
                    <button key={s} type="submit" name="status" value={s} className={btn}>Mark {ledgerStatusLabel[s].toLowerCase()}</button>
                  ))}
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h3 className="font-display text-xl font-extrabold">Parenting schedule</h3>
        {schedule.length === 0 ? (
          <div className="mt-3"><EmptyState title="No schedule changes" /></div>
        ) : (
          <ul className="mt-3 space-y-2">
            {schedule.map((c) => (
              <li key={c.id} className="rounded-2xl border-2 border-ink/10 bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold">
                    {c.title} <span className="text-xs font-normal text-muted">· {kindLabel[c.kind]} · {formatDay(c.startsOn)}{c.endsOn && ` – ${formatDay(c.endsOn)}`}{c.time && ` · ${c.time}`}{c.location && ` · ${c.location}`}</span>
                  </p>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${schedulePill[c.status]}`}>{scheduleStatusLabel[c.status]}</span>
                </div>
                {c.details && <p className="mt-1 text-sm">{c.details}</p>}
                <p className="mt-1 text-xs text-muted">
                  {c.history.map((h) => `${scheduleStatusLabel[h.status]} (${actorLabelForStaff[h.actor]}, ${formatStamp(h.createdAt)}${h.note ? `: ${h.note}` : ""})`).join(" → ")}
                </p>
                {c.status === "proposed" && (
                  <form action={coordinatorScheduleStatus} className="mt-2 flex flex-wrap items-center gap-2">
                    <input type="hidden" name="clientId" value={id} />
                    <input type="hidden" name="changeId" value={c.id} />
                    <input name="note" placeholder="e.g. Other parent replied by text" maxLength={500} className={noteInput} aria-label="Note" />
                    <button type="submit" name="status" value="agreed" className={btn}>Other parent agreed</button>
                    <button type="submit" name="status" value="declined" className={btn}>Other parent declined</button>
                  </form>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h3 className="font-display text-xl font-extrabold">Documents</h3>
        {documents.length === 0 ? (
          <div className="mt-3"><EmptyState title="No documents" /></div>
        ) : (
          <ul className="mt-3 space-y-2">
            {documents.map((d) => (
              <li key={d.id} className="rounded-2xl border-2 border-ink/10 bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <a href={`/dashboard/case/files/${d.id}`} target="_blank" rel="noopener" className="break-all font-semibold underline decoration-pink decoration-2 underline-offset-4">{d.filename}</a>
                  <span className="text-xs text-muted">{formatBytes(d.size)} · {formatStamp(d.createdAt)}</span>
                </div>
                {d.note && <p className="mt-1 text-sm">{d.note}</p>}
                {d.scan && (
                  <div className="mt-2 text-sm">
                    <p>
                      <b>{documentTypes[d.scan.documentType as keyof typeof documentTypes] ?? "Document"}:</b> {d.scan.summary}
                    </p>
                    <ul className="mt-1 grid gap-x-6 gap-y-0.5 text-xs sm:grid-cols-2">
                      {d.scan.fields.filter((f) => f.review !== "removed").map((f, i) => (
                        <li key={i}>
                          <span className="text-muted">{f.label}:</span> {f.value}{" "}
                          <span className={f.review === "unreviewed" ? "font-bold text-pink-dark" : "text-teal-dark"}>
                            ({f.review === "unreviewed" ? `unchecked, ${f.confidence}` : `${f.review} by client`})
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h3 className="font-display text-xl font-extrabold">Timeline</h3>
        <form action={coordinatorTimelineEntry} className="mt-3 grid gap-3 rounded-2xl border-2 border-ink/10 bg-white p-4 sm:grid-cols-4">
          <input type="hidden" name="clientId" value={id} />
          <input className="input py-2 text-sm" name="occurredOn" type="date" required max={today} defaultValue={today} aria-label="Date" />
          <input className="input py-2 text-sm sm:col-span-2" name="title" required maxLength={160} placeholder="What happened" aria-label="Title" />
          <select className="input py-2 text-sm" name="source" defaultValue="third_party_confirmation" aria-label="Source">
            <option value="third_party_confirmation">Third-party confirmation</option>
            <option value="client_statement">Client statement (told to me)</option>
            <option value="document">From a document</option>
          </select>
          <textarea className="input min-h-16 py-2 text-sm sm:col-span-3" name="details" maxLength={4000} placeholder="Who confirmed it, how, and what exactly they said" aria-label="Details" />
          <select className="input py-2 text-sm" name="documentId" defaultValue="" aria-label="Document">
            <option value="">No document</option>
            {documents.map((d) => <option key={d.id} value={d.id}>{d.filename}</option>)}
          </select>
          <div className="sm:col-span-4"><button type="submit" className="btn-primary">Add entry</button></div>
        </form>
        <ol className="mt-4 space-y-2">
          {timeline.map((t) => (
            <li key={t.id} className="rounded-xl border-2 border-ink/5 bg-white px-4 py-3 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <b>{formatDay(t.occurredOn)}{t.occurredAt && `, ${t.occurredAt}`}</b>
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${sourcePill[t.source]}`}>{sourceLabel[t.source]}</span>
                <span className="text-xs text-muted">by {actorLabelForStaff[t.enteredBy]} · {formatStamp(t.createdAt)}</span>
              </div>
              <p className="mt-0.5 font-semibold">{t.title}</p>
              {t.details && <p className="whitespace-pre-wrap text-muted">{t.details}</p>}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
