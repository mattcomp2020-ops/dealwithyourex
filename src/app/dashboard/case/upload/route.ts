import { getSession } from "@/lib/auth";
import { ALLOWED_TYPES, cleanFilename, MAX_UPLOAD_BYTES, putCaseFile, sha256Hex, sniffType } from "@/lib/case-files";
import { recordDocument } from "@/lib/case-records";

// A route handler (not a server action) so uploads aren't held to the 1 MB server-action body limit.
const back = (params: Record<string, string>) =>
  new Response(null, { status: 303, headers: { Location: `/dashboard/case/documents?${new URLSearchParams(params)}` } });

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return new Response(null, { status: 303, headers: { Location: "/login?next=/dashboard/case/documents" } });

  // Same-origin check on top of the SameSite log-in cookie.
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== new URL(request.url).host) return new Response("Forbidden", { status: 403 });

  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > MAX_UPLOAD_BYTES + 64 * 1024) return back({ error: "Files can be up to 10 MB." });

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return back({ error: "That upload didn't come through. Please try again." });
  }
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) return back({ error: "Choose a file to upload." });
  if (file.size > MAX_UPLOAD_BYTES) return back({ error: "Files can be up to 10 MB." });

  const bytes = await file.arrayBuffer();
  const type = sniffType(bytes);
  if (!type || !ALLOWED_TYPES[type]) return back({ error: "Upload a PDF or a photo (JPEG, PNG, WebP or GIF)." });

  const id = crypto.randomUUID();
  const note = String(form.get("note") ?? "").trim().slice(0, 300) || null;
  await putCaseFile(session.user.id, id, bytes, type);
  await recordDocument({
    userId: session.user.id,
    id,
    filename: cleanFilename(file.name),
    contentType: type,
    size: file.size,
    sha256: await sha256Hex(bytes),
    note,
    actor: "client",
  });
  return back({ uploaded: id });
}
