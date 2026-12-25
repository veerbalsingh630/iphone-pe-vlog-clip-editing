"""Lay out narration recorded or generated elsewhere (one audio file per sentence) on the Chinakuri timeline.

usage: python3 tts/ingest_chinakuri_voice.py <dir with h1.mp3, h2.mp3 ...> [--tempo 1.2] [--voice NAME] [--gap 0.85]

Every sentence id in src/chinakuri/data/script.json needs a file named <id>.mp3 / .wav / .m4a in the folder.
Each file is trimmed of silence at both ends, sped up by --tempo without changing the pitch (rubberband),
then placed with the same pauses as the Kokoro narration (scaled by --gap), polished with a gentle
documentary EQ and written over public/chinakuri/audio/<chapter>.wav and src/chinakuri/data/voice-manifest.json,
in the same format generate_chinakuri_vo.py writes, so the scenes, captions and sound design follow the new timing.
"""
import argparse
import json
import os
import subprocess
import tempfile

import numpy as np
import soundfile as sf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRIPT = os.path.join(ROOT, "src", "chinakuri", "data", "script.json")
OUT_DIR = os.path.join(ROOT, "public", "chinakuri", "audio")
MANIFEST = os.path.join(ROOT, "src", "chinakuri", "data", "voice-manifest.json")
SR = 24000
FPS = 30

# the same layout as generate_chinakuri_vo.py
LEAD, GAP_IN, GAP_PARA, Q_EXTRA = 0.4, 0.42, 0.85, 0.35
OPEN, TITLE_GAP, CH_GAP, TAIL = 2.6, 7.0, 4.2, 9.0


def load(path: str, tempo: float) -> np.ndarray:
    """decode to 24 kHz mono, speed up (pitch kept), trim silence, normalise"""
    af = ["highpass=f=50"]
    if abs(tempo - 1) > 1e-3:
        af.append(f"rubberband=tempo={tempo}:transients=smooth:detector=soft:window=standard")
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", path, "-af", ",".join(af), "-ar", str(SR), "-ac", "1",
                          "-f", "f32le", "-"], check=True, capture_output=True).stdout
    a = np.frombuffer(raw, np.float32).copy()
    peak = np.abs(a).max() + 1e-9
    nz = np.where(np.abs(a) > peak * 0.03)[0]
    lead = max(0, (nz[0] if len(nz) else 0) - int(0.03 * SR))
    tail = min(len(a), (nz[-1] if len(nz) else len(a)) + int(0.12 * SR))
    a = a[lead:tail]
    f = min(len(a) // 4, int(0.008 * SR))  # short fades so a cut never clicks
    if f > 0:
        a[:f] *= np.linspace(0, 1, f)
        a[-f:] *= np.linspace(1, 0, f)
    return a / (np.abs(a).max() + 1e-9) * 0.8


def polish(in_path: str, out_path: str) -> None:
    chain = ",".join([
        "highpass=f=60",
        "equalizer=f=110:t=q:w=1.0:g=1.5",
        "equalizer=f=420:t=q:w=1.4:g=-1.2",
        "equalizer=f=3000:t=q:w=1.0:g=1.0",
        "acompressor=threshold=-21dB:ratio=2.2:attack=8:release=150:makeup=1.8",
        "alimiter=limit=0.89:level=false",
    ])
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", in_path, "-af", chain,
                    "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le", out_path], check=True)


def find(src: str, sid: str) -> str:
    for ext in (".mp3", ".wav", ".m4a", ".flac", ".ogg"):
        p = os.path.join(src, sid + ext)
        if os.path.exists(p):
            return p
    raise SystemExit(f"missing audio for sentence {sid} in {src}")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("src")
    ap.add_argument("--tempo", type=float, default=1.0)
    ap.add_argument("--voice", default="external")
    ap.add_argument("--gap", type=float, default=1.0, help="scale for the pauses between sentences")
    args = ap.parse_args()
    script = json.load(open(SCRIPT))
    os.makedirs(OUT_DIR, exist_ok=True)
    chapters = []
    for ch in script["chapters"]:
        parts, sentences, t = [], [], LEAD
        for pi, para in enumerate(ch["paragraphs"]):
            for si, s in enumerate(para):
                if parts:
                    gap = GAP_PARA if si == 0 else GAP_IN
                    if sentences[-1]["text"].endswith("?"):
                        gap += Q_EXTRA
                    t += gap * args.gap + s.get("pause", 0.0)
                audio = load(find(args.src, s["id"]), args.tempo)
                parts.append((t, audio))
                end = t + len(audio) / SR
                sentences.append({"id": s["id"], "text": s["text"], "s": round(t, 3), "e": round(end, 3), "para": pi,
                                  **({"caption": s["caption"]} if "caption" in s else {})})
                t = end
        buf = np.zeros(int((t + 0.5) * SR), np.float32)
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

    t = OPEN
    for i, c in enumerate(chapters):
        c["start"] = round(round(t * FPS) / FPS, 4)
        t = c["start"] + c["duration"] + (TITLE_GAP if i == 0 else CH_GAP)
    total = chapters[-1]["start"] + chapters[-1]["duration"] + TAIL
    manifest = {"voice": args.voice, "tempo": args.tempo, "fps": FPS, "open": OPEN, "titleGap": TITLE_GAP,
                "chapterGap": CH_GAP, "tail": TAIL, "total": round(total, 3), "totalFrames": int(round(total * FPS)),
                "chapters": chapters}
    json.dump(manifest, open(MANIFEST, "w"), ensure_ascii=False, indent=1)
    print(f"film {total:.1f}s = {int(total // 60)}:{int(total % 60):02d}, {manifest['totalFrames']} frames -> {MANIFEST}")


if __name__ == "__main__":
    main()
