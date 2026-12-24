"""Hindi Kokoro narration for "चिनाकुरी: ज़मीन के नीचे का सच" (VEERBAL LODHI).

usage: tts/.venv/bin/python tts/generate_chinakuri_vo.py [voice_id] [only_chapter_id ...]

Reads   src/chinakuri/data/script.json          (built by scripts/build-chinakuri-script.py)
Writes  public/chinakuri/audio/<chapter>.wav     24 kHz mono, deepened documentary voice
        src/chinakuri/data/voice-manifest.json   chapter starts on the film timeline and sentence timings

Hindi goes through espeak-ng (Kokoro's "hi" phonemiser). espeak drops the danda ।, which would run short
sentences together, so it becomes a full stop first. espeak writes the flap ड़ / ढ़ as "r." / "r.h"; that is
left alone: an ASR test (Whisper, 24 Dec 2026) heard बड़े, छोड़ and पड़े correctly only with espeak's own form,
so Kokoro was evidently trained on it (ɽ, ɾ and r were each misheard).
The voice is deepened slightly after synthesis (rubberband pitch 0.95, about -0.9 semitone) and given a warmer,
bass-forward EQ; nobody's real voice is imitated.
"""
import json
import os
import re
import subprocess
import sys
import tempfile

import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from kokoro_timed import load_kokoro  # noqa: E402

ROOT = os.path.dirname(HERE)
SCRIPT = os.path.join(ROOT, "src", "chinakuri", "data", "script.json")
OUT_DIR = os.path.join(ROOT, "public", "chinakuri", "audio")
MANIFEST = os.path.join(ROOT, "src", "chinakuri", "data", "voice-manifest.json")
SR = 24000
LANG = "hi"
FPS = 30

LEAD = 0.4          # silence at the head of every chapter file
GAP_IN = 0.42       # between sentences of a paragraph
GAP_PARA = 0.85     # between paragraphs
OPEN = 2.6          # atmosphere before the first word
TITLE_GAP = 7.0     # after the hook: the title card
CH_GAP = 4.2        # between chapters: chapter card and a breath
TAIL = 9.0          # after the last line: memorial card and channel name


def phonemes(text: str, tokenizer) -> str:
    t = text.replace("।", ".").replace("…", ",").replace("—", ",")
    ph = tokenizer.phonemize(t, LANG)
    return ph


def polish(in_path: str, out_path: str) -> None:
    chain = ",".join([
        "highpass=f=60",
        "rubberband=pitch=0.95:transients=smooth:detector=soft:window=standard",
        "equalizer=f=105:t=q:w=1.0:g=3.2",
        "equalizer=f=250:t=q:w=1.2:g=0.8",
        "equalizer=f=450:t=q:w=1.4:g=-1.6",
        "equalizer=f=2900:t=q:w=1.0:g=1.6",
        "equalizer=f=8000:t=q:w=1.4:g=-2.0",
        "acompressor=threshold=-21dB:ratio=2.6:attack=8:release=150:makeup=2.2",
        "alimiter=limit=0.89:level=false",
    ])
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", in_path, "-af", chain,
                    "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le", out_path], check=True)


def synth(kokoro, voice: str, text: str, speed: float) -> np.ndarray:
    ph = phonemes(text, kokoro.tokenizer)
    audio, sr = kokoro.create(ph, voice=voice, speed=speed, lang=LANG, is_phonemes=True)
    assert sr == SR
    audio = audio.astype(np.float32)
    nz = np.where(np.abs(audio) > 0.008)[0]
    lead = max(0, (nz[0] if len(nz) else 0) - int(0.02 * SR))
    tail = min(len(audio), (nz[-1] if len(nz) else len(audio)) + int(0.1 * SR))
    audio = audio[lead:tail]
    return audio / (np.abs(audio).max() + 1e-9) * 0.8


def main() -> None:
    voice = sys.argv[1] if len(sys.argv) > 1 else "hm_omega"
    only = set(sys.argv[2:])
    kokoro = load_kokoro()
    if voice not in kokoro.get_voices():
        sys.exit(f"voice {voice!r} not in voices-v1.0.bin")
    script = json.load(open(SCRIPT))
    base = script.get("baseSpeed", 0.9)
    print(f"Kokoro kokoro-v1.0.onnx, voice {voice}, lang {LANG}, base speed {base}")
    os.makedirs(OUT_DIR, exist_ok=True)
    old = {c["id"]: c for c in json.load(open(MANIFEST))["chapters"]} if only and os.path.exists(MANIFEST) else {}

    chapters = []
    for ch in script["chapters"]:
        if only and ch["id"] not in only:
            chapters.append(old[ch["id"]])
            continue
        parts, sentences, t = [], [], LEAD
        for pi, para in enumerate(ch["paragraphs"]):
            for si, s in enumerate(para):
                if parts:
                    gap = GAP_PARA if si == 0 else GAP_IN
                    if sentences[-1]["text"].endswith("?"):
                        gap += 0.35
                    t += gap + s.get("pause", 0.0)
                audio = synth(kokoro, voice, s.get("tts", s["text"]), s.get("speed", base))
                parts.append((t, audio))
                end = t + len(audio) / SR
                sentences.append({"id": s["id"], "text": s["text"], "s": round(t, 3), "e": round(end, 3), "para": pi,
                                  **({"caption": s["caption"]} if "caption" in s else {})})
                t = end
        length = t + 0.5
        buf = np.zeros(int(length * SR), np.float32)
        for start, audio in parts:
            i = int(start * SR)
            buf[i:i + len(audio)] += audio
        tmp = os.path.join(tempfile.mkdtemp(), "raw.wav")
        sf.write(tmp, buf, SR)
        out = os.path.join(OUT_DIR, ch["file"])
        polish(tmp, out)
        length = sf.info(out).duration
        chapters.append({"id": ch["id"], "title": ch["title"], "titleEn": ch["titleEn"],
                         "file": f"chinakuri/audio/{ch['file']}", "duration": round(length, 3), "sentences": sentences})
        print(f"{ch['id']:5s} {length:7.2f}s  {len(sentences)} sentences -> {out}", flush=True)

    # lay the chapters on the film timeline (frame-aligned starts)
    t = OPEN
    for i, c in enumerate(chapters):
        c["start"] = round(round(t * FPS) / FPS, 4)
        t = c["start"] + c["duration"] + (TITLE_GAP if i == 0 else CH_GAP)
    total = chapters[-1]["start"] + chapters[-1]["duration"] + TAIL
    manifest = {"voice": voice, "lang": LANG, "fps": FPS, "open": OPEN, "titleGap": TITLE_GAP, "chapterGap": CH_GAP,
                "tail": TAIL, "total": round(total, 3), "totalFrames": int(round(total * FPS)), "chapters": chapters}
    json.dump(manifest, open(MANIFEST, "w"), ensure_ascii=False, indent=1)
    print(f"film {total:.1f}s = {int(total // 60)}:{int(total % 60):02d}, {manifest['totalFrames']} frames -> {MANIFEST}")


if __name__ == "__main__":
    main()
