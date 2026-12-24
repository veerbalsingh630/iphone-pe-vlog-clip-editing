# THE UNKNOWN ERA: "Jensen Huang, Elon Musk & Trump: The Battle for AI Supremacy"

A 7-minute 2D/2.5D animated documentary, 1920×1080 at 30 fps, made in the same style as
"Could AI Start World War 3?". It is built entirely in code with Remotion: React + SVG characters,
sets, vehicles, maps and effects, plus Kokoro TTS narration and a synthesised score. No stock
footage, no downloaded images, no slideshow stills.

| Deliverable | Where |
|---|---|
| Final video (7:00.0, H.264 + AAC 48 kHz, −14 LUFS) | `dist/the-unknown-era-ai-supremacy.mp4` |
| Thumbnail 1280×720, "WHO CONTROLS AI?" | `dist/thumbnail-ai-supremacy.png` |
| Narration script with chapter times and on-screen labels (864 words) | `docs/aidoc/NARRATION_SCRIPT.md` |
| Sources and editorial notes | `docs/aidoc/SOURCES.md` |
| YouTube title, description, chapters, tags | `docs/aidoc/YOUTUBE_METADATA.md` |

`dist/` and `out/` are git-ignored, so rebuild the rendered files with the steps below.

## Structure

| Time | Chapter | Scene file |
|---|---|---|
| 0:00 | Opening hook: three men, three kinds of power | `src/aidoc/scenes/Intro.tsx` |
| 0:38 | Jensen Huang & Nvidia | `src/aidoc/scenes/Nvidia.tsx` |
| 1:52 | Elon Musk's AI ambition | `src/aidoc/scenes/Musk.tsx` |
| 3:05 | Donald Trump & AI politics | `src/aidoc/scenes/Trump.tsx` |
| 4:13 | America vs China | `src/aidoc/scenes/China.tsx` |
| 5:27 | The battle for the future | `src/aidoc/scenes/Future.tsx` |
| 6:30 | The final question + logo | `src/aidoc/scenes/Final.tsx` |

The film has about 106 shots. Each one is timed to the narration words through
`src/aidoc/lib/time.ts` (`fAt(sentence, word)`).

Shared pieces live in these files:

- `src/aidoc/cast.tsx`: the three stylised leads, staff, poses and props.
- `src/aidoc/components/`: chips, data halls, fabs, sets (diner, keynote, White House, court),
  vehicles (EV, rocket, satellites, humanoid robots) and motion-graphics kit (counters,
  documents and stamps, charts).
- The ww3doc engine: camera, maps, globe, effects and the stick-figure rig.

## Pipeline

| # | Command | Writes |
|---|---|---|
| 1 | `npm run aidoc:voice` | `public/aidoc/audio/{intro,ch1..ch5,final}.wav`, `src/aidoc/data/voice-manifest.json` |
| 2 | `npm run aidoc:cues` | `src/aidoc/data/cues.json` (shot times, transitions, ambience and hit tags) |
| 3 | `npm run aidoc:sound` | `public/aidoc/audio/score.wav` (score, ambience and SFX, ducked under the voice) |
| 4 | `npm run aidoc:render` | `dist/the-unknown-era-ai-supremacy.mp4` (3 resumable chunks in `out/aidoc-chunks/`) |
| 5 | `npm run aidoc:thumbnail` | `dist/thumbnail-ai-supremacy.png` |
| 6 | `npm run aidoc:docs` | `docs/aidoc/NARRATION_SCRIPT.md` |

Step 1 uses Kokoro voice `am_michael`. Chapter start times are fixed in `script.json`, and three
chapters are read slightly faster (1.05–1.07) so that each one fits its time window. Changing the
script changes the timings, so run steps 2–4 again afterwards.

## Preview

```bash
npm run dev   # Remotion Studio: AIDoc-Full, AIDoc-Silent, AIDoc-Thumbnail, AIDoc-Cast (character sheet)
REMOTION_BROWSER=/path/to/chrome node scripts/render-stills.mjs AIDoc-Silent out/stills 600,3000,9000 0.5
```

## Editorial choices

See `SOURCES.md`. In short:

- No quotes are invented and no lines are lip-synced to the real people. The prompt asked for
  lip-sync where characters speak, but here only the narrator speaks.
- Allegations are labelled as allegations. Company claims are labelled as company claims.
- The analysis in chapter 5 is attributed to critics and supporters.
