import type { Metadata } from "next";
import { expenseCategories, type LedgerStatus } from "@/db/schema";
import { requireSession } from "@/lib/auth";
import { actorLabel, categoryLabel, formatDay, formatMoney, formatStamp, ledgerStatusLabel, listDocuments, listLedger } from "@/lib/case-records";
import { ledgerPill } from "@/lib/case-styles";
import { addExpenseAction, adjustExpenseAction, expenseStatusAction } from "../actions";
import { FlashFromParams, Notice, Pill, SectionTitle, smallBtn } from "../_ui";

export const metadata: Metadata = { title: "Shared expenses" };

const nextStatuses: Record<LedgerStatus, LedgerStatus[]> = {
  claimed: ["agreed", "disputed"],
  agreed: ["paid", "disputed"],
  disputed: ["agreed"],
  paid: ["disputed"],
};

const statusButton: Record<LedgerStatus, string> = {
  claimed: "Claimed",
  agreed: "They agreed",
  paid: "It's been paid",
  disputed: "It's disputed",
};

export default async function ExpensesPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { user } = await requireSession("/dashboard/case/expenses");
  const params = await searchParams;
  const [{ rows, totals }, docs] = await Promise.all([listLedger(user.id), listDocuments(user.id)]);
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" });

  return (
    <div className="space-y-8">
      <FlashFromParams params={params} messages={{ added: "Expense added as claimed." }} />

      <Notice>
        A shared record of who paid for what, and where each expense stands. It&apos;s for keeping track only: we don&apos;t
        collect or move money, and nothing here decides what anyone legally owes. A disputed amount isn&apos;t owed by
        anyone until it&apos;s sorted out.
      </Notice>

      <section className="grid gap-3 sm:grid-cols-4">
        {(["claimed", "agreed", "paid", "disputed"] as const).map((s) => (
          <div key={s} className="rounded-2xl border-2 border-ink/10 bg-white p-4">
            <Pill className={ledgerPill[s]}>{ledgerStatusLabel[s]}</Pill>
            <p className="mt-2 font-display text-2xl font-extrabold tabular-nums">{formatMoney(totals[s].amount)}</p>
            <p className="text-xs text-muted">{totals[s].count} {totals[s].count === 1 ? "expense" : "expenses"}</p>
          </div>
        ))}
      </section>

      <section className="card p-6 sm:p-8">
        <SectionTitle>Add an expense</SectionTitle>
        <form action={addExpenseAction} className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="label" htmlFor="description">What was it for?</label>
            <input className="input" id="description" name="description" required maxLength={200} placeholder="e.g. School trip, Maya" />
          </div>
          <div>
            <label className="label" htmlFor="category">Category</label>
            <select className="input" id="category" name="category" defaultValue="kids">
              {expenseCategories.map((c) => <option key={c} value={c}>{categoryLabel[c]}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="amount">Amount ($)</label>
            <input className="input" id="amount" name="amount" required inputMode="decimal" pattern="\d{1,6}(\.\d{1,2})?" placeholder="42.50" />
          </div>
          <div>
            <label className="label" htmlFor="spentOn">Date</label>
            <input className="input" id="spentOn" name="spentOn" type="date" required max={today} defaultValue={today} />
          </div>
          <div>
            <label className="label" htmlFor="paidBy">Who paid?</label>
            <select className="input" id="paidBy" name="paidBy" defaultValue="client">
              <option value="client">I paid</option>
              <option value="other">They paid</option>
            </select>
          </div>
          <div>
            <label className="label" htmlFor="otherSharePct">Their share</label>
            <select className="input" id="otherSharePct" name="otherSharePct" defaultValue="50">
              {[0, 25, 33, 40, 50, 60, 67, 75, 100].map((p) => <option key={p} value={p}>{p}%</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="receiptId">Receipt <span className="font-normal text-muted">(optional)</span></label>
            <select className="input" id="receiptId" name="receiptId" defaultValue="">
              <option value="">None</option>
              {docs.map((d) => <option key={d.id} value={d.id}>{d.filename}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="note">Note <span className="font-normal text-muted">(optional)</span></label>
            <input className="input" id="note" name="note" maxLength={500} />
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <button type="submit" className="btn-primary">Add expense</button>
            <span className="ml-3 text-xs text-muted">Upload receipts in Documents first to attach them.</span>
          </div>
        </form>
      </section>

      <section>
        <SectionTitle>Expenses</SectionTitle>
        {rows.length === 0 ? (
          <div className="mt-4 rounded-2xl border-2 border-dashed border-ink/20 px-6 py-10 text-center">
            <p className="font-semibold">No expenses yet</p>
          </div>
        ) : (
          <ul className="mt-4 space-y-3">
            {rows.map((e) => (
              <li key={e.id} className="card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{e.description}</p>
                    <p className="text-xs text-muted">
                      {formatDay(e.spentOn)} · {categoryLabel[e.category]} · {e.paidBy === "client" ? "you paid" : "they paid"} · their share {e.otherSharePct}% (
                      {formatMoney(e.otherShare)})
                      {e.receiptId && (
                        <> · <a className="underline" href={`/dashboard/case/files/${e.receiptId}`} target="_blank" rel="noopener">receipt</a></>
                      )}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Pill className={ledgerPill[e.status]}>{ledgerStatusLabel[e.status]}</Pill>
                    <span className="font-display text-lg font-extrabold tabular-nums">{formatMoney(e.current)}</span>
                  </div>
                </div>

                {e.adjustments.length > 0 && (
                  <ul className="mt-2 space-y-0.5 text-xs text-muted">
                    <li>Originally {formatMoney(e.amount)}</li>
                    {e.adjustments.map((a) => (
                      <li key={a.id}>
                        {a.amount > 0 ? "+" : "−"}{formatMoney(Math.abs(a.amount))}: {a.description} ({actorLabel[a.enteredBy]}, {formatStamp(a.createdAt)})
                      </li>
                    ))}
                  </ul>
                )}

                <details className="mt-2 text-xs text-muted">
                  <summary className="cursor-pointer font-bold">History</summary>
                  <ul className="mt-1 space-y-0.5">
                    {e.history.map((h) => (
                      <li key={h.id}>
                        {ledgerStatusLabel[h.status]}, recorded by {actorLabel[h.actor]} · {formatStamp(h.createdAt)}
                        {h.note && <>: {h.note}</>}
                      </li>
                    ))}
                  </ul>
                </details>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {nextStatuses[e.status].map((s) => (
                    <form key={s} action={expenseStatusAction}>
                      <input type="hidden" name="entryId" value={e.id} />
                      <input type="hidden" name="status" value={s} />
                      <button type="submit" className={smallBtn}>{statusButton[s]}</button>
                    </form>
                  ))}
                  <details>
                    <summary className={`${smallBtn} cursor-pointer list-none`}>Change amount</summary>
                    <form action={adjustExpenseAction} className="mt-2 flex flex-wrap gap-2">
                      <input type="hidden" name="entryId" value={e.id} />
                      <input name="amount" required inputMode="decimal" placeholder="-10.00" aria-label="Change in dollars" className="w-28 rounded-lg border-2 border-ink px-2 py-1 text-sm" />
                      <input name="reason" required maxLength={300} placeholder="Why it changed" aria-label="Reason" className="w-56 rounded-lg border-2 border-ink px-2 py-1 text-sm" />
                      <button type="submit" className={smallBtn}>Add adjustment</button>
                    </form>
                  </details>
                </div>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-4 text-xs text-muted">
          &ldquo;They agreed&rdquo; records what you were told. If your coordinator confirmed it with the other person, the
          history says so.
        </p>
      </section>
    </div>
  );
}
