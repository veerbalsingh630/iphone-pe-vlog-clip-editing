"""Cut three vertical YouTube Shorts out of the finished documentary.

usage: python3 scripts/build-shorts.py            (then render WW3Short-1..3 with Remotion)

For each Short this script
  1. re-renders the first seconds of each chapter piece with the chapter tag hidden
     (the Short shows its own title instead), using WW3Doc-Full and the hideChapterTags prop
  2. cuts the pieces out of dist/the-unknown-era-ai-world-war-3.mp4 frame-accurately, lays the clean
     frames over them, joins them, adds the film's own end-title card as an outro, and writes
       public/ww3shorts/<id>-fg.mp4   1920x1080, picture + mastered audio
       public/ww3shorts/<id>-bg.mp4   270x480, blurred and darkened, used as the vertical background
  3. writes src/ww3shorts/shorts.json: duration, titles and word-by-word captions taken from
     src/ww3doc/data/voice-manifest.json, all in Short frames
"""
import json
import os
import re
import subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MASTER = os.path.join(ROOT, "dist", "the-unknown-era-ai-world-war-3.mp4")
PUB = os.path.join(ROOT, "public", "ww3shorts")
TMP = os.path.join(ROOT, "out", "shorts")
BROWSER = os.environ.get("REMOTION_BROWSER", "/opt/pw-browsers/chromium_headless_shell")
FPS = 30
HEAD = 150          # frames re-rendered without the chapter tag at the start of a chapter piece
OUTRO = (17787, 17862)  # the film's end-title card, after the last word (2.5 s)
MAX_CHARS = 18      # one caption line
FUNCTION = {"a", "an", "the", "of", "to", "in", "on", "and", "or", "but", "for", "with", "by", "at", "from", "that", "when", "where", "is", "are", "can", "could", "may", "its", "their", "his", "her", "be", "as", "into", "than"}

# pieces are [first frame, end frame) on the film's timeline; `tag` marks a piece that opens a chapter
SHORTS = [
    {
        "id": "1",
        "slug": "ai-mistake-world-war-3",
        "title": ["COULD ONE AI MISTAKE", "START WORLD WAR 3?"],
        "accent": ["AI", "MISTAKE"],
        "youtube": "Could One AI Mistake Start World War 3?",
        "pieces": [(0, 400, False), (2779, 5160, True)],
    },
    {
        "id": "2",
        "slug": "fake-video-world-war-3",
        "title": ["COULD ONE FAKE VIDEO", "START WORLD WAR 3?"],
        "accent": ["FAKE", "VIDEO"],
        "badge": "HYPOTHETICAL SCENARIO · FICTIONAL COUNTRIES",
        "youtube": "Could One Fake Video Start World War 3?",
        "pieces": [(5214, 7704, True)],
    },
    {
        "id": "3",
        "slug": "ai-nuclear-weapons",
        "title": ["WHAT HAPPENS WHEN AI", "MEETS NUCLEAR WEAPONS?"],
        "accent": ["NUCLEAR", "WEAPONS?"],
        "youtube": "What Happens When AI Meets Nuclear Weapons?",
        "pieces": [(7751, 10522, True)],
    },
]


def run(cmd):
    print("+", " ".join(cmd) if len(" ".join(cmd)) < 300 else " ".join(cmd)[:300] + " …")
    subprocess.run(cmd, check=True, cwd=ROOT)


def render_head(a):
    """frames [a, a+HEAD) of the film with chapter tags hidden, picture only"""
    out = os.path.join(TMP, f"head-{a}.mp4")
    if not os.path.exists(out):
        run(["npx", "remotion", "render", "WW3Doc-Full", out, f"--frames={a}-{a + HEAD - 1}",
             '--props={"hideChapterTags":true}', "--muted", "--codec=h264", "--crf=10",
             "--concurrency=4", f"--browser-executable={BROWSER}", "--log=error"])
    return out


def build_video(sh):
    pieces = sh["pieces"] + [(OUTRO[0], OUTRO[1], False)]
    args, filt, labels = [], [], []
    k = 0
    for i, (a, b, tag) in enumerate(pieces):
        dur = (b - a) / FPS
        args += ["-ss", f"{a / FPS:.6f}", "-t", f"{dur:.6f}", "-i", MASTER]
        vi = k
        k += 1
        v = f"[{vi}:v]setpts=PTS-STARTPTS,fps={FPS},trim=end_frame={b - a}[v{i}a]"
        if tag:
            args += ["-i", render_head(a)]
            v += f";[{k}:v]setpts=PTS-STARTPTS[h{i}];[v{i}a][h{i}]overlay=eof_action=pass[v{i}]"
            k += 1
        else:
            v += f";[v{i}a]null[v{i}]"
        is_outro = i == len(pieces) - 1
        fin = 0.25 if is_outro else 0.03
        fout = 0.9 if is_outro else 0.12
        filt.append(v)
        filt.append(f"[{vi}:a]asetpts=PTS-STARTPTS,atrim=end={dur:.6f},apad=whole_dur={dur:.6f},afade=t=in:d={fin},afade=t=out:st={dur - fout:.4f}:d={fout}[a{i}]")
        labels.append(f"[v{i}][a{i}]")
    filt.append("".join(labels) + f"concat=n={len(pieces)}:v=1:a=1[v][a]")
    fg = os.path.join(PUB, f"{sh['id']}-fg.mp4")
    run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", *args, "-filter_complex", ";".join(filt),
         "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-crf", "12", "-preset", "medium", "-pix_fmt", "yuv420p",
         "-c:a", "aac", "-b:a", "320k", "-ar", "48000", "-movflags", "+faststart", fg])
    bg = os.path.join(PUB, f"{sh['id']}-bg.mp4")
    run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", fg, "-an", "-vf",
         "scale=-2:480,crop=270:480,boxblur=8:2,eq=brightness=-0.18:saturation=1.15",
         "-c:v", "libx264", "-crf", "20", "-preset", "medium", "-pix_fmt", "yuv420p", bg])
    total = sum(b - a for a, b, _ in pieces)
    return total, total - (OUTRO[1] - OUTRO[0])


