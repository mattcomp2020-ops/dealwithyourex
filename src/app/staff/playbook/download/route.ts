import { getPlaybookFile, PLAYBOOK_PDF, privateHeaders, staffOr404 } from "@/lib/staff-files";

export async function GET() {
  const denied = await staffOr404();
  if (denied) return denied;

  const file = await getPlaybookFile(PLAYBOOK_PDF);
  if (!file.value) return new Response("The playbook PDF hasn't been published yet.", { status: 404, headers: privateHeaders });

  const version = file.metadata?.version ?? "latest";
  return new Response(file.value, {
    headers: {
      ...privateHeaders,
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="Deal-With-Your-Ex-Operations-Playbook-${version}.pdf"`,
    },
  });
}
