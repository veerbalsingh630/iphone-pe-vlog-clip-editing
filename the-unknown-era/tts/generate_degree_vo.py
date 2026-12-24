"""Kokoro narration for "What If Your College Degree Becomes WORTHLESS Tomorrow? | Elon Musk".

usage: tts/.venv/bin/python tts/generate_degree_vo.py [voice_id] [speed]

Reads   src/degree/data/script.json         narration (built by scripts/build-degree-script.py)
Writes  public/degree/audio/<chapter>.wav    24 kHz mono, same voice treatment as the earlier documentaries
        src/degree/data/voice-manifest.json  chapter starts plus sentence and word timings (they drive every cut)

Pacing for suspense and comedy: each sentence may carry its own `speed` (slower for suspense, a touch quicker for a
punchline) and `pause` (a held beat before it). Chapters start on their brief timestamps (`target`) when the previous
chapter has finished, and the film is pinned to RUNTIME seconds exactly: whatever remains after the last line is the
end card.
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
SCRIPT = os.path.join(ROOT, "src", "degree", "data", "script.json")
OUT_DIR = os.path.join(ROOT, "public", "degree", "audio")
MANIFEST = os.path.join(ROOT, "src", "degree", "data", "voice-manifest.json")
LEAD = 1.0      # chapter card breathes before the first word
MIN_GAP = 1.0   # at least this much air between chapters
RUNTIME = 643.0  # 10:43, the brief's exact length


def main() -> None:
    voice = sys.argv[1] if len(sys.argv) > 1 else "am_michael"
    speed = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0
    kokoro = load_kokoro()
    if voice not in kokoro.get_voices():
        sys.exit(f"voice {voice!r} not in voices-v1.0.bin")
    print(f"Kokoro model kokoro-v1.0.onnx, voice {voice} (verified), lang {LANG}, base speed {speed}")
    script = json.load(open(SCRIPT))
    os.makedirs(OUT_DIR, exist_ok=True)
    chapters = []
    prev_end = -MIN_GAP
    for ci, ch in enumerate(script["chapters"]):
        start = max(ch["target"], prev_end + MIN_GAP)
        sentences, parts = [], []
        t = 2.6 if ci == 0 else LEAD  # the film opens on black and a heartbeat
        for pi, para in enumerate(ch["paragraphs"]):
            for si, s in enumerate(para):
                if parts:
                    gap = GAP_PARA if si == 0 else GAP_IN
                    if sentences[-1]["text"].endswith("?"):
                        gap += 0.3
                    t += gap
                t += s.get("pause", 0)
                text = s.get("tts", s["text"])
                audio, words = synth(kokoro, voice, text, speed * s.get("speed", 1.0))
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
        for at, audio in parts:
            i = int(at * SR)
            buf[i:i + len(audio)] += audio
        tmp = os.path.join(tempfile.mkdtemp(), "raw.wav")
        sf.write(tmp, buf, SR)
        polish(tmp, os.path.join(OUT_DIR, ch["file"]))
        late = start - ch["target"]
        nxt = script["chapters"][ci + 1]["target"] if ci + 1 < len(script["chapters"]) else RUNTIME - 6
        slack = nxt - (start + t)
        print(f"{ch['id']:6s} target {ch['target']:6.1f}  starts {start:6.2f} ({'+' if late >= 0 else ''}{late:.1f})  "
              f"narration {t:6.2f}s  {sum(len(x['text'].split()) for x in sentences):3d} words  slack to next {slack:+.1f}s")
        chapters.append({"id": ch["id"], "title": ch["title"], "file": f"degree/audio/{ch['file']}",
                         "duration": round(length, 3), "start": round(start, 3), "sentences": sentences})
        prev_end = start + t
    tail = RUNTIME - prev_end
    print(f"last word at {prev_end:.2f}s, end card {tail:.2f}s, total {RUNTIME:.1f}s = {int(RUNTIME // 60)}:{RUNTIME % 60:04.1f}")
    if tail < 5:
        print("WARNING: end card shorter than 5 s: trim the script or raise the speed")
    manifest = {"voice": voice, "model": "kokoro-v1.0.onnx", "voices": "voices-v1.0.bin", "lang": LANG, "speed": speed,
                "sampleRate": SR, "total": RUNTIME, "lastWord": round(prev_end, 3), "chapters": chapters}
    json.dump(manifest, open(MANIFEST, "w"), indent=1)
    print("wrote", MANIFEST)


if __name__ == "__main__":
    main()
