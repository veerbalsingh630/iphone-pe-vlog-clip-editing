"""Kokoro narration for "Jensen Huang, Elon Musk & Trump: The Battle for AI Supremacy" (7:00 documentary).

usage: tts/.venv/bin/python tts/generate_aidoc_vo.py [voice_id] [speed]

Reads   src/aidoc/data/script.json         narration, one entry per sentence; every chapter has a fixed start
Writes  public/aidoc/audio/<chapter>.wav    24 kHz mono, same voice treatment as the WW3 documentary
        src/aidoc/data/voice-manifest.json  chapter starts plus sentence and word timings (they drive every cut)

Unlike the 10-minute film, chapters are not spread evenly: each one starts at the time the brief sets
(0:00, 0:40, 1:50, 3:00, 4:10, 5:20, 6:30). The script reports how much room each chapter has left.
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
SCRIPT = os.path.join(ROOT, "src", "aidoc", "data", "script.json")
OUT_DIR = os.path.join(ROOT, "public", "aidoc", "audio")
MANIFEST = os.path.join(ROOT, "src", "aidoc", "data", "voice-manifest.json")
LEAD = 0.35
ROOM = 1.2  # seconds of air wanted between a chapter's last word and the next chapter


def main() -> None:
    voice = sys.argv[1] if len(sys.argv) > 1 else "am_michael"
    speed = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0
    only = set(sys.argv[3].split(",")) if len(sys.argv) > 3 else None
    kokoro = load_kokoro()
    if voice not in kokoro.get_voices():
        sys.exit(f"voice {voice!r} not in voices-v1.0.bin; available: {kokoro.get_voices()}")
    print(f"Kokoro model kokoro-v1.0.onnx, voice {voice} (verified), lang {LANG}, speed {speed}")
    script = json.load(open(SCRIPT))
    os.makedirs(OUT_DIR, exist_ok=True)
    old = {}
    if only and os.path.exists(MANIFEST):
        old = {c["id"]: c for c in json.load(open(MANIFEST))["chapters"]}
    chapters = []
    starts = [c["start"] for c in script["chapters"]] + [script["total"]]
    for ci, ch in enumerate(script["chapters"]):
        if only and ch["id"] not in only and ch["id"] in old:
            chapters.append(old[ch["id"]])
            continue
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
        window = starts[ci + 1] - ch["start"]
        room = window - t
        flag = "" if room >= ROOM else "   <-- TOO LONG"
        print(f"{ch['id']:6s} narration ends {t:6.2f}s of a {window:5.1f}s window, room {room:5.2f}s, "
              f"{sum(len(x['text'].split()) for x in sentences)} words{flag}")
        chapters.append({"id": ch["id"], "title": ch["title"], "file": f"aidoc/audio/{ch['file']}",
                         "duration": round(length, 3), "start": ch["start"], "sentences": sentences})
    manifest = {"voice": voice, "model": "kokoro-v1.0.onnx", "voices": "voices-v1.0.bin", "lang": LANG,
                "speed": speed, "sampleRate": SR, "total": script["total"], "chapters": chapters}
    json.dump(manifest, open(MANIFEST, "w"), indent=1)
    print("wrote", MANIFEST)


if __name__ == "__main__":
    main()
