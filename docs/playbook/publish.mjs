// Builds the PDF, then uploads the PDF and the HTML to the private PLAYBOOK store (Cloudflare KV)
// that the website's staff area (/staff/playbook) reads from. Usage: npm run publish   (add -- --local for local dev)
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";

const local = process.argv.includes("--local");
const meta = JSON.stringify({ version: "v0.3", updated: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) });
const root = resolve("../..");

execFileSync(process.execPath, ["build.mjs"], { stdio: "inherit" });
for (const [key, file] of [
  ["playbook.pdf", resolve("Deal-With-Your-Ex-Operations-Playbook-v0.3.pdf")],
  ["playbook.html", resolve("playbook.html")],
]) {
  // Run wrangler's own script directly (no shell), so paths and JSON need no quoting.
  const wrangler = resolve(root, "node_modules/wrangler/bin/wrangler.js");
  execFileSync(process.execPath, [wrangler, "kv", "key", "put", "--binding", "PLAYBOOK", key, "--path", file, "--metadata", meta, local ? "--local" : "--remote"], {
    cwd: root,
    stdio: "inherit",
  });
}
console.log(`published playbook (${local ? "local" : "live"})`);
