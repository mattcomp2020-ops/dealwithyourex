// Captures phone screenshots from the live site into ./assets.
// Usage: npm run assets
import puppeteer from "puppeteer-core";
import { mkdirSync } from "node:fs";

const SITE = process.env.SITE ?? "https://dealwithyourex.com";
const CHROME = process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
mkdirSync("assets", { recursive: true });

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
try {
  const page = await browser.newPage();

  // Phone-sized screenshots of real pages (for the walkthrough video).
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  for (const [name, path] of [
    ["phone-home", "/"],
    ["phone-services", "/services"],
    ["phone-how", "/how-it-works"],
    ["phone-signup", "/signup"],
  ]) {
    await page.goto(SITE + path, { waitUntil: "networkidle0" });
    await page.addStyleTag({ content: "nextjs-portal{display:none!important}" });
    await page.screenshot({ path: `assets/${name}.png` });
    // A taller capture too, so the video can "scroll" through the page.
    await page.screenshot({ path: `assets/${name}-full.png`, fullPage: true });
  }
  console.log("assets captured");
} finally {
  await browser.close();
}
