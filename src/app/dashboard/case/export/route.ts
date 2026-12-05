import { getSession } from "@/lib/auth";
import { buildExport } from "@/lib/case-export";
import { privateHeaders } from "@/lib/staff-files";

export async function GET() {
  const session = await getSession();
  if (!session) return new Response(null, { status: 303, headers: { Location: "/login?next=/dashboard/case/timeline" } });
  const { html, filename } = await buildExport(session.user.id, "client");
  return new Response(html, {
    headers: { ...privateHeaders, "Content-Type": "text/html; charset=utf-8", "Content-Disposition": `attachment; filename="${filename}"` },
  });
}
