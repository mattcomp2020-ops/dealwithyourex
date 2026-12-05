import type { Metadata } from "next";
import type { CaseDocument, ScanField } from "@/db/schema";
import { requireSession } from "@/lib/auth";
import { ALLOWED_TYPES, formatBytes, MAX_SCAN_IMAGE_BYTES } from "@/lib/case-files";
import { formatStamp, listDocuments } from "@/lib/case-records";
import { documentTypes, scanConfigured } from "@/lib/doc-scan";
import { removeDocumentAction, reviewFieldAction, scanDocumentAction } from "../actions";
import { FlashFromParams, Notice, Pill, SectionTitle, smallBtn } from "../_ui";

export const metadata: Metadata = { title: "Documents" };

const withheldLabel: Record<string, string> = {
  ssn: "a Social Security number",
  payment_card_number: "a payment card number",
  bank_account_number: "a bank account number",
  other_government_id: "a government ID number",
};

export default async function DocumentsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { user } = await requireSession("/dashboard/case/documents");
  const params = await searchParams;
  const docs = await listDocuments(user.id);
  const canScan = scanConfigured();

  return (
    <div className="space-y-8">
      <FlashFromParams
        params={params}
        messages={{ uploaded: "Uploaded. It's stored privately in your case file.", scanned: "Scanned. Check each item below.", removed: "Removed. The file has been deleted." }}
      />

      <section className="card p-6 sm:p-8">
        <SectionTitle>Add a document</SectionTitle>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Receipts, bills, statements, an insurance card, a lease. PDF or photo, up to 10 MB. Please don&apos;t upload
          anything showing a full card number or Social Security number if you can cover it first.
        </p>
        <form action="/dashboard/case/upload" method="post" encType="multipart/form-data" className="mt-5 grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <div>
            <label className="label" htmlFor="file">File</label>
            <input className="input py-2.5" id="file" name="file" type="file" required accept={Object.keys(ALLOWED_TYPES).join(",")} />
          </div>
          <div>
            <label className="label" htmlFor="note">Note <span className="font-normal text-muted">(optional)</span></label>
            <input className="input" id="note" name="note" maxLength={300} placeholder="e.g. Car insurance card, 2026" />
          </div>
          <button type="submit" className="btn-primary">Upload</button>
        </form>
      </section>

      <section>
        <SectionTitle>Your documents</SectionTitle>
        <div className="mt-3 max-w-3xl text-sm text-muted">
          {canScan ? (
            <p>
              <b className="text-ink">Scan with AI</b> reads a document and lists the useful details for you to check. It
              hides policy numbers, VINs and account numbers except the last 4 characters, and never copies Social Security
              or card numbers.
            </p>
          ) : (
            <p>AI scanning is coming soon. Your documents are stored privately in the meantime.</p>
          )}
        </div>

        {docs.length === 0 ? (
          <div className="mt-4 rounded-2xl border-2 border-dashed border-ink/20 px-6 py-10 text-center">
            <p className="font-semibold">No documents yet</p>
            <p className="mt-1 text-sm text-muted">Uploads show up here, along with what the scan found.</p>
          </div>
        ) : (
          <ul className="mt-4 space-y-4">
            {docs.map((d) => (
              <DocumentCard key={d.id} doc={d} canScan={canScan} highlight={params.uploaded === d.id || params.scanned === d.id} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function DocumentCard({ doc, canScan, highlight }: { doc: CaseDocument; canScan: boolean; highlight: boolean }) {
  const scannable = doc.contentType === "application/pdf" || doc.size <= MAX_SCAN_IMAGE_BYTES;
  const href = `/dashboard/case/files/${doc.id}`;
  return (
    <li className={`card p-5 sm:p-6 ${highlight ? "ring-4 ring-sun" : ""}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <a href={href} target="_blank" rel="noopener" className="break-all font-semibold text-ink underline decoration-pink decoration-2 underline-offset-4">
            {doc.filename}
          </a>
          <p className="mt-0.5 text-xs text-muted">
            {ALLOWED_TYPES[doc.contentType] ?? doc.contentType} · {formatBytes(doc.size)} · uploaded {formatStamp(doc.createdAt)}
            {doc.uploadedBy === "coordinator" && " by your coordinator"}
          </p>
          {doc.note && <p className="mt-1 text-sm">{doc.note}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a href={`${href}?download`} className={smallBtn}>Download</a>
          {canScan && !doc.scan && scannable && (
            <form action={scanDocumentAction}>
              <input type="hidden" name="id" value={doc.id} />
              <button type="submit" className="rounded-full border-2 border-ink bg-sun px-3 py-1 text-xs font-bold">Scan with AI</button>
            </form>
          )}
          <details className="relative">
            <summary className={`${smallBtn} cursor-pointer list-none`}>Remove</summary>
            <form action={removeDocumentAction} className="absolute right-0 z-10 mt-2 w-64 rounded-2xl border-2 border-ink bg-white p-4 text-sm shadow-[3px_3px_0_0_var(--color-ink)]">
              <input type="hidden" name="id" value={doc.id} />
              <p>Delete this file? Your timeline keeps a note that it was uploaded and removed.</p>
              <button type="submit" className="mt-3 rounded-full bg-pink px-3 py-1 text-xs font-bold">Yes, delete the file</button>
            </form>
          </details>
        </div>
      </div>
      {canScan && !doc.scan && !scannable && <p className="mt-3 text-xs text-muted">Images over 5 MB can&apos;t be scanned. A smaller photo or a PDF works.</p>}
      {doc.scan && <ScanPanel doc={doc} />}
    </li>
  );
}

const confidencePill: Record<ScanField["confidence"], string> = {
  high: "bg-teal-light text-teal-dark",
  medium: "bg-sun-light text-ink",
  low: "bg-pink-light text-pink-dark",
};

function ScanPanel({ doc }: { doc: CaseDocument }) {
  const scan = doc.scan!;
  const visible = scan.fields.map((f, i) => ({ f, i })).filter(({ f }) => f.review !== "removed");
  const toReview = visible.filter(({ f }) => f.review === "unreviewed").length;
  const typeLabel = documentTypes[scan.documentType as keyof typeof documentTypes] ?? "Document";

  return (
    <div className="mt-5 rounded-2xl bg-cream p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-2">
        <Pill className="bg-plum-light text-plum">{typeLabel}</Pill>
        {toReview > 0 ? <Pill className="bg-pink-light text-pink-dark">{toReview} to check</Pill> : <Pill className="bg-teal-light text-teal-dark">All checked</Pill>}
        <span className="text-xs text-muted">Read by AI {formatStamp(new Date(scan.scannedAt))}</span>
      </div>
      <p className="mt-2 text-sm">{scan.summary}</p>

      <div className="mt-3 space-y-2">
        {scan.documentType === "auto_insurance_card" && (
          <Notice tone="warn">An insurance card on its own doesn&apos;t prove the policy is active. To be sure, ask the insurer to confirm coverage.</Notice>
        )}
        {scan.withheld.length > 0 && (
          <Notice>
            This document shows {scan.withheld.map((w) => withheldLabel[w] ?? "a sensitive number").join(" and ")}. We didn&apos;t copy it.
          </Notice>
        )}
        {scan.instructionsIgnored && (
          <Notice tone="warn">This document contains text that looked like instructions to a computer. The scan ignored it; check the details carefully.</Notice>
        )}
      </div>

      {visible.length === 0 ? (
        <p className="mt-3 text-sm text-muted">No details were found.</p>
      ) : (
        <ul className="mt-4 divide-y-2 divide-ink/5 rounded-xl border-2 border-ink/10 bg-white">
          {visible.map(({ f, i }) => (
            <li key={i} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
              <div className="min-w-0">
                <p className="text-xs font-bold text-muted">{f.label}</p>
                <p className="break-words font-semibold">{f.value}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {f.review === "unreviewed" ? (
                  <>
                    <Pill className={confidencePill[f.confidence]}>{f.confidence === "low" ? "Unsure: please check" : `${f.confidence} confidence`}</Pill>
                    <FieldButton doc={doc} index={i} action="confirm" label="Looks right" />
                    <details>
                      <summary className={`${smallBtn} cursor-pointer list-none`}>Fix</summary>
                      <form action={reviewFieldAction} className="mt-2 flex gap-2">
                        <input type="hidden" name="id" value={doc.id} />
                        <input type="hidden" name="index" value={i} />
                        <input type="hidden" name="action" value="correct" />
                        <input name="value" defaultValue={f.masked ? "" : f.value} required maxLength={300} aria-label={`Correct ${f.label}`} className="w-48 rounded-lg border-2 border-ink px-2 py-1 text-sm" />
                        <button type="submit" className={smallBtn}>Save</button>
                      </form>
                    </details>
                    <FieldButton doc={doc} index={i} action="remove" label="Remove" />
                  </>
                ) : (
                  <Pill className="bg-teal-light text-teal-dark">{f.review === "confirmed" ? "Confirmed by you" : "Corrected by you"}</Pill>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-3 text-xs text-muted">
        &ldquo;Confirmed by you&rdquo; means you checked it against the document. It doesn&apos;t mean the company or insurer has verified it.
      </p>
    </div>
  );
}

function FieldButton({ doc, index, action, label }: { doc: CaseDocument; index: number; action: string; label: string }) {
  return (
    <form action={reviewFieldAction}>
      <input type="hidden" name="id" value={doc.id} />
      <input type="hidden" name="index" value={index} />
      <input type="hidden" name="action" value={action} />
      <button type="submit" className={smallBtn}>{label}</button>
    </form>
  );
}
