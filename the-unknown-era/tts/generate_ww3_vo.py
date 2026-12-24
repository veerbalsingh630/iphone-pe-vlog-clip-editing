"""Kokoro narration for the 10-second "Could AI Start World War 3?" test.

usage:
  tts/.venv/bin/python tts/generate_ww3_vo.py audition <outdir>   # compare candidate voices
  tts/.venv/bin/python tts/generate_ww3_vo.py build <voice_id>     # write public/ww3/audio/narration.wav + .json

The line is spoken in two phrases placed on the picture:
  "What if the next world war doesn't begin with a human decision…"   (Earth / command center)
  "but with artificial intelligence?"                                   (the AI face appears)
"""
import json
import os
import subprocess
import sys
import tempfile

import numpy as np
import soundfile as sf

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kokoro_timed import load_kokoro  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "public", "ww3", "audio")
SR = 24000
LANG = "en-us"
TOTAL = 10.0

# (display text, text sent to Kokoro, start time in seconds)
LINES = [
    ("What if the next world war doesn't begin with a human decision…",
     "What if the next world war doesn't begin with a human decision,", 0.45),
    ("but with artificial intelligence?", "but with artificial intelligence?", 6.25),
]
SPEED = 0.9
CANDIDATES = ["am_michael", "am_fenrir", "am_onyx", "am_adam", "am_eric"]


def median_f0(x: np.ndarray, sr: int) -> float:
    """Median fundamental frequency of voiced frames (autocorrelation, 60–300 Hz)."""
    frame, hop = int(0.04 * sr), int(0.01 * sr)
    lo, hi = int(sr / 300), int(sr / 60)
    f0s = []
    rms_all = np.sqrt(np.mean(x ** 2)) + 1e-9
    for i in range(0, len(x) - frame, hop):
        w = x[i:i + frame] * np.hanning(frame)
        if np.sqrt(np.mean(w ** 2)) < 0.25 * rms_all:
            continue
        ac = np.correlate(w, w, "full")[frame - 1:]
        if ac[0] <= 0:
            continue
        seg = ac[lo:hi]
        k = int(np.argmax(seg)) + lo
        if ac[k] / ac[0] > 0.45:
            f0s.append(sr / k)
    return float(np.median(f0s)) if f0s else 0.0


def synth(kokoro, voice: str, text: str):
    audio, sr = kokoro.create(text, voice=voice, speed=SPEED, lang=LANG)
    assert sr == SR
    audio = audio.astype(np.float32)
    # trim leading/trailing silence
    env = np.abs(audio) > 0.01
    idx = np.where(env)[0]
    if len(idx):
        a, b = max(0, idx[0] - int(0.03 * SR)), min(len(audio), idx[-1] + int(0.12 * SR))
        audio = audio[a:b]
    return audio


def audition(outdir: str) -> None:
    os.makedirs(outdir, exist_ok=True)
    kokoro = load_kokoro()
    voices = kokoro.get_voices()
    print("phonemes:")
    for _, spoken, _ in LINES:
        print("  ", spoken, "->", kokoro.tokenizer.phonemize(spoken, LANG))
    for v in CANDIDATES:
        if v not in voices:
            print(f"{v}: NOT AVAILABLE")
            continue
        parts = [synth(kokoro, v, spoken) for _, spoken, _ in LINES]
        joined = np.concatenate([parts[0], np.zeros(int(0.6 * SR), np.float32), parts[1]])
        sf.write(os.path.join(outdir, f"{v}.wav"), joined, SR)
        print(f"{v}: line1 {len(parts[0]) / SR:.2f}s  line2 {len(parts[1]) / SR:.2f}s  median F0 {median_f0(joined, SR):.1f} Hz")


def polish(in_path: str, out_path: str) -> None:
    """Documentary narrator polish: depth, presence, gentle compression, tiny room."""
    chain = ",".join([
        "highpass=f=50",
        "equalizer=f=110:t=q:w=0.9:g=3.5",
        "equalizer=f=300:t=q:w=1.2:g=-2",
        "equalizer=f=3000:t=q:w=1.0:g=2",
        "equalizer=f=7200:t=q:w=1.5:g=-2",
        "acompressor=threshold=-22dB:ratio=3:attack=6:release=140:makeup=2.5",
        "aecho=0.9:0.3:45|78:0.14|0.08",
        "alimiter=limit=0.89:level=false",
    ])
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", in_path, "-af", chain,
                    "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le", out_path], check=True)


def build(voice: str) -> None:
    kokoro = load_kokoro()
    voices = kokoro.get_voices()
    if voice not in voices:
        sys.exit(f"voice {voice!r} not in voices-v1.0.bin. Available: {voices}")
    os.makedirs(OUT_DIR, exist_ok=True)
    full = np.zeros(int(TOTAL * SR), np.float32)
    meta = []
    for display, spoken, at in LINES:
        a = synth(kokoro, voice, spoken)
        a = a / (np.abs(a).max() + 1e-9) * 0.8
        s = int(at * SR)
        e = min(len(full), s + len(a))
        full[s:e] += a[: e - s]
        meta.append({"text": display, "start": round(at, 3), "end": round(at + len(a) / SR, 3)})
        print(f"{display!r}: {at:.2f}s – {at + len(a) / SR:.2f}s")
    tmp = os.path.join(tempfile.mkdtemp(), "raw.wav")
    sf.write(tmp, full, SR)
    out = os.path.join(OUT_DIR, "narration.wav")
    polish(tmp, out)
    with open(os.path.join(OUT_DIR, "narration.json"), "w") as fh:
        json.dump({"voice": voice, "model": "kokoro-v1.0.onnx", "lang": LANG, "speed": SPEED, "lines": meta}, fh, indent=2)
    print("wrote", out)


if __name__ == "__main__":
    if len(sys.argv) >= 3 and sys.argv[1] == "audition":
        audition(sys.argv[2])
    elif len(sys.argv) >= 3 and sys.argv[1] == "build":
        build(sys.argv[2])
    else:
        sys.exit(__doc__)