def clean(w):
    w = w.strip().strip('"“”')
    w = re.sub(r"[.,;:…]+$", "", w)
    w = re.sub(r"\.\.\.$", "", w)
    return w.upper()


def captions(sh, manifest):
    """word list in Short frames, grouped into 1-3 word chunks that break at punctuation and pauses"""
    words = []
    for ch in manifest["chapters"]:
        for s in ch["sentences"]:
            for w in s["words"]:
                words.append((ch["start"] + w["s"], ch["start"] + w["e"], w["w"]))
    out, dst = [], 0
    for a, b, _ in sh["pieces"]:
        for s, e, w in words:
            fs, fe = s * FPS, e * FPS
            if fs >= a and fe <= b + 2:
                out.append({"w": clean(w), "raw": w, "s": round(dst + fs - a), "e": round(dst + fe - a)})
        dst += b - a
    # show years and initials the way they are written, not the way they are spoken
    merged = []
    for w in out:
        if merged and merged[-1]["w"] == "TWENTY" and w["w"] in ("TWENTY-FIVE", "TWENTY-SIX"):
            merged[-1] = {"w": "2025" if w["w"] == "TWENTY-FIVE" else "2026", "raw": w["raw"], "s": merged[-1]["s"], "e": w["e"]}
            continue
        if w["w"] == "A.I":
            w = {**w, "w": "AI"}
        merged.append(w)
    out = merged
    # phrases end at punctuation or a pause; each phrase is split into one-line chunks by a small DP that
    # prefers full chunks, never ends a chunk on a function word, never splits a run of Capitalised words
    # (World War Three) and avoids lone short words
    phrases, cur = [], []
    for i, w in enumerate(out):
        cur.append(w)
        nxt = out[i + 1] if i + 1 < len(out) else None
        if nxt is None or re.search(r"[.,;:?!…]$", w["raw"]) or nxt["s"] - w["e"] > 9:
            phrases.append(cur)
            cur = []
    chunks = []
    for ph in phrases:
        n = len(ph)
        best = [0.0] + [1e9] * n
        back = [0] * (n + 1)
        for i in range(1, n + 1):
            for j in range(max(0, i - 4), i):
                c = ph[j:i]
                chars = sum(len(x["w"]) for x in c) + len(c) - 1
                if chars > MAX_CHARS and len(c) > 1:
                    continue
                cost = 10 + (MAX_CHARS - chars) ** 2 * 0.15
                if len(c) == 1 and len(c[0]["w"]) < 7 and n > 1:
                    cost += 30
                if i < n and c[-1]["w"].lower() in FUNCTION:
                    cost += 60
                if i < n and c[-1]["raw"][:1].isupper() and ph[i]["raw"][:1].isupper() and j + len(c) - 1 > 0:
                    cost += 120
                if best[j] + cost < best[i]:
                    best[i], back[i] = best[j] + cost, j
        cuts, i = [], n
        while i > 0:
            cuts.append((back[i], i))
            i = back[i]
        for j, i in reversed(cuts):
            chunks.append(ph[j:i])
    res = []
    for i, c in enumerate(chunks):
        end = c[-1]["e"] + 8
        if i + 1 < len(chunks):
            nxt = chunks[i + 1][0]["s"]
            end = nxt if nxt - c[-1]["e"] < 18 else min(end, nxt)
        res.append({"from": c[0]["s"], "to": end, "words": [{"w": x["w"], "s": x["s"], "e": x["e"]} for x in c]})
    return res


def main():
    os.makedirs(PUB, exist_ok=True)
    os.makedirs(TMP, exist_ok=True)
    manifest = json.load(open(os.path.join(ROOT, "src", "ww3doc", "data", "voice-manifest.json")))
    data = []
    import sys
    for sh in SHORTS:
        if "--captions-only" in sys.argv:
            total = sum(b - a for a, b, _ in sh["pieces"]) + OUTRO[1] - OUTRO[0]
            outro_from = total - (OUTRO[1] - OUTRO[0])
        else:
            total, outro_from = build_video(sh)
        data.append({
            "id": sh["id"], "slug": sh["slug"], "youtube": sh["youtube"], "title": sh["title"],
            "accent": sh["accent"], "badge": sh.get("badge"), "duration": total, "outroFrom": outro_from,
            "fg": f"ww3shorts/{sh['id']}-fg.mp4", "bg": f"ww3shorts/{sh['id']}-bg.mp4",
            "chunks": captions(sh, manifest),
        })
        print(f"short {sh['id']}: {total} frames = {total / FPS:.1f} s, {len(data[-1]['chunks'])} caption chunks")
    os.makedirs(os.path.join(ROOT, "src", "ww3shorts"), exist_ok=True)
    json.dump({"fps": FPS, "shorts": data}, open(os.path.join(ROOT, "src", "ww3shorts", "shorts.json"), "w"), indent=1)


if __name__ == "__main__":
    main()
