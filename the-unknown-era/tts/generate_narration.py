"""
THE UNKNOWN ERA - narration generator (Kokoro TTS)

Engine : Kokoro v1.0 (kokoro-v1.0.onnx + voices-v1.0.bin) via kokoro-onnx
Voice  : am_adam (American English, lang "en-us" == Kokoro language code "a")
Output : 24 kHz mono WAV per scene  -> public/audio/scene-0N.wav
         full 60 s narration track   -> public/audio/narration.wav
         word timings for subtitles  -> src/data/narration.json

Each scene is synthesized separately (one consistent voice), with deliberate
pauses between phrases. Word timings come from Kokoro's own duration
predictor (see kokoro_timed.py), so subtitles are frame-accurate.

Run:  tts/.venv/bin/python tts/generate_narration.py
"""
from __future__ import annotations

import json
import os
import re
import subprocess
import sys
import tempfile

import numpy as np
import soundfile as sf

from kokoro_timed import load_kokoro

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(ROOT, "public", "audio")
DATA_DIR = os.path.join(ROOT, "src", "data")

VOICE = "am_adam"          # primary voice (verified present in voices-v1.0.bin)
FALLBACK_VOICE = "af_bella"
LANG = "en-us"             # Kokoro language code "a" (American English)
BASE_SPEED = 0.95
SR = 24000
TOTAL_SECONDS = 60.0

# Per-scene direction. Speed stays close to the 0.95 base; pauses are explicit.
# (text, pause_after_seconds)
SCENES = [
    {
        "id": "scene-01",
        "window": (0.0, 7.0),
        "offset": 0.45,
        "speed": 0.93,  # mysterious, deep, attention-grabbing
        "segments": [
            ("What happens when artificial intelligence becomes smarter than every human on Earth?", 0.0),
        ],
    },
    {
        "id": "scene-02",
        "window": (7.0, 18.0),
        "offset": 7.05,
        "speed": 1.06,  # serious, authoritative (longest line: slightly brisker to fit 11 s)
        "segments": [
            ("Elon Musk has repeatedly warned about the risks of advanced artificial intelligence.", 0.12),
            ("Meanwhile, his AI company, xAI, is part of the race to build increasingly powerful AI.", 0.0),
        ],
    },
    {
        "id": "scene-03",
        "window": (18.0, 32.0),
        "offset": 18.35,
        "speed": 1.0,  # energetic, building intensity
        "segments": [
            ("Imagine machines designing new technology,", 0.12),
            ("running entire industries,", 0.1),
            ("solving complex problems,", 0.1),
            ("and performing tasks that once required thousands of human workers.", 0.0),
        ],
    },
    {
        "id": "scene-04",
        "window": (32.0, 47.0),
        "offset": 32.4,
        "speed": 0.88,  # slow, suspenseful, unsettling
        "segments": [
            ("But what if AI becomes so advanced that humans struggle to understand its decisions?", 0.75),
            ("What if we create an intelligence that becomes difficult to control?", 0.0),
        ],
    },
    {
        "id": "scene-05",
        "window": (47.0, 60.0),
        "offset": 47.1,
        "speed": 0.94,  # deep, emotional, powerful
        "segments": [
            ("Will artificial intelligence become humanity's greatest invention...", 0.32),
            ("or change our place in the world forever?", 0.55),
            ("One question remains...", 0.38),
            ("who will control the future?", 0.0),
        ],
    },
]

# Words shown in yellow in the subtitles (matched case-insensitively, punctuation stripped)
HIGHLIGHT = {
    "ai", "xai", "elon", "musk", "humans", "human", "intelligence", "control",
    "future", "smarter", "machines", "humanity's",
}

STRESS = re.compile(r"[ˈˌ]")
PUNCT_PH = set(".,!?;:…—-\"'()")


def strip_ph(s: str) -> str:
    return "".join(c for c in STRESS.sub("", s) if c not in PUNCT_PH and c != " ")


