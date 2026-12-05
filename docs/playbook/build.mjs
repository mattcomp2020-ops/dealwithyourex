// Builds the branded Operations Playbook PDF from playbook.html.
// The cover is rendered full-bleed without a footer; the body gets margins and a running footer; the two are merged.
// Usage: npm install && npm run build   (needs Google Chrome; set CHROME to use another Chromium browser)
import puppeteer from "puppeteer-core";
import { PDFDocument } from "pdf-lib";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const CHROME = process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const OUT = "Deal-With-Your-Ex-Operations-Playbook-v0.3.pdf";
const url = pathToFileURL(resolve("playbook.html")).href;

const footer = `
<div style="width:100%; padding:0 0.75in; font-family:'Segoe UI',Arial,sans-serif; font-size:7.5pt; color:#5b4960; display:flex; justify-content:space-between; -webkit-print-color-adjust:exact;">
  <span><b style="color:#1d1022">Deal With Your Ex</b> &nbsp;·&nbsp; Operations Playbook v0.3 &nbsp;·&nbsp; Internal, confidential</span>
  <span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span>
</div>`;

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
try {
  const page = await browser.newPage();
  await page.goto(url, { waitUntil: "networkidle0" });
  await page.evaluate(() => document.fonts.ready);

  await page.evaluate(() => (document.documentElement.dataset.mode = "cover"));
  const cover = await page.pdf({ format: "Letter", printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 }, pageRanges: "1" });

  await page.evaluate(() => (document.documentElement.dataset.mode = "body"));
  const body = await page.pdf({
    format: "Letter",
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate: "<span></span>",
    footerTemplate: footer,
    margin: { top: "0.7in", right: "0.75in", bottom: "0.75in", left: "0.75in" },
  });

  const out = await PDFDocument.create();
  for (const bytes of [cover, body]) {
    const src = await PDFDocument.load(bytes);
    for (const p of await out.copyPages(src, src.getPageIndices())) out.addPage(p);
  }
  out.setTitle("Deal With Your Ex: Operations Playbook v0.3");
  out.setAuthor("Deal With Your Ex");
  out.setSubject("Internal operations playbook: how we run every case");
  writeFileSync(OUT, await out.save());
  console.log(`wrote ${OUT} (${out.getPageCount()} pages)`);
} finally {
  await browser.close();
}
