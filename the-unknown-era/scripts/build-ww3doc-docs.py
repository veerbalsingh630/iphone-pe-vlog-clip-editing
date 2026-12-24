"""Generate the documentary's paperwork from the project's own data, so it always matches the film.

usage: python3 scripts/build-ww3doc-docs.py

Reads   src/ww3doc/data/script.json, voice-manifest.json, cues.json, src/ww3doc/scenes/*.tsx
Writes  docs/ww3doc/NARRATION_SCRIPT.md   final narration with timecodes and on-screen captions
        docs/ww3doc/ASSET_MANIFEST.md     every shot (time, transition, ambience, SFX), components, audio
"""
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "src", "ww3doc", "data")
OUT = os.path.join(ROOT, "docs", "ww3doc")
os.makedirs(OUT, exist_ok=True)

script = json.load(open(os.path.join(DATA, "script.json")))
manifest = json.load(open(os.path.join(DATA, "voice-manifest.json")))
cues = json.load(open(os.path.join(DATA, "cues.json")))
FPS = cues["fps"]

SCENE_FILES = ["Intro", "ArmsRace", "Machines", "WrongSignal", "Nuclear", "PowerRace", "Humans", "Final"]


def tc(sec):
    m, s = divmod(sec, 60)
    return f"{int(m):02d}:{s:05.2f}"


# ---------------------------------------------------------------- narration script
script_sent = {}
for ch in script["chapters"]:
    for e in ch.get("fixed", []):
        script_sent[e["id"]] = e
    for para in ch.get("paragraphs", []):
        for e in para:
            script_sent[e["id"]] = e

lines = [
    f"# {script['title']}: final narration script",
    "",
    f"**Channel:** {script['channel']}  ",
    f"**Voice:** Kokoro `{manifest['voice']}` ({manifest['model']}), language `{manifest['lang']}`, "
    f"speed {manifest['speed']}  ",
    f"**Running time:** {tc(manifest['total'])} (narration chapters placed on a 10:00 timeline)",
    "",
    "Timecodes are where each sentence starts and ends in the finished film. "
    "`Caption` is the short on-screen label shown with that line (key names, dates and concepts only). "
    "Lines marked *spoken as* were respelled for the voice only; the meaning is unchanged.",
    "",
]
words_total = 0
for ch in manifest["chapters"]:
    start = ch["start"]
    lines += [f"## {ch['title']}  ·  {tc(start)}", ""]
    for s in ch["sentences"]:
        src = script_sent.get(s["id"], {})
        words_total += len(s["text"].split())
        row = f"- `{tc(start + s['s'])}–{tc(start + s['e'])}` **[{s['id']}]** {s['text']}"
        lines.append(row)
        if src.get("caption"):
            lines.append(f"  - Caption: **{src['caption']}**")
        if src.get("tts") and src["tts"] != s["text"]:
            lines.append(f"  - *spoken as:* {src['tts']}")
    lines.append("")
lines += [f"---", f"{words_total} words in total.", ""]
open(os.path.join(OUT, "NARRATION_SCRIPT.md"), "w").write("\n".join(lines))

# ---------------------------------------------------------------- asset manifest
names = []
for f in SCENE_FILES:
    src = open(os.path.join(ROOT, "src", "ww3doc", "scenes", f + ".tsx")).read()
    for m in re.finditer(r"render:\s*\([^)]*\)\s*=>\s*(?:\(?\s*)?<([A-Za-z0-9]+)", src):
        names.append((f, m.group(1)))
shots = cues["shots"]
assert len(names) == len(shots), f"{len(names)} shot renders in scene files vs {len(shots)} cues"

chap_bounds = [(c["start"], c["title"]) for c in manifest["chapters"]]


def chapter_of(sec):
    title = chap_bounds[0][1]
    for st, t in chap_bounds:
        if sec + 1e-6 >= st - 2.0:  # shots may open just before the voice does
            title = t
    return title


a = [
    "# Could AI Start World War 3?: asset manifest",
    "",
    "Everything in the film is drawn in code (React + SVG in Remotion) or synthesised: no stock footage, "
    "no photographs, no downloaded images, no real logos or national emblems used as evidence.",
    "",
    f"**Timeline:** {cues['total']} frames at {FPS} fps = {tc(cues['total'] / FPS)}, {len(shots)} shots, "
    f"average shot {cues['total'] / FPS / len(shots):.1f} s.",
    "",
    "## Shot list",
    "",
    "Shot = the scene component drawn in that window. Transition = how the shot enters. "
    "Ambience = the background bed under the score. SFX = sound hits, with frame offsets inside the shot.",
    "",
]
groups = []
for i, (sh, (fname, comp)) in enumerate(zip(shots, names)):
    st = sh["at"] / FPS
    end = (shots[i + 1]["at"] if i + 1 < len(shots) else cues["total"]) / FPS
    ch = chapter_of(st)
    if not groups or groups[-1][0] != ch:
        groups.append((ch, [], []))
    if fname not in groups[-1][1]:
        groups[-1][1].append(fname)
    hits = ", ".join(f"{h[1]}@{h[0]}" for h in sh.get("hits", [])) or "–"
    groups[-1][2].append(f"| {i + 1} | {tc(st)} | {end - st:.1f}s | {comp} | {sh['tr']} | {sh.get('amb', '–')} | {hits} |")
for ch, files, rows in groups:
    a += ["", f"### {ch}  ({', '.join(f'`scenes/{f}.tsx`' for f in files)})", "",
          "| # | In | Len | Shot | Transition | Ambience | SFX |", "|---|---|---|---|---|---|---|"] + rows

a += ["", "## Reusable components", "",
      "| File | Exports |", "|---|---|"]
comp_dir = os.path.join(ROOT, "src", "ww3doc", "components")
for f in sorted(os.listdir(comp_dir)):
    if not f.endswith(".tsx"):
        continue
    src = open(os.path.join(comp_dir, f)).read()
    ex = re.findall(r"^export (?:const|function) ([A-Za-z0-9_]+)", src, re.M)
    a.append(f"| `components/{f}` | {', '.join(ex)} |")
a += ["| `../stickdoc/rig.ts`, `../stickdoc/Stickman.tsx` | posable character rig (poses, `reachTo`, faces, outfits, held props) |",
      "| `Thumbnail.tsx` | `WW3Thumbnail` (1280×720 still) |", ""]

a += ["## Audio", "", "| File | What it is |", "|---|---|"]
for ch in manifest["chapters"]:
    a.append(f"| `public/{ch['file']}` | Kokoro narration: {ch['title']} ({ch['duration']:.1f} s, starts {tc(ch['start'])}) |")
a += ["| `public/ww3doc/audio/score.wav` | original synthesised score, drones, ambience beds and SFX, 600 s (`tts/sound_design.py`) |",
      "| `out/chunks/mix.wav` | narration + score mix (`scripts/mix-audio.mjs`) |", "",
      "## Outputs", "",
      "| File | Spec |", "|---|---|",
      "| `dist/the-unknown-era-ai-world-war-3.mp4` | 1920×1080, 30 fps, H.264 CRF 20, AAC 48 kHz, 10:00.0, −14 LUFS, ≤ −1 dBTP |",
      "| `dist/thumbnail-ai-starts-ww3.png` | 1280×720 thumbnail (`WW3Doc-Thumbnail` still) |", ""]
open(os.path.join(OUT, "ASSET_MANIFEST.md"), "w").write("\n".join(a))
print(f"wrote docs/ww3doc/NARRATION_SCRIPT.md ({words_total} words) and ASSET_MANIFEST.md ({len(shots)} shots)")