def phoneme_groups(timings):
    """Split Kokoro phoneme timings into space-separated groups (start, end, phonemes)."""
    groups, cur = [], []
    for t in timings:
        if t.phoneme == " ":
            if cur:
                groups.append(cur)
            cur = []
        else:
            cur.append(t)
    if cur:
        groups.append(cur)
    out = []
    for g in groups:
        sounding = [t for t in g if t.phoneme not in PUNCT_PH]
        if not sounding:
            continue
        out.append({
            "ph": strip_ph("".join(t.phoneme for t in sounding)),
            "start": sounding[0].start,
            "end": sounding[-1].end,
        })
    return out


def align_words(words, word_ph, groups):
    """DP alignment of display words to phoneme groups.

    espeak sometimes merges words ("of the" -> one group) or splits one word
    ("xAI" -> two groups). Each step matches k words <-> 1 group or
    1 word <-> k groups, minimizing phoneme-length mismatch.
    """
    n, m = len(words), len(groups)
    INF = float("inf")
    cost = [[INF] * (m + 1) for _ in range(n + 1)]
    back = [[None] * (m + 1) for _ in range(n + 1)]
    cost[0][0] = 0.0
    wl = [max(1, len(p)) for p in word_ph]
    gl = [max(1, len(g["ph"])) for g in groups]
    for i in range(n + 1):
        for j in range(m + 1):
            if cost[i][j] == INF:
                continue
            for k in range(1, 4):  # k words -> 1 group
                if i + k <= n and j + 1 <= m:
                    c = cost[i][j] + abs(sum(wl[i:i + k]) - gl[j]) + (k - 1) * 0.5
                    if c < cost[i + k][j + 1]:
                        cost[i + k][j + 1] = c
                        back[i + k][j + 1] = (i, j, k, 1)
            for k in range(2, 4):  # 1 word -> k groups
                if i + 1 <= n and j + k <= m:
                    c = cost[i][j] + abs(wl[i] - sum(gl[j:j + k])) + (k - 1) * 0.5
                    if c < cost[i + 1][j + k]:
                        cost[i + 1][j + k] = c
                        back[i + 1][j + k] = (i, j, 1, k)
    if cost[n][m] == INF:
        raise RuntimeError("alignment failed")
    spans = [None] * n
    i, j = n, m
    while i > 0 or j > 0:
        pi, pj, kw, kg = back[i][j]
        gs = groups[pj:pj + kg]
        start, end = gs[0]["start"], gs[-1]["end"]
        if kw == 1:
            spans[pi] = (start, end)
        else:
            total = sum(wl[pi:pi + kw])
            t = start
            for w in range(pi, pi + kw):
                d = (end - start) * wl[w] / total
                spans[w] = (t, t + d)
                t += d
        i, j = pi, pj
    return spans


def master(in_path: str, out_path: str) -> None:
    """Broadcast-style voice polish: rumble cut, warmth, presence, gentle
    compression and a very short room. Keeps 24 kHz mono WAV."""
    chain = ",".join([
        "highpass=f=55",
        "equalizer=f=130:t=q:w=1.0:g=2.5",      # chest / depth
        "equalizer=f=320:t=q:w=1.2:g=-1.5",     # de-mud
        "equalizer=f=3200:t=q:w=1.0:g=2.0",     # presence / clarity
        "equalizer=f=7500:t=q:w=1.5:g=-1.5",    # tame sibilance
        "acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2",
        "aecho=0.9:0.25:38|61:0.12|0.07",       # tiny room, not an echo
        "alimiter=limit=0.89:level=false",
    ])
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", in_path, "-af", chain,
         "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le", out_path],
        check=True,
    )


