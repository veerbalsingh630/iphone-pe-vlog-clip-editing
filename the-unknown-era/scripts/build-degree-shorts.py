"""Cut three vertical YouTube Shorts out of "What If Your College Degree Becomes WORTHLESS Tomorrow?".

usage: python3 scripts/build-degree-shorts.py   (then render Degree-Short-1..3 from src/degree/entry.tsx)

Same method as scripts/build-shorts.py (the WW3 Shorts). For each Short this script
  1. re-renders the first 5 s of a piece that opens a chapter with the chapter tag hidden (the Short shows its own title)
  2. cuts the pieces out of dist/the-unknown-era-degree-worthless.mp4 frame-accurately, lays the clean frames over them,
     joins them, adds the film's end card as an outro, and writes
       public/degreeshorts/<id>-fg.mp4   1920x1080, picture + mastered audio
       public/degreeshorts/<id>-bg.mp4   270x480, blurred and darkened, used as the vertical background
  3. writes src/degreeshorts/shorts.json: duration, titles and word-by-word captions from the Kokoro word timings
"""
import json
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
import importlib.util

_spec = importlib.util.spec_from_file_location("ww3shorts", os.path.join(ROOT, "scripts", "build-shorts.py"))
ww3 = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(ww3)

MASTER = os.path.join(ROOT, "dist", "the-unknown-era-degree-worthless.mp4")
PUB = os.path.join(ROOT, "public", "degreeshorts")
TMP = os.path.join(ROOT, "out", "degree-shorts")
ENTRY = "src/degree/entry.tsx"
BROWSER = ww3.BROWSER
FPS = 30
HEAD = 150
OUTRO = (19063, 19138)  # the film's end card ("YOUR DEGREE. YOUR CHOICE."), 2.5 s

# pieces are [first frame, end frame) on the film's timeline; True marks a piece that opens on a chapter tag
SHORTS = [
    {
        "id": "1",
        "slug": "elon-musk-college-not-for-learning",
        "title": ["ELON MUSK SAYS", "COLLEGE IS", '"NOT FOR LEARNING"'],
        "accent": ['"NOT', "FOR", 'LEARNING"'],
        "youtube": "Elon Musk Says College Is \u201cNot for Learning\u201d\u2026 But He Has Two Degrees",
        "pieces": [(6337, 8300, False)],
    },
    {
        "id": "2",
        "slug": "5-skills-more-than-your-degree",
        "title": ["5 SKILLS THAT COULD", "MATTER MORE THAN", "YOUR DEGREE"],
        "accent": ["5", "SKILLS"],
        "youtube": "5 Skills That Could Matter More Than Your Degree",
        "pieces": [(13204, 15690, True)],
    },
    {
        "id": "3",
        "slug": "will-ai-make-your-degree-worthless",
        "title": ["WILL AI MAKE YOUR", "DEGREE WORTHLESS?"],
        "accent": ["AI", "WORTHLESS?"],
        "youtube": "Will AI Make Your College Degree Worthless?",
        "pieces": [(62, 1700, False), (17712, 19055, True)],
    },
]


def render_head(a):
    out = os.path.join(TMP, f"head-{a}.mp4")
    if not os.path.exists(out):
        ww3.run(["npx", "remotion", "render", ENTRY, "Degree-Silent", out, f"--frames={a}-{a + HEAD - 1}",
                 '--props={"audio":false,"score":false,"hideChapterTags":true}', "--muted", "--codec=h264", "--crf=10",
                 "--concurrency=4", f"--browser-executable={BROWSER}", "--log=error"])
    return out


def captions(sh, manifest):
    """the WW3 caption builder, after spoken years and initials are written the way they are read"""
    fixed = json.loads(json.dumps(manifest))
    for ch in fixed["chapters"]:
        for s in ch["sentences"]:
            ws, out = s["words"], []
            for w in ws:
                bare = re.sub(r"[^a-z\-]", "", w["w"].lower())
                if out and re.sub(r"[^a-z]", "", out[-1]["w"].lower()) == "twenty" and bare.startswith("twenty"):
                    year = {"twenty": "2020", "twenty-three": "2023", "twenty-four": "2024", "twenty-five": "2025", "twenty-six": "2026"}.get(bare)
                    if year:
                        tail = re.sub(r"^[A-Za-z\-]+", "", w["w"])
                        out[-1] = {**out[-1], "w": year + tail, "e": w["e"]}
                        continue
                if w["w"].startswith("A.I."):
                    w = {**w, "w": "AI" + w["w"][4:]}
                out.append(w)
            s["words"] = out
    return ww3.captions(sh, fixed)


def main():
    # build_video in build-shorts.py reads these module globals
    ww3.MASTER, ww3.PUB, ww3.TMP, ww3.OUTRO, ww3.HEAD, ww3.render_head = MASTER, PUB, TMP, OUTRO, HEAD, render_head
    os.makedirs(PUB, exist_ok=True)
    os.makedirs(TMP, exist_ok=True)
    manifest = json.load(open(os.path.join(ROOT, "src", "degree", "data", "voice-manifest.json")))
    data = []
    only = [a for a in sys.argv[1:] if a.isdigit()]
    old = {}
    p = os.path.join(ROOT, "src", "degreeshorts", "shorts.json")
    if os.path.exists(p):
        old = {s["id"]: s for s in json.load(open(p))["shorts"]}
    for sh in SHORTS:
        if "--captions-only" in sys.argv or (only and sh["id"] not in only):
            total = sum(b - a for a, b, _ in sh["pieces"]) + OUTRO[1] - OUTRO[0]
            outro_from = total - (OUTRO[1] - OUTRO[0])
        else:
            total, outro_from = ww3.build_video(sh)
        data.append({
            "id": sh["id"], "slug": sh["slug"], "youtube": sh["youtube"], "title": sh["title"],
            "accent": sh["accent"], "badge": sh.get("badge"), "duration": total, "outroFrom": outro_from,
            "fg": f"degreeshorts/{sh['id']}-fg.mp4", "bg": f"degreeshorts/{sh['id']}-bg.mp4",
            "chunks": captions(sh, manifest),
        })
        print(f"short {sh['id']}: {total} frames = {total / FPS:.1f} s, {len(data[-1]['chunks'])} caption chunks")
    os.makedirs(os.path.dirname(p), exist_ok=True)
    json.dump({"fps": FPS, "shorts": data}, open(p, "w"), indent=1)


if __name__ == "__main__":
    main()
