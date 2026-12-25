#!/usr/bin/env bash
# Builds and renders the five vertical Shorts cut from the Chinakuri film → dist/shorts/chinakuri-short-<n>-<slug>.mp4
# usage: ./scripts/render-chinakuri-shorts.sh [ids…]   (default: 1 2 3 4 5). Needs dist/veerbal-lodhi-chinakuri.mp4.
set -euo pipefail
cd "$(dirname "$0")/.."
B=${REMOTION_BROWSER:-/opt/pw-browsers/chromium_headless_shell}
IDS=${*:-1 2 3 4 5}
PY=${PY:-tts/.venv/bin/python}
$PY scripts/build-chinakuri-shorts.py $IDS
mkdir -p dist/shorts
for id in $IDS; do
  slug=$(node -e "const d=require('./src/chinakurishorts/shorts.json');console.log(d.shorts.find(s=>s.id==='$id').slug)")
  echo "[$(date +%T)] rendering Short $id ($slug)"
  npx remotion render src/chinakuri/entry.tsx "Chinakuri-Short-$id" "dist/shorts/chinakuri-short-$id-$slug.mp4" --codec=h264 --crf=18 \
    --audio-codec=aac --audio-bitrate=320k --concurrency=4 --browser-executable="$B" --log=error
  echo "[$(date +%T)] Short $id done"
done
echo "[$(date +%T)] all done"