def main() -> None:
    os.makedirs(AUDIO_DIR, exist_ok=True)
    os.makedirs(DATA_DIR, exist_ok=True)

    kokoro = load_kokoro()
    voices = kokoro.get_voices()
    voice = VOICE if VOICE in voices else FALLBACK_VOICE
    if voice not in voices:
        sys.exit(f"Neither {VOICE} nor {FALLBACK_VOICE} found. Available: {voices}")
    print(f"Kokoro voice: {voice}  (lang {LANG})")

    full = np.zeros(int(TOTAL_SECONDS * SR), dtype=np.float32)
    all_words, scene_meta = [], []
    tmpdir = tempfile.mkdtemp()

    for si, sc in enumerate(SCENES):
        parts, words = [], []
        cursor = 0.0
        for text, pause in sc["segments"]:
            # A trailing "..." makes Kokoro stop as if at a full stop (~1 s);
            # speak it as a comma (suspended intonation) and set the pause here.
            spoken = re.sub(r"\.\.\.$", ",", text)
            audio, sr, timings = kokoro.create_timed(
                spoken, voice=voice, speed=sc["speed"], lang=LANG,
                sentence_pause=0.3, clause_pause=0.14,
            )
            assert sr == SR
            groups = phoneme_groups(timings)
            disp = text.split()
            wph = [strip_ph(kokoro.tokenizer.phonemize(w, LANG)) for w in disp]
            spans = align_words(disp, wph, groups)
            for w, (s, e) in zip(disp, spans):
                key = re.sub(r"[^a-z']", "", w.lower())
                words.append({
                    "text": w.replace("...", "…"),
                    "start": round(cursor + s, 3),
                    "end": round(cursor + e, 3),
                    "highlight": key in HIGHLIGHT,
                })
            parts.append(audio.astype(np.float32))
            cursor += len(audio) / SR
            if pause:
                parts.append(np.zeros(int(pause * SR), dtype=np.float32))
                cursor += pause
        # small head/tail room
        audio = np.concatenate([np.zeros(int(0.05 * SR), np.float32), *parts,
                                np.zeros(int(0.25 * SR), np.float32)])
        for w in words:
            w["start"] += 0.05
            w["end"] += 0.05
        peak = float(np.abs(audio).max())
        audio = audio / peak * 0.8 if peak > 0 else audio

        raw = os.path.join(tmpdir, f"{sc['id']}.raw.wav")
        sf.write(raw, audio, SR, subtype="PCM_16")
        out = os.path.join(AUDIO_DIR, f"{sc['id']}.wav")
        master(raw, out)
        processed, _ = sf.read(out, dtype="float32")

        dur = len(processed) / SR
        start = sc["offset"]
        end_speech = start + words[-1]["end"]
        w0, w1 = sc["window"]
        status = "OK" if end_speech <= w1 - 0.1 else "OVERRUNS SCENE"
        print(f"{sc['id']}: speech {words[-1]['end']:.2f}s  file {dur:.2f}s  "
              f"placed {start:.2f}-{end_speech:.2f}s in window {w0}-{w1}s  [{status}]")

        i0 = int(start * SR)
        seg = processed[: max(0, min(len(processed), len(full) - i0))]
        full[i0:i0 + len(seg)] += seg

        for w in words:
            all_words.append({
                **w,
                "start": round(start + w["start"], 3),
                "end": round(start + w["end"], 3),
                "scene": si + 1,
            })
        scene_meta.append({
            "id": sc["id"],
            "file": f"audio/{sc['id']}.wav",
            "offsetSeconds": start,
            "durationSeconds": round(dur, 3),
            "speechEndSeconds": round(end_speech, 3),
            "window": list(sc["window"]),
            "speed": sc["speed"],
            "text": " ".join(t for t, _ in sc["segments"]).replace("...", "…"),
        })

    # Final narration track: exactly 60 s, 24 kHz, peak-safe
    peak = float(np.abs(full).max())
    if peak > 0.95:
        full *= 0.95 / peak
    sf.write(os.path.join(AUDIO_DIR, "narration.wav"), full, SR, subtype="PCM_16")

    with open(os.path.join(DATA_DIR, "narration.json"), "w") as f:
        json.dump({
            "engine": "Kokoro v1.0 (kokoro-v1.0.onnx) via kokoro-onnx",
            "voice": voice,
            "lang": LANG,
            "sampleRate": SR,
            "scenes": scene_meta,
            "words": all_words,
        }, f, indent=1)
    print(f"Wrote {len(all_words)} timed words -> src/data/narration.json")


if __name__ == "__main__":
    main()
