import "server-only";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { user } from "@/db/schema";
import type { Actor } from "@/db/schema";
import { formatBytes } from "./case-files";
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
  logExport,
  scheduleStatusLabel,
  sourceLabel,
} from "./case-records";
import { documentTypes } from "./doc-scan";

const esc = (s: string | null | undefined) =>
  (s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/**
 * A self-contained HTML file of a client's records: timeline (each entry tagged by source), document manifest
 * with SHA-256 fingerprints, expenses and schedule changes. Opens in any browser and prints to PDF.
 */
export async function buildExport(userId: string, actor: Actor) {
  const [account] = await getDb().select({ name: user.name, email: user.email }).from(user).where(eq(user.id, userId));
  const [timeline, documents, ledger, schedule] = await Promise.all([
    listTimeline(userId),
    listDocuments(userId),
    listLedger(userId),
    listSchedule(userId),
  ]);
  const generated = new Date();
  const docName = new Map(documents.map((d) => [d.id, d.filename]));

  const manifest = JSON.stringify(documents.map((d) => ({ id: d.id, filename: d.filename, size: d.size, sha256: d.sha256, uploaded: d.createdAt.toISOString() })));
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(manifest));
  const manifestHash = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");

  const timelineRows = timeline
    .map(
      (t) => `<tr>
  <td class="nowrap">${esc(formatDay(t.occurredOn))}${t.occurredAt ? `<br><span class="muted">${esc(t.occurredAt)}</span>` : ""}</td>
  <td><b>${esc(t.title)}</b>${t.details ? `<div class="pre">${esc(t.details)}</div>` : ""}${
    t.documentId ? `<div class="muted">Document: ${esc(docName.get(t.documentId) ?? "removed")} (${esc(t.documentId.slice(0, 8))})</div>` : ""
  }${t.correctsId ? `<div class="muted">Corrects entry ${esc(t.correctsId.slice(0, 8))}</div>` : ""}</td>
  <td><span class="tag tag-${t.source}">${esc(sourceLabel[t.source])}</span></td>
  <td class="nowrap">${esc(actorLabelForStaff[t.enteredBy])}<br><span class="muted">${esc(formatStamp(t.createdAt))}</span></td>
  <td class="mono">${esc(t.id.slice(0, 8))}</td>
</tr>`,
    )
    .join("");

  const docRows = documents
    .map((d) => {
      const scan = d.scan;
      const fields = scan?.fields.filter((f) => f.review !== "removed") ?? [];
      return `<tr>
  <td class="mono">${esc(d.id.slice(0, 8))}</td>
  <td><b>${esc(d.filename)}</b>${d.note ? `<div class="muted">${esc(d.note)}</div>` : ""}${
    scan
      ? `<div class="scan">${esc(documentTypes[scan.documentType as keyof typeof documentTypes] ?? scan.documentType)}: ${esc(scan.summary)}<ul>${fields
          .map((f) => `<li>${esc(f.label)}: ${esc(f.value)} <span class="muted">(${f.review === "unreviewed" ? `AI read, ${f.confidence} confidence, not reviewed` : f.review === "confirmed" ? "confirmed by client" : "corrected by client"})</span></li>`)
          .join("")}</ul></div>`
      : ""
  }</td>
  <td class="nowrap">${esc(d.contentType)}<br>${esc(formatBytes(d.size))}</td>
  <td class="nowrap">${esc(formatStamp(d.createdAt))}<br><span class="muted">by ${esc(actorLabelForStaff[d.uploadedBy])}</span></td>
  <td class="mono hash">${esc(d.sha256)}</td>
</tr>`;
    })
    .join("");

  const ledgerRows = ledger.rows
    .map(
      (e) => `<tr>
  <td class="nowrap">${esc(formatDay(e.spentOn))}</td>
  <td><b>${esc(e.description)}</b> <span class="muted">· ${esc(categoryLabel[e.category])} · paid by ${e.paidBy === "client" ? "client" : "other party"} · other party's share ${e.otherSharePct}%</span>${
    e.adjustments.length
      ? `<ul>${e.adjustments.map((a) => `<li>Adjustment ${a.amount > 0 ? "+" : "−"}${esc(formatMoney(Math.abs(a.amount)))}: ${esc(a.description)} <span class="muted">(${esc(formatStamp(a.createdAt))})</span></li>`).join("")}</ul>`
      : ""
  }<ul>${e.history.map((h) => `<li>${esc(ledgerStatusLabel[h.status])} by ${esc(actorLabelForStaff[h.actor])}, ${esc(formatStamp(h.createdAt))}${h.note ? `: ${esc(h.note)}` : ""}</li>`).join("")}</ul></td>
  <td class="nowrap num">${esc(formatMoney(e.current))}</td>
  <td class="nowrap"><b>${esc(ledgerStatusLabel[e.status])}</b></td>
</tr>`,
    )
    .join("");

  const scheduleRows = schedule
    .map(
      (c) => `<tr>
  <td class="nowrap">${esc(formatDay(c.startsOn))}${c.endsOn ? ` – ${esc(formatDay(c.endsOn))}` : ""}${c.time ? `<br><span class="muted">${esc(c.time)}</span>` : ""}</td>
  <td><b>${esc(c.title)}</b> <span class="muted">· ${esc(kindLabel[c.kind])}${c.location ? ` · ${esc(c.location)}` : ""}</span>${c.details ? `<div class="pre">${esc(c.details)}</div>` : ""}<ul>${c.history
    .map((h) => `<li>${esc(scheduleStatusLabel[h.status])} by ${esc(actorLabelForStaff[h.actor])}, ${esc(formatStamp(h.createdAt))}${h.note ? `: ${esc(h.note)}` : ""}</li>`)
    .join("")}</ul></td>
  <td class="nowrap"><b>${esc(scheduleStatusLabel[c.status])}</b></td>
</tr>`,
    )
    .join("");

  const empty = (cols: number, text: string) => `<tr><td colspan="${cols}" class="muted">${text}</td></tr>`;

  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Records export · ${esc(account?.name)} · ${esc(generated.toISOString().slice(0, 10))}</title>
<style>
  :root { --ink:#1d1022; --muted:#5b4960; --line:#eadbd0; --pink:#ff5c93; --sand:#ffe9da; }
  * { box-sizing: border-box; }
  body { font: 14px/1.5 system-ui, -apple-system, "Segoe UI", sans-serif; color: var(--ink); margin: 0; padding: 32px; max-width: 1100px; }
  h1 { font-size: 26px; margin: 0 0 4px; } h2 { font-size: 18px; margin: 32px 0 8px; border-bottom: 3px solid var(--ink); padding-bottom: 4px; }
  .muted { color: var(--muted); font-size: 12px; } .pre { white-space: pre-wrap; margin-top: 4px; }
  .notice { background: var(--sand); border: 2px solid var(--ink); border-radius: 12px; padding: 12px 16px; margin: 16px 0; }
  .notice p { margin: 4px 0; }
  table { width: 100%; border-collapse: collapse; } th, td { text-align: left; vertical-align: top; padding: 8px; border-bottom: 1px solid var(--line); }
  th { font-size: 12px; background: #fff7ee; } .nowrap { white-space: nowrap; } .num { text-align: right; }
  .mono { font-family: ui-monospace, Consolas, monospace; font-size: 12px; } .hash { word-break: break-all; max-width: 220px; }
  .tag { display: inline-block; border-radius: 99px; padding: 1px 8px; font-size: 11px; font-weight: 700; white-space: nowrap; border: 1px solid var(--ink); }
  .tag-client_statement { background: #fff1c4; } .tag-document { background: #ccf3ed; } .tag-platform_event { background: #eadcf3; } .tag-third_party_confirmation { background: #ffd6e5; }
  ul { margin: 4px 0 0; padding-left: 18px; } .scan { margin-top: 4px; font-size: 13px; }
  dl { display: grid; grid-template-columns: max-content 1fr; gap: 2px 16px; margin: 8px 0; } dt { font-weight: 700; }
  @media print { body { padding: 0; } .notice { break-inside: avoid; } tr { break-inside: avoid; } }
</style></head><body>
<h1>Records export</h1>
<dl>
  <dt>Account</dt><dd>${esc(account?.name)} (${esc(account?.email)})</dd>
  <dt>Generated</dt><dd>${esc(formatStamp(generated))} by ${esc(actorLabelForStaff[actor])}</dd>
  <dt>Contents</dt><dd>${timeline.length} timeline entries · ${documents.length} documents · ${ledger.rows.length} expenses · ${schedule.length} schedule changes</dd>
  <dt>Manifest fingerprint</dt><dd class="mono">SHA-256 ${manifestHash}</dd>
</dl>
<div class="notice">
  <p><b>What this is.</b> A copy of records kept in a Deal With Your Ex account. Each timeline entry says where it came from: the client's own statement, an uploaded document, an automatic platform event, or a confirmation a coordinator received from a third party. "Recorded" times are set by our system and can't be changed; entries are never edited or back-dated, and corrections appear as new entries.</p>
  <p><b>What it isn't.</b> This is not a legal document, sworn statement or proof of anything, and we can't promise any court or agency will accept it. Document details read by AI are labelled as such and may contain errors. A "confirmed" field means the client checked it, not that the issuer verified it.</p>
  <p><b>Legal requests.</b> If you've received a subpoena or any legal request for records, talk to a lawyer before responding.</p>
</div>

<h2>Timeline</h2>
<table><thead><tr><th>Happened</th><th>Entry</th><th>Source</th><th>Recorded</th><th>Ref</th></tr></thead><tbody>${timelineRows || empty(5, "No entries.")}</tbody></table>

<h2>Document manifest</h2>
<p class="muted">The SHA-256 fingerprint identifies each file exactly: if a copy of the file produces the same fingerprint, it's the same file that was uploaded.</p>
<table><thead><tr><th>Ref</th><th>Document</th><th>Type</th><th>Uploaded</th><th>SHA-256</th></tr></thead><tbody>${docRows || empty(5, "No documents.")}</tbody></table>

<h2>Shared expenses</h2>
<p class="muted">Administrative records only. Statuses are what each person recorded; "disputed" means not agreed, and nothing here decides what anyone owes.</p>
<table><thead><tr><th>Date</th><th>Expense and history</th><th class="num">Amount</th><th>Status</th></tr></thead><tbody>${ledgerRows || empty(4, "No expenses.")}</tbody></table>

<h2>Schedule changes</h2>
<p class="muted">Changes agreed here don't change any court order.</p>
<table><thead><tr><th>When</th><th>Change and history</th><th>Status</th></tr></thead><tbody>${scheduleRows || empty(3, "No schedule changes.")}</tbody></table>
</body></html>`;

  await logExport(userId, actor, documents.length, timeline.length);
  const filename = `records-export-${generated.toISOString().slice(0, 10)}.html`;
  return { html, filename };
}
