# THE UNKNOWN ERA: "Could AI Start World War 3?"

A 10-minute 2D animated documentary, 1920×1080 at 30 fps, built entirely in code with
[Remotion](https://www.remotion.dev): React + SVG characters, rooms, vehicles, maps and effects,
Kokoro TTS narration and a synthesised score. No stock footage and no downloaded images.

| Deliverable | Where |
|---|---|
| Final video (10:00.0, H.264 + AAC 48 kHz, −14 LUFS, ≤ −1 dBTP) | `dist/the-unknown-era-ai-world-war-3.mp4` |
| Thumbnail 1280×720, "AI STARTS WW3?" | `dist/thumbnail-ai-starts-ww3.png` |
| Final narration script with timecodes and captions | `docs/ww3doc/NARRATION_SCRIPT.md` |
| Voice manifest: chapter, sentence and word timings | `src/ww3doc/data/voice-manifest.json` |
| Asset manifest: 173 shots, components, audio | `docs/ww3doc/ASSET_MANIFEST.md` |
| Sources and editorial notes | `docs/ww3doc/SOURCES.md` |
| YouTube title, description, chapters, tags | `docs/ww3doc/YOUTUBE_METADATA.md` |
| 3 vertical Shorts cut from the film, with titles | `dist/shorts/`, `docs/ww3doc/SHORTS.md` |

`dist/` and `out/` are git-ignored, so the rendered files are not committed. Rebuild them with the
steps below.

## Requirements

- Node 18+ and `npm install`
- Python 3.10+ for narration and sound (`npm run tts:setup`, then `npm run tts:models` for the Kokoro
  model files)
- `ffmpeg` on the PATH
- Chrome or Chromium for Remotion. Set `REMOTION_BROWSER=/path/to/chrome-headless-shell`
  if Remotion should not download its own; `render-full.sh` defaults to
  `/opt/pw-browsers/chromium_headless_shell`.

## Pipeline

Each step reads the previous step's output. Run them in this order after changing anything upstream.

| # | Command | Reads | Writes |
|---|---|---|---|
| 1 | `npm run ww3:voice` | `src/ww3doc/data/script.json` | `public/ww3doc/audio/{intro,chapter-01..06,final}.wav`, `voice-manifest.json` |
| 2 | `npm run ww3:cues` | scene files + voice manifest | `src/ww3doc/data/cues.json` (shot times, transitions, ambience, SFX) |
| 3 | `npm run ww3:sound` | cues + manifest + narration | `public/ww3doc/audio/score.wav` (score, ambience, SFX, ducked under the voice) |
| 4 | `npm run ww3:render` | everything | `dist/the-unknown-era-ai-world-war-3.mp4` |
| 5 | `npm run ww3:thumbnail` | `src/ww3doc/Thumbnail.tsx` | `dist/thumbnail-ai-starts-ww3.png` |
| 6 | `npm run ww3:docs` | script, manifest, cues, scenes | `NARRATION_SCRIPT.md`, `ASSET_MANIFEST.md` |

Step 1 uses Kokoro voice `am_michael` at speed 0.97. Changing the script changes every timing, so run
steps 2, 3, 4 and 6 again afterwards.

Step 4 renders four 2:30 chunks (frames 0–4499, 4500–8999, 9000–13499, 13500–17999). A chunk that
already exists in `out/chunks/` is skipped, so an interrupted render resumes where it stopped; delete
`out/chunks/` to start clean. The script then mixes the narration with the score in ffmpeg
(`scripts/mix-audio.mjs`), joins the chunks, and masters to −14 LUFS (`scripts/master-audio.mjs`).
On a 4-core cloud machine the whole render took about 36 minutes. Set `CRF=18` for a larger,
sharper file.

## Previewing and checking

```bash
npm run dev     # Remotion Studio: WW3Doc-Full, WW3Doc-Preview60 (first 60 s), WW3Doc-Thumbnail

# render chosen frames to PNG for a quick visual check (scale 0.5)
REMOTION_BROWSER=/path/to/chrome node scripts/render-stills.mjs WW3Doc-Full out/stills 600,2400,9000 0.5

npx tsc --noEmit   # type-check
```

## How the code is organised

```
src/ww3doc/
  Documentary.tsx      timeline: every chapter's shots, captions, narration and score
  Thumbnail.tsx        1280×720 thumbnail still
  lib/time.ts          fAt(sentenceId, word) / fEnd(sentenceId): frame of any spoken word
  data/                script.json, voice-manifest.json, cues.json
  scenes/              Intro, ArmsRace (ch1), Machines (ch2), WrongSignal (ch3), Nuclear (ch4),
                       PowerRace (ch5), Humans (ch6), Final (ch7 + logo)
  components/          reusable environments, vehicles, AI interfaces, globe, world map, camera, FX
src/stickdoc/          character rig (poses, reachTo, faces, outfits, held props)
```

A shot is `{at, tr, amb?, hits?, render: (t, d) => …}`. `at` is a frame, usually taken from
`fAt('id', 'word')`, so the cut lands on that spoken word. `tr` is the entry transition (cut, fade,
whip, whipL, flash, glitch, dip, zoom or wipe). `amb` names the ambience bed and `hits` lists sound
effects as `[frameOffset, name]`. A shot runs until the next shot's `at`.

To change a shot, edit its scene file, then run `npm run ww3:cues` and `npm run ww3:sound` if timing,
transitions or sounds changed, and render again.

## Editorial rules this project follows

See `SOURCES.md`. In short: the crisis in chapter 3 is hypothetical and set between two invented
countries. Synthetic media is labelled SIMULATED. Missiles are non-operational silhouettes. The
decision clock is symbolic. No flag is shown as proof of anything. No quotes are invented. Every
factual line traces to SIPRI, the UN or the ICRC.
