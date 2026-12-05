import { getPlaybookFile, PLAYBOOK_HTML, playbookIsPublic, privateHeaders, staffOr404 } from "@/lib/staff-files";

// The web version of the playbook: the same HTML the PDF is built from, plus a small staff bar and phone-friendly styles.
const webStyles = `
<style>
  html, body { background: #fff7ee; }
  .doc { max-width: 7.6in; margin: 0 auto; padding: 24px 18px 80px; }
  section.chap { break-before: auto; margin-top: 56px; }
  .staffbar { position: sticky; top: 0; z-index: 10; display: flex; flex-wrap: wrap; gap: 10px 16px; align-items: center; justify-content: space-between;
    padding: 12px 18px; background: #1d1022; color: #fff7ee; font: 600 13px/1.3 "DM Sans", system-ui, sans-serif; }
  .staffbar b { color: #ffd34e; font: 800 15px/1 "Bricolage Grotesque", system-ui, sans-serif; }
  .staffbar a { color: #1d1022; background: #ffd34e; border: 2px solid #fff7ee; border-radius: 999px; padding: 7px 14px; font-weight: 700; text-decoration: none; }
  .staffbar a.back { background: transparent; color: #fff7ee; border-color: transparent; padding-left: 0; }
  @media (max-width: 720px) {
    body { font-size: 15px; }
    .rules, .twocol, .svc-grid, .kpi { grid-template-columns: 1fr !important; }
    .toc { columns: 1; }
    table { display: block; overflow-x: auto; }
    h1 { font-size: 26px; }
    .svc-top { flex-wrap: wrap; }
    .svc-top .price { margin-left: 0; text-align: left; }
  }
</style>`;

const staffBar = (isPublic: boolean) => `
<div class="staffbar">
  <a class="back" href="/staff/playbook">← Staff area</a>
  <span><b>Operations Playbook</b> · ${isPublic ? "Temporarily open to anyone with the link." : "Internal, confidential: don't share outside the team."}</span>
  <a href="/staff/playbook/download">Download PDF</a>
</div>`;

export async function GET() {
  const denied = await staffOr404();
  if (denied) return denied;

  const file = await getPlaybookFile(PLAYBOOK_HTML);
  if (!file.value) return new Response("The playbook hasn't been published yet.", { status: 404, headers: privateHeaders });

  const html = new TextDecoder()
    .decode(file.value)
    .replace("</head>", `${webStyles}\n</head>`)
    .replace(/<body([^>]*)>/, `<body$1>${staffBar(playbookIsPublic())}`);

  return new Response(html, {
    headers: {
      ...privateHeaders,
      "Content-Type": "text/html; charset=utf-8",
      "X-Frame-Options": "DENY",
    },
  });
}
