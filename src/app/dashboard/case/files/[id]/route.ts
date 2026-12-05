import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { caseDocument } from "@/db/schema";
import { getSession, isAdmin } from "@/lib/auth";
import { getCaseFile } from "@/lib/case-files";
import { privateHeaders } from "@/lib/staff-files";

/** Serves an uploaded document to its owner, or to an owner-view (admin) account. Everyone else gets 404. */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();
  const notFound = new Response("Not found", { status: 404, headers: privateHeaders });
  if (!session) return notFound;

  const [doc] = await getDb().select().from(caseDocument).where(eq(caseDocument.id, id));
  if (!doc || doc.removedAt || (doc.userId !== session.user.id && !isAdmin(session))) return notFound;

  const bytes = await getCaseFile(doc.userId, doc.id);
  if (!bytes) return notFound;

  const download = new URL(request.url).searchParams.has("download");
  const name = encodeURIComponent(doc.filename);
  return new Response(bytes, {
    headers: {
      ...privateHeaders,
      "Content-Type": doc.contentType,
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename*=UTF-8''${name}`,
      // Images can't run scripts (sandboxed); browsers refuse to show sandboxed PDFs, and PDFs are checked on upload.
      ...(doc.contentType === "application/pdf" ? {} : { "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox" }),
      "X-Frame-Options": "DENY",
    },
  });
}
