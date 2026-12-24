"""Cut five vertical YouTube Shorts out of "Jensen Huang, Elon Musk & Trump: The Battle for AI Supremacy".

usage: python3 scripts/build-aidoc-shorts.py [ids…]   (then render AIDocShort-1..5; scripts/render-aidoc-shorts.sh does both)

Same method as scripts/build-shorts.py (the WW3 Shorts): pieces cut frame-accurately from the mastered film, the first
5 s of a chapter piece re-rendered without its chapter tag, the film's end logo as a 2 s outro, a blurred background
copy, and word-by-word captions from the Kokoro word timings (cleaned up by scripts/shortcaps.py).
Writes public/aidocshorts/<id>-fg.mp4, <id>-bg.mp4 and src/aidocshorts/shorts.json.
"""
import importlib.util
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
from shortcaps import normalize_manifest  # noqa: E402

_spec = importlib.util.spec_from_file_location("ww3shorts", os.path.join(ROOT, "scripts", "build-shorts.py"))
ww3 = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(ww3)

MASTER = os.path.join(ROOT, "dist", "the-unknown-era-ai-supremacy.mp4")
PUB = os.path.join(ROOT, "public", "aidocshorts")
TMP = os.path.join(ROOT, "out", "aidoc-shorts")
FPS = 30
HEAD = 150
OUTRO = (12440, 12500)  # the film's end logo, 2 s

# pieces are [first frame, end frame) on the film's timeline; True marks a piece that opens on a chapter tag
SHORTS = [
    {
        "id": "1",
        "slug": "who-really-controls-ai",
        "title": ["WHO REALLY", "CONTROLS AI?"],
        "accent": ["CONTROLS", "AI?"],
        "badge": "HUANG · MUSK · TRUMP",
        "youtube": "Huang vs Musk vs Trump: Who Really Controls AI?",
        "pieces": [(36, 1140, False), (9828, 11690, True), (11722, 12292, False)],
    },
    {
        "id": "2",
        "slug": "jensen-huang-dishwasher-to-5-trillion",
        "title": ["FROM DISHWASHER", "TO A $5 TRILLION", "COMPANY"],
        "accent": ["$5", "TRILLION"],
        "youtube": "Jensen Huang: From Denny's Dishwasher to a $5 Trillion Company",
        "pieces": [(1155, 3370, True)],
    },
    {
        "id": "3",
        "slug": "musk-helped-create-openai-then-sued-it",
        "title": ["MUSK HELPED CREATE", "OPENAI. THEN HE", "SUED IT."],
        "accent": ["SUED", "IT."],
        "youtube": "Elon Musk Helped Create OpenAI\u2026 Then He Sued It",
        "pieces": [(3385, 5540, True)],
    },
    {
        "id": "4",
        "slug": "how-trump-changed-the-ai-race",
        "title": ["HOW TRUMP", "CHANGED THE", "AI RACE"],
        "accent": ["AI", "RACE"],
        "youtube": "How Donald Trump Changed the AI Race",
        "pieces": [(5554, 7600, True)],
    },
    {
        "id": "5",
        "slug": "america-vs-china-ai-chip-war",
        "title": ["AMERICA VS CHINA:", "THE AI CHIP WAR"],
        "accent": ["CHIP", "WAR"],
        "youtube": "America vs China: The AI Chip War, Explained",
        "pieces": [(7615, 9815, True)],
    },
]


def render_head(a):
    out = os.path.join(TMP, f"head-{a}.mp4")
    if not os.path.exists(out):
        ww3.run(["npx", "remotion", "render", "AIDoc-Silent", out, f"--frames={a}-{a + HEAD - 1}",
                 '--props={"audio":false,"score":false,"hideChapterTags":true}', "--muted", "--codec=h264", "--crf=10",
                 "--concurrency=4", f"--browser-executable={ww3.BROWSER}", "--log=error"])
    return out


def main():
    # build_video in build-shorts.py reads these module globals
    ww3.MASTER, ww3.PUB, ww3.TMP, ww3.OUTRO, ww3.HEAD, ww3.render_head = MASTER, PUB, TMP, OUTRO, HEAD, render_head
    os.makedirs(PUB, exist_ok=True)
    os.makedirs(TMP, exist_ok=True)
    manifest = normalize_manifest(json.load(open(os.path.join(ROOT, "src", "aidoc", "data", "voice-manifest.json"))))
    only = [a for a in sys.argv[1:] if a.isdigit()]
    data = []
    for sh in SHORTS:
        if "--captions-only" in sys.argv or (only and sh["id"] not in only):
            total = sum(b - a for a, b, _ in sh["pieces"]) + OUTRO[1] - OUTRO[0]
            outro_from = total - (OUTRO[1] - OUTRO[0])
        else:
            total, outro_from = ww3.build_video(sh)
        data.append({
            "id": sh["id"], "slug": sh["slug"], "youtube": sh["youtube"], "title": sh["title"],
            "accent": sh["accent"], "badge": sh.get("badge"), "duration": total, "outroFrom": outro_from,
            "fg": f"aidocshorts/{sh['id']}-fg.mp4", "bg": f"aidocshorts/{sh['id']}-bg.mp4",
            "chunks": ww3.captions(sh, manifest),
        })
        print(f"short {sh['id']}: {total} frames = {total / FPS:.1f} s, {len(data[-1]['chunks'])} caption chunks")
    p = os.path.join(ROOT, "src", "aidocshorts", "shorts.json")
    json.dump({"fps": FPS, "shorts": data}, open(p, "w"), indent=1)


if __name__ == "__main__":
    main()
