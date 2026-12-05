import type { Metadata } from "next";
import Link from "next/link";
import { scheduleKinds } from "@/db/schema";
import { requireSession } from "@/lib/auth";
import { actorLabel, formatDay, formatStamp, kindLabel, listSchedule, scheduleStatusLabel } from "@/lib/case-records";
import { schedulePill } from "@/lib/case-styles";
import { proposeChangeAction, scheduleStatusAction } from "../actions";
import { FlashFromParams, Notice, Pill, SectionTitle, smallBtn } from "../_ui";

export const metadata: Metadata = { title: "Parenting schedule" };

export default async function ParentingPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { user } = await requireSession("/dashboard/case/parenting");
  const params = await searchParams;
  const changes = await listSchedule(user.id);
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" });
  const open = changes.filter((c) => c.status === "proposed");
  const closed = changes.filter((c) => c.status !== "proposed");

  return (
    <div className="space-y-8">
      <FlashFromParams params={params} messages={{ added: "Proposed. It stays “proposed” until the other parent agrees." }} />

      <div className="rounded-2xl border-2 border-ink bg-pink-light p-5 text-sm">
        <p className="font-bold">Worried about a child&apos;s safety?</p>
        <p className="mt-1">
          If anyone is in danger right now, call <b>911</b>. For anything else about a child&apos;s safety, don&apos;t put
          it here: <Link href="/contact" className="font-bold underline">tell us directly</Link> and we&apos;ll pause
          everything else. National Domestic Violence Hotline: <b>1-800-799-7233</b>, or text START to 88788.
        </p>
      </div>

      <Notice>
        Optional, for day-to-day logistics: swapped weekends, pickup times, holidays. A change stays <b>proposed</b> until
        the other parent agrees. Nothing here changes a custody or court order: if your order says something different,
        follow the order and ask your lawyer. Keep child details to a minimum; first names or &ldquo;the kids&rdquo; is
        plenty.
      </Notice>

      <section className="card p-6 sm:p-8">
        <SectionTitle>Propose a change</SectionTitle>
        <form action={proposeChangeAction} className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="label" htmlFor="kind">Type</label>
            <select className="input" id="kind" name="kind" defaultValue="swap">
              {scheduleKinds.map((k) => <option key={k} value={k}>{kindLabel[k]}</option>)}
            </select>
          </div>
          <div className="sm:col-span-1 lg:col-span-3">
            <label className="label" htmlFor="title">What&apos;s the change?</label>
            <input className="input" id="title" name="title" required maxLength={160} placeholder="e.g. Swap weekends: kids with me Mar 14–15" />
          </div>
          <div>
            <label className="label" htmlFor="startsOn">Date</label>
            <input className="input" id="startsOn" name="startsOn" type="date" required min={today} defaultValue={today} />
          </div>
          <div>
            <label className="label" htmlFor="endsOn">Until <span className="font-normal text-muted">(optional)</span></label>
            <input className="input" id="endsOn" name="endsOn" type="date" min={today} />
          </div>
          <div>
            <label className="label" htmlFor="time">Time <span className="font-normal text-muted">(optional)</span></label>
            <input className="input" id="time" name="time" maxLength={40} placeholder="e.g. 5:30 pm" />
          </div>
          <div>
            <label className="label" htmlFor="location">Exchange place <span className="font-normal text-muted">(optional)</span></label>
            <input className="input" id="location" name="location" maxLength={160} placeholder="e.g. School front gate" />
          </div>
          <div className="sm:col-span-2 lg:col-span-4">
            <label className="label" htmlFor="details">Details <span className="font-normal text-muted">(optional)</span></label>
            <textarea className="input min-h-20" id="details" name="details" maxLength={1000} />
          </div>
          <div className="sm:col-span-2 lg:col-span-4">
            <button type="submit" className="btn-primary">Propose change</button>
            <span className="ml-3 text-xs text-muted">On The Go-Between, your coordinator passes it on and records the answer.</span>
          </div>
        </form>
      </section>

      <section>
        <SectionTitle>Waiting for an answer</SectionTitle>
        {open.length === 0 ? (
          <p className="mt-3 text-sm text-muted">Nothing waiting.</p>
        ) : (
          <ul className="mt-4 space-y-3">{open.map((c) => <ChangeCard key={c.id} change={c} />)}</ul>
        )}
      </section>

      {closed.length > 0 && (
        <section>
          <SectionTitle>Decided</SectionTitle>
          <ul className="mt-4 space-y-3">{closed.map((c) => <ChangeCard key={c.id} change={c} />)}</ul>
        </section>
      )}
    </div>
  );
}

function ChangeCard({ change: c }: { change: Awaited<ReturnType<typeof listSchedule>>[number] }) {
  return (
    <li className="card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-semibold">{c.title}</p>
          <p className="text-xs text-muted">
            {kindLabel[c.kind]} · {formatDay(c.startsOn)}
            {c.endsOn && ` – ${formatDay(c.endsOn)}`}
            {c.time && ` · ${c.time}`}
            {c.location && ` · ${c.location}`}
          </p>
          {c.details && <p className="mt-1 whitespace-pre-wrap text-sm">{c.details}</p>}
        </div>
        <Pill className={schedulePill[c.status]}>{scheduleStatusLabel[c.status]}</Pill>
      </div>
      <ul className="mt-2 space-y-0.5 text-xs text-muted">
        {c.history.map((h) => (
          <li key={h.id}>
            {scheduleStatusLabel[h.status]}, recorded by {actorLabel[h.actor]} · {formatStamp(h.createdAt)}
            {h.note && <>: {h.note}</>}
          </li>
        ))}
      </ul>
      {c.status === "proposed" && (
        <div className="mt-3 flex flex-wrap gap-2">
          {(
            [
              ["agreed", "They agreed"],
              ["declined", "They said no"],
              ["withdrawn", "Withdraw"],
            ] as const
          ).map(([status, label]) => (
            <form key={status} action={scheduleStatusAction}>
              <input type="hidden" name="changeId" value={c.id} />
              <input type="hidden" name="status" value={status} />
              <button type="submit" className={smallBtn}>{label}</button>
            </form>
          ))}
        </div>
      )}
    </li>
  );
}
