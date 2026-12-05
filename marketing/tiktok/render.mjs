// Renders scenes/*.html to out/*.mp4 (1080x1920, 30fps, H.264 + AAC).
// Scenes with voice lines (see voice.mjs) get those clips mixed in and mouths synced to them; others get a silent track.
// Usage: npm run render                 (all scenes)
//        npm run render -- 01-coordinator   (one scene, by file name prefix)
//        npm run render -- --stills         (one PNG per second into out/stills, for quick review)
import puppeteer from "puppeteer-core";
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readdirSync } from "node:fs";
import { clipPath, linesIn, loadCast, rawPath, schedule } from "./voice.mjs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const CHROME = process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const FPS = 30;
const args = process.argv.slice(2);
const stills = args.includes("--stills");
const filters = args.filter((a) => !a.startsWith("--"));

const scenes = readdirSync("scenes")
  // Files starting with "_" (like the character model sheet) render only when asked for by name.
  .filter((f) => f.endsWith(".html") && (filters.length === 0 ? !f.startsWith("_") : filters.some((p) => f.startsWith(p))))
  .sort();
if (scenes.length === 0) throw new Error("No matching scenes in ./scenes");
mkdirSync(stills ? "out/stills" : "out", { recursive: true });

/** ffmpeg input + filter args for the soundtrack (voice clips placed at their times, or silence). */
function audioArgs(clips, duration) {
  if (clips.length === 0) {
    return ["-f", "lavfi", "-i", "anullsrc=channel_layout=stereo:sample_rate=44100", "-map", "0:v", "-map", "1:a", "-shortest"];
  }
  const inputs = clips.flatMap((c) => ["-i", c.path]);
  const parts = clips.map((c, i) => {
    const ms = Math.round(c.s * 1000);
    return `[${i + 1}:a]aresample=44100,aformat=channel_layouts=stereo,adelay=${ms}|${ms},volume=${c.vol ?? 1}[a${i}]`;
  });
  const mix = `${clips.map((_, i) => `[a${i}]`).join("")}amix=inputs=${clips.length}:normalize=0:dropout_transition=0,apad,atrim=0:${duration},loudnorm=I=-15:TP=-1.5:LRA=11,aresample=44100[aout]`;
  return [...inputs, "-filter_complex", [...parts, mix].join(";"), "-map", "0:v", "-map", "[aout]", "-t", String(duration)];
}

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--force-color-profile=srgb"] });
try {
  for (const file of scenes) {
    const name = file.replace(/\.html$/, "");
    const page = await browser.newPage();
    await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
    await page.goto(pathToFileURL(resolve("scenes", file)).href, { waitUntil: "networkidle0" });
    await page.evaluate(() => window.ready);

    // Voice lines: check clips exist, schedule them from their real lengths, and hand the cues to the page.
    const declared = linesIn(file);
    const cast = declared.length ? loadCast() : null;
    const missing = declared.filter((l) => !existsSync(rawPath(cast, l)));
    if (missing.length) throw new Error(`${name}: ${missing.length} voice clips not generated yet. Run: npm run voices -- ${name}`);
    const { lines: clips, cues } = declared.length ? schedule(cast, declared) : { lines: [], cues: {} };
    for (const c of clips) c.path = clipPath(cast, c);
    await page.evaluate(
      (cues, spans) => {
        window.CUES = cues;
        window.VOICE_SPANS = spans;
        window.reindex();
      },
      cues,
      clips.map((c) => ({ who: c.who, start: c.s, end: c.e })),
    );
    const duration = await page.evaluate(() => window.DURATION);
    if (!Number.isFinite(duration) || duration <= 0 || duration > 300) {
      throw new Error(`${name}: bad duration ${duration} (check <body data-duration> and the voice cues)`);
    }

    if (stills) {
      for (let s = 0; s <= Math.floor(duration); s += 1) {
        const t = Math.min(s + 0.6, duration - 0.05);
        await page.evaluate((t) => window.seek(t), t);
        await page.screenshot({ path: `out/stills/${name}-${String(s).padStart(2, "0")}s.png` });
      }
      console.log(`${name}: stills written`);
      await page.close();
      continue;
    }

    const total = Math.round(duration * FPS);
    const out = `out/${name}.mp4`;
    const ff = spawn(
      "ffmpeg",
      [
        "-y", "-loglevel", "error",
        "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-",
        ...audioArgs(clips, duration),
        "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-pix_fmt", "yuv420p", "-r", String(FPS),
        "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart",
        out,
      ],
      { stdio: ["pipe", "inherit", "inherit"] },
    );
    const done = new Promise((res, rej) => ff.on("close", (code) => (code === 0 ? res() : rej(new Error(`ffmpeg exited ${code}`)))));

    const started = Date.now();
    for (let i = 0; i < total; i++) {
      await page.evaluate((t) => window.seek(t), i / FPS);
      const frame = await page.screenshot({ type: "jpeg", quality: 95 });
      if (!ff.stdin.write(frame)) await new Promise((r) => ff.stdin.once("drain", r));
      if (i % 150 === 0) console.log(`${name}: frame ${i}/${total}`);
    }
    ff.stdin.end();
    await done;
    console.log(`${name}: wrote ${out} (${duration}s, ${((Date.now() - started) / 1000).toFixed(0)}s to render)`);
    await page.close();
  }
} finally {
  await browser.close();
}
