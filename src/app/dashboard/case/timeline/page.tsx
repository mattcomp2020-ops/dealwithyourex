import type { Metadata } from "next";
import { requireSession } from "@/lib/auth";
import { actorLabel, formatDay, formatStamp, listDocuments, listTimeline, sourceLabel } from "@/lib/case-records";
import { sourcePill } from "@/lib/case-styles";
import { addTimelineAction } from "../actions";
import { FlashFromParams, Notice, Pill, SectionTitle } from "../_ui";

export const metadata: Metadata = { title: "Timeline" };

export default async function TimelinePage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { user } = await requireSession("/dashboard/case/timeline");
  const params = await searchParams;
  const [entries, docs] = await Promise.all([listTimeline(user.id), listDocuments(user.id)]);
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" });
  const byId = new Map(entries.map((e) => [e.id, e]));
  const docName = new Map(docs.map((d) => [d.id, d.filename]));

  return (
    <div className="space-y-8">
      <FlashFromParams params={params} messages={{ added: "Added to your timeline." }} />

      <Notice>
        A private, dated record of what happened, in your words, with documents attached where you have them. Each entry
        is tagged with where it came from. Entries can&apos;t be edited; to fix one, add a correction. You can export it all
        for your lawyer. We can&apos;t promise a court will accept it, and if you get a subpoena or legal request, talk to a
        lawyer first.
      </Notice>

      <section className="card p-6 sm:p-8">
        <SectionTitle>Add an entry</SectionTitle>
        <form action={addTimelineAction} className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="label" htmlFor="occurredOn">When did it happen?</label>
            <input className="input" id="occurredOn" name="occurredOn" type="date" required max={today} defaultValue={today} />
          </div>
          <div>
            <label className="label" htmlFor="occurredAt">Time <span className="font-normal text-muted">(optional)</span></label>
            <input className="input" id="occurredAt" name="occurredAt" type="time" />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="title">What happened?</label>
            <input className="input" id="title" name="title" required maxLength={160} placeholder="e.g. Picked up boxes from the apartment" />
          </div>
          <div className="sm:col-span-2 lg:col-span-4">
            <label className="label" htmlFor="details">Details <span className="font-normal text-muted">(optional)</span></label>
            <textarea className="input min-h-28" id="details" name="details" maxLength={4000} placeholder="Stick to what you saw, heard and did." />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="documentId">Supporting document <span className="font-normal text-muted">(optional)</span></label>
            <select className="input" id="documentId" name="documentId" defaultValue="">
              <option value="">None (my own account)</option>
              {docs.map((d) => <option key={d.id} value={d.id}>{d.filename}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="source">This entry is</label>
            <select className="input" id="source" name="source" defaultValue="client_statement">
              <option value="client_statement">My statement</option>
              <option value="document">From the document</option>
            </select>
          </div>
          <div>
            <label className="label" htmlFor="correctsId">Correcting an entry? <span className="font-normal text-muted">(optional)</span></label>
            <select className="input" id="correctsId" name="correctsId" defaultValue={params.correct ?? ""}>
              <option value="">No</option>
              {entries.filter((e) => e.source !== "platform_event").map((e) => (
                <option key={e.id} value={e.id}>{formatDay(e.occurredOn)}: {e.title.slice(0, 40)}</option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2 lg:col-span-4">
            <button type="submit" className="btn-primary">Add entry</button>
          </div>
        </form>
      </section>

      <section>
        <SectionTitle
          aside={
            <a href="/dashboard/case/export" className="btn-dark">
              Export records
            </a>
          }
        >
          Timeline
        </SectionTitle>
        <p className="mt-2 text-xs text-muted">
          The export is one file with your timeline, a manifest of your documents with a fingerprint for each, your
          expenses and schedule changes. It opens in any browser and prints to PDF.
        </p>
        {entries.length === 0 ? (
          <div className="mt-4 rounded-2xl border-2 border-dashed border-ink/20 px-6 py-10 text-center">
            <p className="font-semibold">Nothing here yet</p>
          </div>
        ) : (
          <ol className="mt-5 space-y-3 border-l-4 border-ink/10 pl-5">
            {entries.map((e) => {
              const corrects = e.correctsId ? byId.get(e.correctsId) : null;
              return (
                <li key={e.id} className="relative rounded-2xl border-2 border-ink/10 bg-white p-4">
                  <span className="absolute -left-[1.85rem] top-5 h-3.5 w-3.5 rounded-full border-2 border-ink bg-sun" aria-hidden="true" />
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold">{formatDay(e.occurredOn)}{e.occurredAt && `, ${e.occurredAt}`}</span>
                    <Pill className={sourcePill[e.source]}>{sourceLabel[e.source]}</Pill>
                  </div>
                  <p className="mt-1 font-semibold">{e.title}</p>
                  {e.details && <p className="mt-1 whitespace-pre-wrap text-sm">{e.details}</p>}
                  {corrects && <p className="mt-1 text-xs font-bold text-pink-dark">Correction to: {corrects.title}</p>}
                  {e.documentId && (
                    <p className="mt-1 text-xs">
                      {docName.has(e.documentId) ? (
                        <a className="underline" href={`/dashboard/case/files/${e.documentId}`} target="_blank" rel="noopener">📎 {docName.get(e.documentId)}</a>
                      ) : (
                        <span className="text-muted">📎 file removed</span>
                      )}
                    </p>
                  )}
                  <p className="mt-2 text-xs text-muted">Recorded by {actorLabel[e.enteredBy]} · {formatStamp(e.createdAt)}</p>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </div>
  );
}
