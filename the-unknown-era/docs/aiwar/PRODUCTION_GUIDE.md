# Production guide: "America vs China: The Secret War for AI Supremacy"

This file holds Parts E–H and J of the brief: the character guide, camera directions, sound plan,
editing notes and production checklist. Part A is in `NARRATION_SCRIPT.md`, B in `CHAPTERS.md`,
C in `SHOT_LIST.md` and I in `YOUTUBE_METADATA.md`. Part D (prompts for an AI video tool) was not
needed, because the film is animated and rendered in code here.

## Part E · Character guide

**Style decision.** The brief asked for realistic characters. You asked for the previous video's
format and character animation, so the film uses the same stylised 2D cartoon rig as "Jensen Huang,
Elon Musk & Trump" and "Could AI Start World War 3?". Characters have big round heads with simple
faces, thick ink outlines and flat-shaded clothes. They are recognisable from silhouette, hair and
clothing, never photorealistic. This also keeps the film away from deepfake-style likenesses of real people.

**Rules for every real person**

- No dialogue, no lip-sync and no invented quotes. Mouths move only in "speaking at an event" wide shots,
  and no words are attached to them.
- Neutral expressions in political scenes. No mocking caricature, and no exaggerated features.
- Each person appears in their own story. They are never shown plotting together.
  The Trump–Xi handshake is a public, documented meeting (Busan, Oct 2025).

| Character | Look (rig outfit) | Where | Poses used |
|---|---|---|---|
| Donald Trump | navy suit, white shirt, long red tie, golden swept hair (`TRUMP`) | Ch 1 title, Ch 6, Ch 7 | lectern, walk, point, handshake, stand |
| Jensen Huang | black leather jacket over black shirt, silver swept hair (`JENSEN`); 1990s version in blue shirt with dark hair and glasses (`JENSEN_1993`) | Ch 3 | keynote, booth, tightrope, point |
| Elon Musk | black T-shirt, short dark hair (`MUSK`) | Ch 8 | crossed arms, speak, stand among crates |
| Xi Jinping | dark suit, white shirt, burgundy tie, swept black hair (`XI`) | Ch 6 handshake only | stand, handshake |
| US engineers | lab coat with glasses / blue shirt / grey shirt (`ENGINEER[0–2]`) | Ch 5, 9, 10 | walk, point, speak |
| Chinese engineers | lab coat with glasses / navy shirt (`CN_ENGINEER`) | Ch 4, 10 | ponder, walk, run |
| Cleanroom staff | white bunny suit, hood, visor (`CLEANROOM`) | Ch 1, 5 | walk, stand |
| Factory worker | orange overalls, yellow helmet (`WORKER`) | Ch 4 | work loops |
| Families, staff | casual colours / dark suits (`FAMILY`, `STAFF`) | Ch 3, 6, 9 | stand, walk |

Reusable rig: `src/aidoc/cast.tsx` (outfits, poses `AP.*`, expressions `EXPR.*`) plus
`src/aiwar/cast.tsx` (Xi, Chinese engineers, worker, families).

## Part F · Camera directions

Every shot moves. Nothing sits still as a slideshow frame. The camera language used across the film:

| Move | Used for | Examples |
|---|---|---|
| Slow push-in (z 1.0 → 1.12) | weight, a key fact landing | H200 hero chip, Trump at the lectern, the closing question |
| Pull-back reveal (z 1.25 → 1.0) | scale, context | Taiwan to the globe, power plants rising, Earth at dawn |
| Lateral parallax pan (layered `SvgLayer` depths 0.2–1.1) | places and journeys | cleanroom, Arizona desert, Shanghai skyline |
| Handheld micro-shake (`handheld`, very low) | documentary realism in human scenes | handshake, cleanroom, robotaxi |
| Map flights (WorldMap / Globe centre and zoom keyframes) | geography and trade routes | the strait, chokepoint arcs, H200 flows, the PJM grid |
| Macro flight | the chip as the hero object | fingernail chip, die flight |
| Split screen / two-way | rivalry without confrontation | US vs China sides, chips vs power, the two-ways beam |

Transitions follow the beat of the narration: **whip pans** for momentum, **zoom-throughs** for
going deeper, a **dip to black** at chapter or mood changes, a **white flash** on shocks (trade war,
lightning), a **glitch** for AI or software beats and a **wipe** for the split screen. The shot list
names the transition into every shot.

## Part G · Sound plan

Everything is synthesised in `tts/sound_design_aiwar.py`. No stock music or samples are used.

**Narration.** Kokoro `am_michael`, speed 1.0, one WAV per chapter, placed end to end with
1.1–1.4 s of air at chapter breaks.

**Score: orchestral pads plus electronic pulse, mostly in D minor.**

