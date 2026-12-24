"""Kokoro narration for "America vs China: The Secret War for AI Supremacy".

usage: tts/.venv/bin/python tts/generate_aiwar_vo.py [voice_id] [speed]

Reads   src/aiwar/data/script.json         narration, one entry per sentence (built by scripts/build-aiwar-script.py)
Writes  public/aiwar/audio/<chapter>.wav    24 kHz mono, same voice treatment as the earlier documentaries
        src/aiwar/data/voice-manifest.json  chapter starts plus sentence and word timings (they drive every cut)

Chapters are laid end to end: each starts GAP seconds after the previous chapter's last word, and the
film ends TAIL seconds after the final line (question card + logo).
"""
import json
import os
import sys
import tempfile

import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from kokoro_timed import load_kokoro  # noqa: E402
from generate_ww3doc_vo import GAP_IN, GAP_PARA, LANG, SR, polish, synth  # noqa: E402

ROOT = os.path.dirname(HERE)
SCRIPT = os.path.join(ROOT, "src", "aiwar", "data", "script.json")
OUT_DIR = os.path.join(ROOT, "public", "aiwar", "audio")
MANIFEST = os.path.join(ROOT, "src", "aiwar", "data", "voice-manifest.json")
LEAD = 1.1   # chapter card breathes before the first word
GAP = 1.4    # air after a chapter's last word before the next chapter starts
TAIL = 10.0  # final question card + logo


def main() -> None:
    voice = sys.argv[1] if len(sys.argv) > 1 else "am_michael"
    speed = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0
    kokoro = load_kokoro()
    if voice not in kokoro.get_voices():
        sys.exit(f"voice {voice!r} not in voices-v1.0.bin; available: {kokoro.get_voices()}")
    print(f"Kokoro model kokoro-v1.0.onnx, voice {voice} (verified), lang {LANG}, speed {speed}")
    script = json.load(open(SCRIPT))
    os.makedirs(OUT_DIR, exist_ok=True)
    chapters = []
    start = 0.0
    for ci, ch in enumerate(script["chapters"]):
        ch["start"] = round(start, 2)
        if ci == 0:
            ch.setdefault("lead", 1.4)
        sp = ch.get("speed", speed)
        sentences, parts = [], []
        t = ch.get("lead", LEAD)
        for pi, para in enumerate(ch["paragraphs"]):
            for si, s in enumerate(para):
                if parts:
                    gap = GAP_PARA if si == 0 else GAP_IN
                    prev = sentences[-1]["text"]
                    if prev.endswith("?"):
                        gap += 0.3
                    if si == 0 and len(prev.split()) <= 7 and len(para) == 1:
                        gap += 0.12
                    t += gap
                text = s.get("tts", s["text"])
                audio, words = synth(kokoro, voice, text, sp)
                if len(text.split()) == len(s["text"].split()):
                    disp = [{**w, "w": dw} for w, dw in zip(words, s["text"].split())]
                else:
                    disp = words
                parts.append((t, audio))
                end = t + len(audio) / SR
                sentences.append({"id": s["id"], "text": s["text"], "s": round(t, 3), "e": round(end, 3),
                                  **({"caption": s["caption"]} if "caption" in s else {}), "para": pi,
                                  "words": [{**w, "s": round(w["s"] + t, 3), "e": round(w["e"] + t, 3)} for w in disp]})
                t = end
        length = t + 0.45
        buf = np.zeros(int(length * SR), np.float32)
        for start, audio in parts:
            i = int(start * SR)
            buf[i:i + len(audio)] += audio
        tmp = os.path.join(tempfile.mkdtemp(), "raw.wav")
        sf.write(tmp, buf, SR)
        out = os.path.join(OUT_DIR, ch["file"])
        polish(tmp, out)
        print(f"{ch['id']:6s} starts {ch['start']:7.2f}s  narration {t:6.2f}s  "
              f"{sum(len(x['text'].split()) for x in sentences)} words")
        chapters.append({"id": ch["id"], "title": ch["title"], "file": f"aiwar/audio/{ch['file']}",
                         "duration": round(length, 3), "start": ch["start"], "sentences": sentences})
        start = ch["start"] + t + GAP
    last = chapters[-1]
    total = round(last["start"] + last["sentences"][-1]["e"] + TAIL, 1)
    print(f"total {total:.1f}s = {int(total // 60)}:{total % 60:04.1f}")
    manifest = {"voice": voice, "model": "kokoro-v1.0.onnx", "voices": "voices-v1.0.bin", "lang": LANG,
                "speed": speed, "sampleRate": SR, "total": total, "chapters": chapters}
    json.dump(manifest, open(MANIFEST, "w"), indent=1)
    print("wrote", MANIFEST)


if __name__ == "__main__":
    main()
