"""Kokoro narration for "Could AI Start World War 3?" (10-minute documentary).

usage: tts/.venv/bin/python tts/generate_ww3doc_vo.py [voice_id] [speed]

Reads   src/ww3doc/data/script.json            (approved narration, one entry per sentence)
Writes  public/ww3doc/audio/<chapter>.wav       intro.wav, chapter-01..06.wav, final.wav (24 kHz mono)
        src/ww3doc/data/voice-manifest.json     chapter starts on the 10:00 timeline, sentence +
                                                word timings (these drive every cut in the film)

Each sentence is synthesised on its own so pauses are controlled exactly: short gaps inside a
paragraph, longer ones between paragraphs, extra air after questions and one-line beats.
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
SCRIPT = os.path.join(ROOT, "src", "ww3doc", "data", "script.json")
OUT_DIR = os.path.join(ROOT, "public", "ww3doc", "audio")
MANIFEST = os.path.join(ROOT, "src", "ww3doc", "data", "voice-manifest.json")
SR = 24000
LANG = "en-us"
TOTAL = 600.0
TAIL = 7.0  # after the last line: Earth fades, channel name, final impact
LEAD = 0.35  # silence at the head of every chapter file

GAP_IN = 0.3
GAP_PARA = 0.6


def polish(in_path: str, out_path: str) -> None:
    chain = ",".join([
        "highpass=f=55",
        "equalizer=f=110:t=q:w=1.0:g=2.5",
        "equalizer=f=320:t=q:w=1.2:g=-1.5",
        "equalizer=f=3200:t=q:w=1.0:g=1.8",
        "equalizer=f=7500:t=q:w=1.5:g=-1.5",
        "acompressor=threshold=-20dB:ratio=2.4:attack=8:release=140:makeup=2",
        "alimiter=limit=0.89:level=false",
    ])
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", in_path, "-af", chain,
                    "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le", out_path], check=True)


def synth(kokoro, voice, text, speed):
    spoken = text.replace("A.I.", "AI")
    audio, sr, timings = kokoro.create_timed(spoken, voice=voice, speed=speed, lang=LANG,
                                             sentence_pause=0.25, clause_pause=0.14)
    assert sr == SR
    audio = audio.astype(np.float32)
    nz = np.where(np.abs(audio) > 0.008)[0]
    lead = max(0, (nz[0] if len(nz) else 0) - int(0.02 * SR))
    tail = min(len(audio), (nz[-1] if len(nz) else len(audio)) + int(0.08 * SR))
    audio = audio[lead:tail]
    audio = audio / (np.abs(audio).max() + 1e-9) * 0.8
    shift = lead / SR
    groups = phoneme_groups(timings)
    disp = text.split()
    wph = [strip_ph(kokoro.tokenizer.phonemize(w.replace("A.I.", "AI"), LANG)) for w in disp]
    spans = align_words(disp, wph, groups)
    words = [{"w": w, "s": round(a - shift, 3), "e": round(b - shift, 3)} for w, (a, b) in zip(disp, spans)]
    return audio, words


def main() -> None:
    voice = sys.argv[1] if len(sys.argv) > 1 else "am_michael"
    speed = float(sys.argv[2]) if len(sys.argv) > 2 else 0.94
    kokoro = load_kokoro()
    if voice not in kokoro.get_voices():
        sys.exit(f"voice {voice!r} not in voices-v1.0.bin; available: {kokoro.get_voices()}")
    print(f"Kokoro model kokoro-v1.0.onnx, voice {voice} (verified), lang {LANG}, speed {speed}")
    script = json.load(open(SCRIPT))
    os.makedirs(OUT_DIR, exist_ok=True)
    chapters = []
    for ch in script["chapters"]:
        sentences = []
        if "fixed" in ch:
            length = ch["length"]
            buf = np.zeros(int(length * SR), np.float32)
            for s in ch["fixed"]:
                audio, words = synth(kokoro, voice, s.get("tts", s["text"]), speed * 0.96)
                i = int(s["at"] * SR)
                buf[i:i + len(audio)] += audio[: len(buf) - i]
                end = s["at"] + len(audio) / SR
                sentences.append({"id": s["id"], "text": s["text"], "s": s["at"], "e": round(end, 3),
                                  "words": [{**w, "s": round(w["s"] + s["at"], 3), "e": round(w["e"] + s["at"], 3)} for w in words]})
        else:
            parts = []
            t = LEAD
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
                    audio, words = synth(kokoro, voice, text, speed)
                    if len(text.split()) == len(s["text"].split()):
                        disp_words = [{**w, "w": dw} for w, dw in zip(words, s["text"].split())]
                    else:
                        disp_words = words
                    parts.append((t, audio))
                    end = t + len(audio) / SR
                    sentences.append({"id": s["id"], "text": s["text"], "s": round(t, 3), "e": round(end, 3),
                                      **({"caption": s["caption"]} if "caption" in s else {}),
                                      "para": pi,
                                      "words": [{**w, "s": round(w["s"] + t, 3), "e": round(w["e"] + t, 3)} for w in disp_words]})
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
        chapters.append({"id": ch["id"], "title": ch["title"], "file": f"ww3doc/audio/{ch['file']}",
                         "duration": round(length, 3), "sentences": sentences})
        print(f"{ch['id']:6s} {length:7.2f}s  {len(sentences)} sentences  -> {out}")

    # lay chapters on the 10:00 timeline: intro at 0, equal transition gaps, fixed tail
    vo_total = sum(c["duration"] for c in chapters)
    gaps = len(chapters) - 1
    gap = (TOTAL - TAIL - vo_total) / gaps
    print(f"narration {vo_total:.1f}s, transition gap {gap:.2f}s x {gaps}, tail {TAIL}s")
    if gap < 0.8:
        print("WARNING: narration too long for 10:00 — raise speed")
    if gap > 6:
        print("WARNING: narration short — lower speed")
    t = 0.0
    for i, c in enumerate(chapters):
        c["start"] = round(t, 3)
        t += c["duration"] + (gap if i < gaps else 0)
    manifest = {"voice": voice, "model": "kokoro-v1.0.onnx", "voices": "voices-v1.0.bin", "lang": LANG,
                "speed": speed, "sampleRate": SR, "total": TOTAL, "transitionGap": round(gap, 3),
                "chapters": chapters}
    json.dump(manifest, open(MANIFEST, "w"), indent=1)
    print("wrote", MANIFEST)


if __name__ == "__main__":
    main()
