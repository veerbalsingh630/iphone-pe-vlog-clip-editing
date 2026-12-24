# THE UNKNOWN ERA: "America vs China: The Secret War for AI Supremacy"

*The Battle for Chips, Technology and Global Power.* This is a 13:37 animated documentary at
1920×1080 and 30 fps, in English, for US, UK and Canadian audiences. It uses the same format and
2D character animation as the previous film ("Jensen Huang, Elon Musk & Trump"). Everything is
built in code with Remotion: React and SVG characters, sets, maps and effects, Kokoro TTS
narration, and a synthesised orchestral-electronic score. It uses no stock footage, no downloaded
images and no slideshow stills.

| Deliverable | Where |
|---|---|
| Final video (13:37.2, H.264 + AAC 48 kHz, −14 LUFS) | `dist/the-unknown-era-ai-war-america-china.mp4` |
| Thumbnail 1280×720, "WHO WINS THE AI WAR?" | `dist/thumbnail-ai-war-america-china.png` |
| Part A: narration script with timestamps and on-screen labels (1,772 words) | `docs/aiwar/NARRATION_SCRIPT.md` |
| Part B: chapter breakdown with timestamps and the YouTube chapter list | `docs/aiwar/CHAPTERS.md` |
| Part C: shot list (159 shots, with timecode, transition, ambience and hits) | `docs/aiwar/SHOT_LIST.md` |
| Parts E–H and J: character guide, camera, sound, editing, checklist | `docs/aiwar/PRODUCTION_GUIDE.md` |
| Part I: 5 titles, description, 20 tags, 3 thumbnail texts, concept | `docs/aiwar/YOUTUBE_METADATA.md` |
| Sources, the status of each claim, editorial rules | `docs/aiwar/SOURCES.md` |

Part D (prompts for an AI video generator) is not included, because the film itself was animated
and rendered here. `dist/` and `out/` are git-ignored, so rebuild the rendered files with the steps below.

## Structure

| Time | Chapter | Scene file |
|---|---|---|
| 0:00 | 1 The War Nobody Can See | `src/aiwar/scenes/Intro.tsx` |
| 1:06 | 2 Why AI Chips Matter | `src/aiwar/scenes/Chips.tsx` |
| 2:16 | 3 Jensen Huang and the Nvidia Empire | `src/aiwar/scenes/Nvidia.tsx` |
| 3:29 | 4 China's Technological Ambition | `src/aiwar/scenes/China.tsx` |
| 5:16 | 5 The Chip War | `src/aiwar/scenes/ChipWar.tsx` |
| 6:57 | 6 Donald Trump and the Political Battle | `src/aiwar/scenes/Trump.tsx` |
| 8:26 | 7 The Nvidia H200 Controversy | `src/aiwar/scenes/H200.tsx` |
| 10:06 | 8 Elon Musk and the Next AI Revolution | `src/aiwar/scenes/Musk.tsx` |
| 11:20 | 9 The Hidden Battle for Energy and Data | `src/aiwar/scenes/Energy.tsx` |
| 12:30 | 10 Who Will Control the Future? (+ 10 s end card) | `src/aiwar/scenes/Final.tsx` |

Each shot is anchored to a word in the narration with `fAt(sentence, word)` from `src/aiwar/lib/time.ts`.
New props and sets for this film are in `src/aiwar/components/World.tsx`: EUV machine, container ship,
robot arms, pylons, cooling towers, wind turbines, solar fields, fabs, landmarks, scoreboard, bar
charts and more. The characters and the engine are shared with the earlier films
(`src/aidoc/cast.tsx`, `src/aiwar/cast.tsx`, `src/ww3doc/`).

## Pipeline

| # | Command | Writes |
|---|---|---|
| 1 | `npm run aiwar:script` | `src/aiwar/data/script.json` (narration text, spoken forms, captions) |
| 2 | `npm run aiwar:voice` | `public/aiwar/audio/*.wav`, `src/aiwar/data/voice-manifest.json` (Kokoro `am_michael`) |
| 3 | `npm run aiwar:cues` | `src/aiwar/data/cues.json` (shot times, transitions, ambience, hits) |
| 4 | `npm run aiwar:sound` | `public/aiwar/audio/score.wav` (score, ambience and SFX, ducked under the voice) |
| 5 | `npm run aiwar:render` | `dist/the-unknown-era-ai-war-america-china.mp4` (6 resumable chunks in `out/aiwar-chunks/`) |
| 6 | `npm run aiwar:thumbnail` | `dist/thumbnail-ai-war-america-china.png` |
| 7 | `npm run aiwar:docs` | Parts A–C in `docs/aiwar/` |

If you change the script, run steps 2–5 again, because the timings move with the narration.

## Preview

```bash
npm run dev   # Remotion Studio, folder "AIWar": AIWar-Full (with audio), AIWar-Silent
REMOTION_BROWSER=/path/to/chrome node scripts/render-stills.mjs AIWar-Silent out/stills 600,9000,20000 0.5
```

## Editorial choices

- **Character style.** The brief asked for realistic characters. You asked for the previous film's
  cartoon character animation, so that is what the film uses. Real people are stylised and never photorealistic.
- **No quotes and no lip-sync** for real people. Only the narrator speaks.
- **Every claim shows its status**: confirmed, announced, in force, passed but not yet law, alleged,
  company claim or analysis. See `SOURCES.md`.
- **No conspiracy framing.** "Secret war" means a competition out of sight. The film says outright
  that it is "not a secret plot", and nobody is shown coordinating or personally fighting.
- **Time-sensitive.** The chip export package passed Congress on 21 Dec 2026 and is labelled
  "NOT YET LAW". Check its status before you publish.
