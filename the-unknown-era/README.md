# THE UNKNOWN ERA — "What Happens When AI Becomes Smarter Than Us?"

> **Also in this project:** the 10-minute animated documentary *Could AI Start World War 3?* (`src/ww3doc/`).
> See [`docs/ww3doc/README.md`](docs/ww3doc/README.md) for how to build it and for its script, sources and asset list.

A 60-second, 1080×1920, 30 fps YouTube Short built entirely in code with
[Remotion](https://www.remotion.dev). Everything in it is original and made by
this project:
- cinematic 2D animation (characters, cities, factories, data centres, globe)
- Kokoro TTS narration (voice `am_adam`)
- word-synced captions
- an original synthesized score with 28 sound effects

**Final render:** `out/unknown_era_ai_future.mp4` (H.264, 1080×1920, 30 fps,
AAC 320 kbps, exactly 60.0 s).

---

## Quick start

```bash
# 1. JavaScript dependencies
npm install

# 2. Preview in Remotion Studio
npm run dev

# 3. Render the final video  ->  out/unknown_era_ai_future.mp4
npm run render
```

`npm run render` runs three steps:

| Step | Script | Output |
|---|---|---|
| 1 | `render:video` | `out/unknown_era_ai_future.raw.mp4`: H.264, CRF 16 |
| 2 | `render:audio` | `out/mix.wav`: the full Remotion audio mix as lossless WAV |
| 3 | `master` | mastered audio remuxed onto the untouched video stream |

The mastering step (`scripts/master-audio.mjs`) brings the mix to −14 LUFS
with a true-peak-safe limiter (≤ −1 dBTP, no clipping) and encodes AAC
320 kbps, 48 kHz. It needs `ffmpeg` on your PATH, or set `FFMPEG=/path/to/ffmpeg`.

The narration, music, sound effects and textures are already generated in
`public/`, so steps 1–3 are all you need to render. To regenerate any audio,
see the sections below.

> **Sandboxed or offline machines.** Remotion normally downloads its own
> Chrome Headless Shell. If that is blocked, add
> `--browser-executable=/path/to/chrome-headless-shell` to the
> `render:video` and `render:audio` commands.

---

## Narration (Kokoro TTS)

| Setting | Value |
|---|---|
| Engine | Kokoro v1.0, `kokoro-v1.0.onnx` + `voices-v1.0.bin` via [`kokoro-onnx`](https://github.com/thewh1teagle/kokoro-onnx) 0.6.1 |
| Language | Kokoro code `a`, American English (`en-us`) |
| Primary voice | `am_adam` (alternative `af_bella`); both checked against the voice list inside `voices-v1.0.bin` |
| Speed | base `0.95`, adjusted per scene from 0.88 to 1.06 so every line fits its window without being cut |
| Output | 24 kHz WAV |

```bash
npm run tts:setup    # Python venv + requirements (tts/requirements.txt)
npm run tts:models   # downloads kokoro-v1.0.onnx (~325 MB) and voices-v1.0.bin
npm run voice        # regenerates all narration audio and word timings
```

**What `npm run voice` writes:**
- `public/audio/scene-01.wav` … `scene-05.wav`: one file per scene, each generated separately.
- `public/audio/narration.wav`: the full 60 s narration with every line placed in its scene window.
- `src/data/narration.json`: word-level timings that drive the captions.

**How the word timings work** (`tts/kokoro_timed.py`):
- Kokoro's ONNX graph already predicts a duration for every phoneme.
- The script exposes that tensor as an extra model output, in memory only; the model file on disk is never modified.
- It then aligns the phoneme durations to the script's words.

This means the captions use the timing Kokoro itself spoke, not an estimate.

The audio is mastered with ffmpeg: high-pass, light EQ, compression, a touch
of room and a limiter. Browser or OS speech synthesis is never used.

## Music and sound effects

```bash
npm run sound      # public/music/dark-cinematic-score.wav + public/sound-effects/*.wav
npm run textures   # public/textures/grain-*.png (film grain)
```

`scripts/generate_sound_design.py` synthesizes everything from scratch with
numpy and scipy, so there are no samples and no copyrighted material:
- **Score:** a 60 s D-minor cinematic track that builds to a climax at the end. It ducks under the narration automatically, using the timings in `narration.json`.
- **Sound effects (28):** braams, impacts, whooshes, risers, glitches, data blips, servos, sparks, heartbeat, sub-drop, city ambience and more.

`src/components/SoundDesign.tsx` places each cue on the beat it supports:
- The score sits under the voice and ducks around every spoken phrase.
- The final 1.5 s fade out, so no sound tail is cut off at 60.0 s.
- After mastering, the delivered file measures −14.1 LUFS integrated, with a −1.3 dBTP true peak.

## Project structure

```
src/
  Root.tsx                 compositions: UnknownEraAI (main) + each scene + a character sheet
  Video.tsx                master timeline: scenes, cut impacts, grade, captions, audio
  timeline.ts              scene windows and shot cut points (frames)
  scenes/Scene01–05.tsx    the five scenes, each split into camera shots
  components/
    CameraMovement.tsx     2.5D camera: <Camera> + parallax <Layer depth> + <Stage>
    characters/            Elon portrait and silhouette, human faces and profiles,
                           robot body, eye and face, hands, walking pedestrians
    environment/           city skyline, AI screens, neural networks, digital brain,
                           data-centre corridor, factory and robot arms, globe, monitors
    Subtitles.tsx          word-synced captions (yellow keywords)
    Typography.tsx         titles, lower third, fact chip, "speculative scenario" tag
    Transitions.tsx        impact cuts, glitch and data noise
    Effects.tsx            grain, vignette, grade, rain, fog, light rays, flashes
    SoundDesign.tsx        narration + score + SFX cue sheet
  lib/                     animation helpers, shapes, local fonts, geo data
  data/narration.json      Kokoro word timings
public/
  audio/  music/  sound-effects/  fonts/  textures/
tts/                       Kokoro pipeline (Python)
scripts/                   sound design, textures, still-frame renderer
```

Each scene is also its own composition in Studio (folder **Scenes**), so it can
be previewed or rendered alone:

```bash
npx remotion render Scene03-Machines out/scene03.mp4
npm run render:stills -- UnknownEraAI out/stills 30,400,1100,1790   # QC frames
```

## Timeline

| Time | Scene | On-screen title |
|---|---|---|
| 0–7 s | Hook: dark city, surveillance screens, a human face turns digital | WHAT IF AI BECOMES SMARTER THAN US? |
| 7–18 s | Elon Musk: illustrated close-up, neural network, data centre, digital brain | ELON MUSK'S AI WARNING |
| 18–32 s | Machines design chips, run factories, solve problems; humans watch | HUMANS VS MACHINES |
| 32–47 s | Face to face, robotic eye, monitor wall, confused human, network takes the city | CAN WE CONTROL WHAT WE CREATE? |
| 47–60 s | Elon before a giant network, connected planet, hands reaching, fade to black | WHO WILL CONTROL THE FUTURE? → THE UNKNOWN ERA |

## Accuracy notes

- **No quotes.** No words are attributed to Elon Musk. The narration says only that he has publicly warned about advanced-AI risk, which is well documented.
- **Fact chips** contain only verifiable facts:
  - xAI was founded in 2023.
  - Musk founded xAI and is CEO of Tesla and SpaceX.
- **Hypotheticals are labelled.** Scene 3 carries the tag "IMAGINE · A POSSIBLE FUTURE" and Scene 4 carries "SPECULATIVE SCENARIO".
- **Illustrative imagery is marked.** The data centre and the placement readout are labelled "ILLUSTRATION" / "ILLUSTRATIVE".
- **Elon Musk's likeness** is an editorial illustration for documentary commentary, not a photo or a deepfake.
- **No claim of current superhuman AI.** The video never says AI has surpassed humans in every field; every capability claim is framed as "imagine" or "what if".

## Licences

- **Fonts:** Anton, Montserrat, Rajdhani are under the SIL Open Font License 1.1 and bundled in `public/fonts`.
- **Voice:** Kokoro-82M model weights are Apache-2.0; `kokoro-onnx` is MIT.
- **Music, SFX, art and animation:** original, generated by this project.
