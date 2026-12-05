// Voice lines for the scenes, generated with ElevenLabs and cached on disk.
//
// Each scene lists its lines in <script type="application/json" id="voice">, in speaking order:
//   [{ "id": "uup", "who": "tyler", "text": "[whispers] u up?", "gap": 0.4 }, ...]
// Lines play back to back: each starts `gap` seconds (default 0.3) after the previous one ends, or at a fixed `t`.
// Scenes pin visuals to lines with cues like data-in="@uup" (line start) or "@uup.end+0.2" (after it ends).
// `who` picks a voice from voices.json. Text may include ElevenLabs v3 audio tags like [sighs] or [whispers].
//
// Usage:  npm run voices                 (all scenes)
//         npm run voices -- ep1 x1       (scenes by file-name prefix)
//         npm run voices -- --list       (show the voices your account can use)
// Needs ELEVENLABS_API_KEY in marketing/tiktok/.env (git-ignored) or the environment.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export const CACHE = "voices/cache";

export function apiKey() {
  if (process.env.ELEVENLABS_API_KEY) return process.env.ELEVENLABS_API_KEY.trim();
  if (existsSync(".env")) {
    const m = readFileSync(".env", "utf8").match(/^\s*ELEVENLABS_API_KEY\s*=\s*(.+?)\s*$/m);
    if (m) return m[1].replace(/^["']|["']$/g, "");
  }
  return null;
}

export function loadCast() {
  return JSON.parse(readFileSync("voices.json", "utf8"));
}

/** The voice lines declared in a scene file. */
export function linesIn(file) {
  const html = readFileSync(`scenes/${file}`, "utf8");
  const m = html.match(/<script type="application\/json" id="voice">([\s\S]*?)<\/script>/);
  return m ? JSON.parse(m[1]) : [];
}

function settingsFor(cast, who) {
  const v = cast.voices[who];
  if (!v) throw new Error(`No voice configured for "${who}" in voices.json`);
  return { voice_id: v.id, model_id: v.model ?? cast.model, voice_settings: { ...cast.settings, ...(v.settings ?? {}) } };
}

/** Raw ElevenLabs clip for a line (what we pay for). */
export function rawPath(cast, line) {
  const s = settingsFor(cast, line.who);
  const hash = createHash("sha1").update(JSON.stringify({ ...s, text: line.text })).digest("hex").slice(0, 16);
  return `${CACHE}/${line.who}-${hash}.mp3`;
}

/** Edited clip used in videos: silence trimmed off both ends and sped up by voices.json "tempo" (pitch kept). Made locally, free. */
export function clipPath(cast, line) {
  const raw = rawPath(cast, line);
  const tempo = cast.tempo ?? 1;
  const out = raw.replace(CACHE, "voices/edit").replace(/.mp3$/, `-t${tempo}.wav`);
  if (existsSync(raw) && !existsSync(out)) {
    mkdirSync("voices/edit", { recursive: true });
    const trim = "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04";
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", raw, "-af", `${trim},areverse,${trim},areverse,atempo=${tempo}`, "-ar", "44100", out]);
  }
  return out;
}

/** Start/end time of every line from the real clip lengths. Returns lines with s, e (and cues keyed by id). */
export function schedule(cast, lines) {
  let prevEnd = 0;
  const out = lines.map((l, i) => {
    const dur = durationOf(clipPath(cast, l));
    const s = l.t != null ? l.t : i === 0 ? 0.25 : prevEnd + (l.gap ?? 0.3);
    prevEnd = s + dur;
    return { ...l, s, e: s + dur, dur };
  });
  const cues = {};
  out.forEach((l, i) => (cues[l.id ?? `L${i + 1}`] = { s: l.s, e: l.e }));
  cues.last = { s: out.at(-1)?.s ?? 0, e: out.at(-1)?.e ?? 0 };
  return { lines: out, cues };
}

export function durationOf(path) {
  return parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path]).toString());
}

async function synth(key, cast, line, out) {
  const s = settingsFor(cast, line.who);
  const body = { text: line.text, model_id: s.model_id, voice_settings: s.voice_settings };
  // v2 models don't understand [audio tags]; strip them there.
  if (!s.model_id.includes("v3")) body.text = body.text.replace(/\[[^\]]+\]\s*/g, "");
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${s.voice_id}?output_format=mp3_44100_128`, {
    method: "POST",
    headers: { "xi-api-key": key, "content-type": "application/json", accept: "audio/mpeg" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`ElevenLabs ${res.status} for "${line.text}": ${(await res.text()).slice(0, 300)}`);
  writeFileSync(out, Buffer.from(await res.arrayBuffer()));
}

async function main() {
  const key = apiKey();
  if (!key) {
    console.error("No ELEVENLABS_API_KEY found (marketing/tiktok/.env or environment).");
    process.exit(1);
  }
  const args = process.argv.slice(2);
  if (args.includes("--list")) {
    const res = await fetch("https://api.elevenlabs.io/v2/voices?page_size=100", { headers: { "xi-api-key": key } });
    if (!res.ok) throw new Error(`ElevenLabs ${res.status}: ${(await res.text()).slice(0, 300)}`);
    for (const v of (await res.json()).voices) {
      const l = v.labels ?? {};
      console.log([v.voice_id, v.name, l.gender, l.age, l.accent, l.description ?? l.descriptive, l.use_case ?? l.use_case].filter(Boolean).join(" | "));
    }
    return;
  }
  const filters = args.filter((a) => !a.startsWith("--"));
  const cast = loadCast();
  mkdirSync(CACHE, { recursive: true });
  const files = readdirSync("scenes")
    .filter((f) => f.endsWith(".html") && !f.startsWith("_") && (filters.length === 0 || filters.some((p) => f.startsWith(p))))
    .sort();
  let made = 0, chars = 0;
  for (const file of files) {
    const lines = linesIn(file);
    if (!lines.length) continue;
    for (const line of lines) {
      const out = rawPath(cast, line);
      if (existsSync(out)) continue;
      await synth(key, cast, line, out);
      made++;
      chars += line.text.length;
    }
    // Timing report.
    const { lines: timed } = schedule(cast, lines);
    console.log(`
${file}  (${timed.at(-1).e.toFixed(1)}s of speech)`);
    timed.forEach((l, i) => {
      const next = timed[i + 1];
      const clash = next && l.e > next.s + 0.05 ? `  <-- overlaps next line by ${(l.e - next.s).toFixed(2)}s` : "";
      console.log(`  ${l.s.toFixed(2).padStart(5)}–${l.e.toFixed(2).padEnd(5)} ${(l.id ?? "").padEnd(9)} ${l.who.padEnd(11)} ${l.text}${clash}`);
    });
  }
  console.log(`\nGenerated ${made} new clips (${chars} characters). Cached clips are reused.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
