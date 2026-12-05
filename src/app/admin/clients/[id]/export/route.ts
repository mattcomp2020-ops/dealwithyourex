import { getSession, isAdmin } from "@/lib/auth";
import { buildExport } from "@/lib/case-export";
import { privateHeaders } from "@/lib/staff-files";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!isAdmin(session)) return new Response("Not found", { status: 404, headers: privateHeaders });
  const { id } = await params;
  const { html, filename } = await buildExport(id, "coordinator");
  return new Response(html, {
    headers: { ...privateHeaders, "Content-Type": "text/html; charset=utf-8", "Content-Disposition": `attachment; filename="${filename}"` },
  });
}
