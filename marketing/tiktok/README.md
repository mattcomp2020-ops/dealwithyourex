# TikTok videos

Animated vertical videos for Deal With Your Ex, built from HTML/CSS scenes in the site's own brand (fonts, colors, the "EX'S STUFF" box) and rendered frame by frame with Chrome + ffmpeg.

- `scenes/*.html`: one file per video (`01`–`05` brand videos, `ep1`–`ep4` the "Every Other Weekend" series, `x1`–`x5` the voiced "Exes, Handled" series with Sam and Tyler). Text and timing are plain HTML attributes (see the top of `scenes/engine.js`).
- `scenes/style.css`, `scenes/engine.js`: shared look and animation engine, plus the shared end card.
- `scenes/cast.js`, `scenes/series.css`: the recurring characters (Jess, Marcus, Milo) with blinking, talking and expressions, plus the series layout. `scenes/_model-sheet.html` shows every character and expression (`npm run render -- --stills _model`).
- `assets/`: the box illustration and phone screenshots of the live site.
- `out/`: rendered MP4s (not committed).
- `CAPTIONS.md`: caption, hashtags and sound mood for each video.

## Voices

Scenes can declare spoken lines in a `<script type="application/json" id="voice">` block, in speaking order: `id` names the line, `who` is the speaker, `text` the line (ElevenLabs v3 tags like `[sighs]` work), and `gap` the pause before it (default 0.3s). Lines play back to back using their real lengths, so the timing follows the audio. Visuals are pinned to lines with cues: `data-in="@uup"` (when line `uup` starts), `data-out="@uup.end+0.3"` (0.3s after it ends). Character faces and `endCard()` take cues too, and `data-duration="@last.end+1.4"` ends the video after the last line.

`voices.json` maps each speaker to an ElevenLabs voice, and sets `tempo`, a gentle speed-up applied locally with pitch kept. Clips also get their leading and trailing silence trimmed locally.

- `npm run voices -- x1` generates any new lines and prints a timing report that flags lines running into each other. It needs `ELEVENLABS_API_KEY` in `marketing/tiktok/.env` (git-ignored). Clips are cached in `voices/cache`, so only changed lines cost credits.
- `npm run voices -- --list` lists the voices your account can use.
- `npm run render` mixes the clips in at a consistent loudness and syncs each character's mouth to their real audio. Music is left to TikTok.

## Edit and re-render

Requires Node.js, ffmpeg on the PATH, and Google Chrome (set `CHROME` to another Chromium browser's path if needed).

```bash
cd marketing/tiktok
npm install
npm run render                      # all videos -> out/*.mp4 (~35s each)
npm run render -- 02                # just one, by file-name prefix ("ep" = all episodes)
npm run render -- --stills 02       # one PNG per second in out/stills, for a quick check
npm run assets                      # re-capture phone screenshots from the live site
```

To preview a scene in real time, open it in Chrome with `?play` on the end, e.g. `scenes/01-coordinator-handles.html?play`.

Layout keeps text inside TikTok's safe area: nothing important in the bottom ~470px (caption) or the right ~150px (buttons).
