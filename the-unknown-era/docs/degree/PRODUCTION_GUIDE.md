# Production guide and assembly plan

## Look

- **Format:** 1920×1080, 30 fps, 16:9. Flat 2D cartoon with thick ink outlines, soft glows and a light film grain.
- **Palette:** dark navy and blue for tension, AI and the future (`#0a0f1c`, cyan `#46e2ff`). Warm orange and gold for
  people, hope and the past (`#ff8a3a`, gold `#ffcf3a`). Red only for danger, stamps and "no".
- **Text on screen** is kept short: chapter tags, one-word comic pops ("TWICE.", "PHEW.", "UH-OH."), dated quote cards
  and source captions. There are no paragraphs of text.
- **Pace:** 188 shots in 643 s. The cut lands on a word in the narration (every shot is anchored with `fAt(sentence, word)`).
  The longest hold is 9 s (the opening spotlight). Inside every shot something moves: a camera push, a walk, props popping, particles.

## Characters

| Character | Look | Role |
|---|---|---|
| **Alex** (the viewer's stand-in) | orange jacket, short brown hair | studies, graduates, panics, learns, adapts, asks the final question |
| **Elon Musk** (cartoon) | black jacket, short swept hair | walks through his companies, speaks at events (wide shots only), reads, leaves Stanford after two days |
| Mom, Dad, Grandma, neighbour | warm home colours | the proud family ("TWICE.") |
| Teacher, librarian, interviewer, office workers, students | | classroom, library, job-interview and office gags |
| AI tutor | floating cyan orb with a face | the friendly AI that never sighs |
| Humanoid robot | white plastic robot, cyan eye | the machine that never sleeps, never asks for a raise and never went to college |

Rules: Musk never lip-syncs a quote. The narrator reads every quote over a quote card. Real people are only ever shown as
stylised cartoons. No mocking caricature.

## Camera

Every shot has a virtual camera (`push()`): a slow push in or out (scale 1.0 to 1.1) with a small drift, plus parallax
between the background and foreground layers. Impacts add a short camera shake. Transitions: **whip** for fast comedy
beats, **flash** for reveals and skill cards, **glitch** for AI moments, **dip** to dark for a change of mood,
**zoom** into a detail, and hard **cut** for punchlines.

## Sound design

Everything is synthesised in `tts/sound_design_degree.py` (no samples):

1. **Narration:** Kokoro `am_michael`, one WAV per chapter, placed on the chapter's start frame.
2. **Score:** per-chapter music that follows the mood. A heartbeat and drone for suspense. Nostalgic piano for the four
   years of college. Comic pizzicato for the jokes (grandma, the quiz show, the cookbook, 2 + 2 = 5, the cliff).
   Driving bass and arps for technology and the skills montage. A major-key lift for hope. A suspended chord for the
   final question, and a warm resolve on the end card.
3. **Ambience:** one bed per shot, from the shot list: campus, classroom, library, office, servers, factory, storm,
   game show, future city and others.
4. **Hits:** 66 kinds of effects, each on a word or a gag. Examples are whooshes on whips, impacts on flashes, a heartbeat,
   a crack, a sad trombone, a cash register, a boing, crickets, a stamp, a school bell, coins, a record scratch,
   laughter and a fanfare.

**Music never sits over the voice.** Music, ambience and effects are side-chain ducked by the narration envelope:
music −72 %, ambience −50 %, effects −45 %. Then comes a soft bus saturation and a peak limit. The score alone measures
−27 LUFS and the voice mix −19 LUFS before mastering. `scripts/master-audio.mjs` brings the final mix to **−14 LUFS
integrated**, with a −1 dBTP ceiling.

## Edit and render

1. `scripts/render-degree.sh video` renders the silent film in five resumable 4,100-frame chunks (H.264, CRF 20). It
   then joins them without re-encoding.
2. `node scripts/mix-audio.mjs out/degree-chunks/mix.wav degree` places every chapter WAV on its frame and sums it with the score.
3. `node scripts/master-audio.mjs …` muxes the video with the mastered AAC 48 kHz audio into `dist/the-unknown-era-degree-worthless.mp4`.

On a 4-core machine with no GPU, the render takes about 30 minutes.

## QC checklist

- [x] Duration 10:43.0. Narration ends at 10:34.2, then an 8-second end card.
- [x] Each chapter starts within 2 s of the brief's timestamp.
- [x] `npx tsc --noEmit` is clean. A contact sheet of every shot was reviewed for overlaps, clipped text and hidden faces.
- [x] Every quote is verbatim with a date, and paraphrases are never in quote cards (SOURCES.md).
- [x] Predictions are labelled "PREDICTION ≠ FACT".
- [x] Captions sit clear of the lower third. Pop words and labels avoid the caption area.
- [x] The voice is always on top: music is ducked under every word.
- [x] Loudness is −14 LUFS integrated (checked with ffmpeg `ebur128`).
- [x] Thumbnail is 1280×720, under 2 MB as JPG, and readable at phone size.
