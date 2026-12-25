# Brian (ElevenLabs) Hindi narration — raw takes

The narration of the current cut of "चिनाकुरी: ज़मीन के नीचे का सच" (VEERBAL LODHI).

- Voice: ElevenLabs premade voice **Brian** (`nPczCjzI2devNBz1zQrb`), model `eleven_multilingual_v2`, language `hi`,
  default voice settings, speed 1.0. One take per chapter (`ch10` in two halves), generated 25 Dec 2026.
- `takes.json`: the text of every take and the sentence ids it holds, in order.
- `cuts.json`: where each take was cut into sentences (`tts/split_by_silence.py`, checked against ElevenLabs' word
  timings for ch4, ch6 and ch7).

Rebuild the film's narration from these files (no ElevenLabs credits needed):

```bash
tts/.venv/bin/python tts/split_by_silence.py tts/source/chinakuri-brian/takes.json tts/source/chinakuri-brian /tmp/brian-sent
tts/.venv/bin/python tts/ingest_chinakuri_voice.py /tmp/brian-sent --tempo 1.2 --gap 0.9 --voice "elevenlabs:brian"
```

`--tempo` is the playback speed (1.2 = 1.2x, pitch kept). Then re-export the shot list, rebuild `bed.wav`
(`tts/sound_design_chinakuri.py`) and render (`scripts/render-chinakuri.sh`).