| Chapter | Musical idea |
|---|---|
| 1 War Nobody Can See | sub drone and dissonant cluster, a pulse from "fingernail", toms through the two capitals, drop to ticks for "not a secret plot", swell into the title |
| 2 Why AI Chips Matter | curious piano arpeggio, then a synth "engine" ostinato from "GPU" |
| 3 Nvidia | warm piano biography (Bb), build from AlexNet to the $5T peak with high strings, minor turn for "caught in the middle" |
| 4 China | pentatonic bells over a drone, a driving jolt for DeepSeek, low pulse for Huawei, cluster for the gap |
| 5 Chip War | precise sixteenths in the cleanroom, a held breath (drone and slow ticks) over the strait, heavy toms for the export controls, a lift for Arizona |
| 6 Trump | stately march with brass-like pads, storm toms for the trade war, an exhale for the truce, a darker turn toward the H200 |
| 7 H200 | thriller pulse, a two-sided debate, a build to the 879,000 figure, cold drone and ticks for the legal stretch, an unresolved end |
| 8 Musk | bright 120 bpm synth drive, launch swell, tangled minor pads, a riser into "Electricity" |
| 9 Energy | electric hum and sixteenth pulse, a split, a warmer piano for families, a build to "power plants" |
| 10 Future | quiet ticking question, both sides weighed, a broad D-major lift for "the decades ahead" and the dawn, a minor turn on "who decides", then the logo |

**Ambience.** One bed per shot from its tag, for example fab hum, servers, ocean, wind, press room,
city, construction, night, map tones. **SFX hits** are timed to words: stamps, locks, coins,
pings, thunder, a jet, launch, risers and heartbeats.

**Mix.** Music is ducked by up to 72% under the voice, ambience by 50% and effects by 45%. A
reverb bus, then tanh glue. The master goes through a loudness pass to **−14 LUFS integrated**
for YouTube, with a true-peak limit.

## Part H · Editing notes

- **Pacing.** 159 shots in 13:37, an average of 5.1 s per shot. Hook shots run 2–4 s and explainer
  shots 6–10 s. Cuts land on the word they illustrate. Every shot is anchored to a word with
  `fAt(sentence, word)`, so a change in the narration moves its picture with it.
- **Hook (0:00–0:60).** A paradox ("a war with no armies"), the object (a chip on a fingernail),
  the stakes (design / build / power), the two sides and the island, the honest framing ("not a
  secret plot"), then the title at 1:00.
- **Chapter cards.** CHAPTER 02–10 tags sit top-left for about 5 s. Chapter 1 opens with the hook.
- **Captions.** Bottom-left labels with dates and status words (ANNOUNCED / IN FORCE / ALLEGED /
  COMPANY'S CLAIM / NOT YET LAW). Each label stays on screen for at least 3.7 s.
- **Charts.** Data charts carry their source. Charts that are not measured data say "ILLUSTRATIVE"
  or "APPROXIMATE".
- **Retention beats.** An open question at each chapter end ("caught in the middle", "follow a chip",
  "the most controversial chip decision", "one thing above all"). Visual pattern breaks come every 20–40 s.
- **Safe areas.** Key text stays inside the 1920×1080 title-safe area. The bottom-right corner is
  kept clear for YouTube's end-screen elements in the last 10 s.
- **Before you publish.** Re-check the export-control bill's status (chapter 7, x13). If it has been
  signed or vetoed, change the card and the narration line, run the voice step again, then re-render.

## Part J · Production checklist

| # | Step | Status |
|---|---|---|
| 1 | Research and fact check, as of 22 Dec 2026 (SOURCES.md) | done |
| 2 | Narration script, 1,772 words, 10 chapters | done |
| 3 | Pronunciation pass (Huawei, Xi, Baidu, DeepSeek, H200, TSMC, CUDA, years) | done |
| 4 | Kokoro narration, 13:37.2 total | done |
| 5 | 159 animated shots, 10 chapters | done |
| 6 | Visual QC with contact sheets of every shot; overlaps and empty frames fixed | done |
| 7 | Score, ambience and SFX (synthesised), ducked under the voice | done |
| 8 | Chunked render, 1920×1080 at 30 fps, H.264 CRF 20 | done |
| 9 | Audio master −14.0 LUFS integrated, −1.0 dBTP true peak; 24,516 frames (13:37.2); no freezes or silent gaps; the only dark moment is the intended 0.9 s beat before the xAI core lights up (10:14); chunk seams checked | done |
| 10 | Thumbnail 1280×720 under 2 MB | done |
| 11 | Title, description, chapters and tags (YOUTUBE_METADATA.md) | done |
| 12 | **You:** open the key source links once; re-check the bill's status | to do |
| 13 | **You:** upload, paste the chapters, add end screens and cards | to do |
