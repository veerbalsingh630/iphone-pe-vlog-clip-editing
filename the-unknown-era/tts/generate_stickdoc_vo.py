"""Kokoro narration + phoneme timings for the 10-second stickman documentary test.

usage: tts/.venv/bin/python tts/generate_stickdoc_vo.py [voice_id]

Writes
  public/stickdoc/audio/vo.wav   10.0 s, 24 kHz mono, lines placed on the timeline
  src/stickdoc/vo.json           lines, words and phonemes with absolute times (drives lip sync + cuts)

Facts used (26 September 1983, Serpukhov-15 early-warning bunker near Moscow): the Soviet
satellite warning system reported the launch of up to five US missiles; the duty officer,
Stanislav Petrov, judged it a false alarm. The narration states only what the system reported.
"""
import json
import os
import subprocess
import sys
import tempfile

import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from kokoro_timed import load_kokoro  # noqa: E402
from generate_narration import align_words, phoneme_groups, strip_ph  # noqa: E402

ROOT = os.path.dirname(HERE)
AUDIO_OUT = os.path.join(ROOT, "public", "stickdoc", "audio", "vo.wav")
JSON_OUT = os.path.join(ROOT, "src", "stickdoc", "vo.json")
SR = 24000
LANG = "en-us"
TOTAL = 10.0

# speaker: "host" = on-screen narrator (lip-synced), "vo" = same narrator off-screen
LINES = [
    {"id": "date", "speaker": "host", "at": 0.35, "speed": 0.98,
     "text": "September, nineteen eighty-three."},
    {"id": "alarm", "speaker": "vo", "gap": 0.42, "speed": 1.04,
     "text": "Soviet satellites report five American missile launches."},
    {"id": "decide", "speaker": "vo", "gap": 0.38, "speed": 0.96,
     "text": "One officer has minutes to decide."},
]


def polish(in_path: str, out_path: str) -> None:
    chain = ",".join([
        "highpass=f=55",
        "equalizer=f=120:t=q:w=1.0:g=2.5",
        "equalizer=f=320:t=q:w=1.2:g=-1.5",
        "equalizer=f=3200:t=q:w=1.0:g=2.0",
        "equalizer=f=7500:t=q:w=1.5:g=-1.5",
        "acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2",
        "aecho=0.9:0.25:38|61:0.1|0.06",
        "alimiter=limit=0.89:level=false",
    ])
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", in_path, "-af", chain,
                    "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le", out_path], check=True)


def main() -> None:
    voice = sys.argv[1] if len(sys.argv) > 1 else "am_michael"
    kokoro = load_kokoro()
    voices = kokoro.get_voices()
    if voice not in voices:
        sys.exit(f"voice {voice!r} is not in voices-v1.0.bin; available: {voices}")
    print(f"Kokoro voice: {voice} (verified in voices-v1.0.bin), lang {LANG}")

    full = np.zeros(int(TOTAL * SR), np.float32)
    out_lines = []
    prev_end = 0.0
    for ln in LINES:
        ln = dict(ln)
        if "at" not in ln:
            ln["at"] = round(prev_end + ln.pop("gap"), 3)
        audio, sr, timings = kokoro.create_timed(ln["text"], voice=voice, speed=ln["speed"], lang=LANG,
                                                 sentence_pause=0.2, clause_pause=0.12)
        assert sr == SR
        audio = audio.astype(np.float32)
        # trim leading silence so "at" is the first sound
        nz = np.where(np.abs(audio) > 0.008)[0]
        lead = max(0, (nz[0] if len(nz) else 0) - int(0.02 * SR))
        tail = min(len(audio), (nz[-1] if len(nz) else len(audio)) + int(0.1 * SR))
        audio = audio[lead:tail]
        shift = lead / SR
        audio = audio / (np.abs(audio).max() + 1e-9) * 0.8
        s = int(ln["at"] * SR)
        e = min(len(full), s + len(audio))
        full[s:e] += audio[: e - s]
        at = ln["at"] - shift

        phones = [{"p": t.phoneme, "s": round(at + t.start, 3), "e": round(at + t.end, 3)}
                  for t in timings if t.phoneme.strip() and t.end + at > ln["at"] - 0.01]
        groups = phoneme_groups(timings)
        disp = ln["text"].split()
        wph = [strip_ph(kokoro.tokenizer.phonemize(w, LANG)) for w in disp]
        spans = align_words(disp, wph, groups)
        words = [{"w": w, "s": round(at + a, 3), "e": round(at + b, 3)} for w, (a, b) in zip(disp, spans)]
        end = ln["at"] + len(audio) / SR
        out_lines.append({**ln, "start": ln["at"], "end": round(end, 3), "words": words, "phonemes": phones})
        prev_end = end
        print(f"{ln['id']:7s} {ln['at']:.2f}–{end:.2f}s  {kokoro.tokenizer.phonemize(ln['text'], LANG)}")
        if end > TOTAL - 0.4:
            print("  WARNING: line runs past 9.6 s")

    os.makedirs(os.path.dirname(AUDIO_OUT), exist_ok=True)
    tmp = os.path.join(tempfile.mkdtemp(), "raw.wav")
    sf.write(tmp, full, SR)
    polish(tmp, AUDIO_OUT)
    os.makedirs(os.path.dirname(JSON_OUT), exist_ok=True)
    with open(JSON_OUT, "w") as fh:
        json.dump({"voice": voice, "model": "kokoro-v1.0.onnx", "lang": LANG, "lines": out_lines}, fh, indent=1)
    print("wrote", AUDIO_OUT, "and", JSON_OUT)


if __name__ == "__main__":
    main()
