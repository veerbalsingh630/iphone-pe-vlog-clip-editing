# THE UNKNOWN ERA: "What If Your College Degree Becomes WORTHLESS Tomorrow? | Elon Musk"

A 10:43 animated documentary at 1920×1080 and 30 fps, in English. It keeps the cartoon format and the 2D character rig of
the channel's earlier films, mixing suspense, drama and comedy. Everything is built in code with Remotion: React and SVG
characters, sets and effects, Kokoro TTS narration (voice `am_michael`), and a synthesised score with sound effects.
It uses no stock footage, no downloaded images and no slideshow stills. A new visual lands every 3.4 seconds on average.

| Deliverable | Where |
|---|---|
| Final video (10:43.0, H.264 + AAC 48 kHz, −14 LUFS) | `dist/the-unknown-era-degree-worthless.mp4` |
| Thumbnail 1280×720, "YOUR DEGREE / MEANS NOTHING?" | `dist/thumbnail-degree-worthless.png` (+ `.jpg`) |
| Narration script with timestamps and on-screen source labels (1,447 words) | `docs/degree/NARRATION_SCRIPT.md` |
| Chapters with timestamps and the YouTube chapter list | `docs/degree/CHAPTERS.md` |
| Shot list (188 shots, with timecode, transition, ambience and sound hits) | `docs/degree/SHOT_LIST.md` |
| Assembly plan: characters, camera, sound, editing, render steps, checklist | `docs/degree/PRODUCTION_GUIDE.md` |
| Title, description, tags, thumbnail notes | `docs/degree/YOUTUBE_METADATA.md` |
| Sources, quote status, editorial rules | `docs/degree/SOURCES.md` |

`dist/` and `out/` are git-ignored, so rebuild the rendered files with the steps below.

## Why cartoon instead of photoreal

The brief asked for photoreal visuals and a photoreal Musk. The film uses the series' stylised 2D rig instead, for two reasons:
it matches the channel's recent videos, and it avoids putting a realistic likeness of a real person on screen. Musk is a
recognisable cartoon (hair, black jacket). He never lip-syncs a quote: the narrator reads each quote over a dated quote card.

## Structure

| Time | Chapter | Scene file |
|---|---|---|
| 0:00 | 1 The Shocking Question | `src/degree/scenes/Intro.tsx` |
| 0:56 | 2 The World Is Changing Faster | `src/degree/scenes/World.tsx` |
| 2:05 | 3 The Problem With Traditional Education | `src/degree/scenes/Education.tsx` |
| 3:20 | 4 What Elon Musk Has Been Saying | `src/degree/scenes/Musk.tsx` |
| 4:37 | 5 Will AI Replace Your Degree? | `src/degree/scenes/Replace.tsx` |
| 6:06 | 6 The Future of Universities | `src/degree/scenes/University.tsx` |
| 7:20 | 7 The Skills That Could Matter Most | `src/degree/scenes/Skills.tsx` |
| 8:45 | 8 The Big Question | `src/degree/scenes/BigQuestion.tsx` |
| 9:50 | 9 The Final Message | `src/degree/scenes/Final.tsx` |

Chapters 2, 5 and 6 start one or two seconds after the brief's 0:55, 4:35 and 6:05, because the narration before
each of them runs that long. The total is exactly 10:43.

## Rebuild

```bash
npm install
python3 scripts/build-degree-script.py                 # narration text → src/degree/data/script.json
tts/.venv/bin/python tts/generate_degree_vo.py         # Kokoro am_michael → public/degree/audio/*.wav + voice-manifest.json
./scripts/build-degree-cues.sh                         # shot list → src/degree/data/cues.json
tts/.venv/bin/python tts/build_sound_design_degree.py  # assembles tts/sound_design_degree.py
tts/.venv/bin/python tts/sound_design_degree.py        # score + ambience + SFX → public/degree/audio/score.wav
./scripts/render-degree.sh                             # video chunks → mix → master → dist/the-unknown-era-degree-worthless.mp4
npx remotion still src/degree/thumb-entry.tsx Degree-Thumbnail dist/thumbnail-degree-worthless.png
python3 scripts/build-degree-docs.py                   # NARRATION_SCRIPT / CHAPTERS / SHOT_LIST
```

`npm run degree:studio` opens the film in Remotion Studio. `./scripts/degree-qc.sh out/qc [first] [last]` renders
one still per shot into a labelled contact sheet.
