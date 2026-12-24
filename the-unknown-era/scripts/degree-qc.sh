#!/usr/bin/env bash
# Visual QC: one still per shot (at 55% of the shot, or the fraction given) for shots whose name matches a filter,
# then a labelled contact sheet. usage: scripts/degree-qc.sh <outdir> [first-index] [last-index] [fraction]
set -euo pipefail
cd "$(dirname "$0")/.."
OUT=${1:-out/degree-qc}; A=${2:-0}; B=${3:-9999}; F=${4:-0.55}
./scripts/build-degree-cues.sh >/dev/null
FR=$(node -e "const c=require('./src/degree/data/cues.json');console.log(c.shots.slice($A,$B+1).map(s=>Math.round(s.at+(s.end-s.at)*$F)).join(','))")
rm -rf $OUT && mkdir -p $OUT
REMOTION_ENTRY=src/degree/entry.tsx REMOTION_BROWSER=/opt/pw-browsers/chromium_headless_shell node scripts/render-stills.mjs Degree-Silent $OUT $FR 0.25 >/dev/null
python3 - "$OUT" "$A" <<'PY'
import sys, glob, json
from PIL import Image, ImageDraw
out, a = sys.argv[1], int(sys.argv[2])
cues = json.load(open('src/degree/data/cues.json'))['shots']
fs = sorted(glob.glob(f'{out}/*.png'))
w, h, cols = 480, 270, 4
rows = (len(fs) + cols - 1) // cols
s = Image.new('RGB', (cols * w, rows * h)); d = ImageDraw.Draw(s)
for i, f in enumerate(fs):
    im = Image.open(f).convert('RGB').resize((w, h)); x, y = (i % cols) * w, (i // cols) * h
    s.paste(im, (x, y)); c = cues[a + i]
    lab = f"{a+i} {c['name']} {c['at']/30:.1f}s"
    d.rectangle([x, y, x + 8 + 7 * len(lab), y + 14], fill='black'); d.text((x + 3, y + 1), lab, fill='yellow')
s.save(f'{out}/sheet.jpg', quality=85)
print(f'{out}/sheet.jpg', len(fs))
PY
