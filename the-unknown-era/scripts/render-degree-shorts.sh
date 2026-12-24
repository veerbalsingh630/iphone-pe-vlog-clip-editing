#!/usr/bin/env bash
# Builds and renders the three vertical Shorts cut from the degree documentary → dist/shorts/degree-short-<n>-<slug>.mp4
# usage: ./scripts/render-degree-shorts.sh [ids…]   (default: 1 2 3)
set -euo pipefail
cd "$(dirname "$0")/.."
B=${REMOTION_BROWSER:-/opt/pw-browsers/chromium_headless_shell}
IDS=${*:-1 2 3}
python3 scripts/build-degree-shorts.py $IDS
mkdir -p dist/shorts
for id in $IDS; do
  slug=$(node -e "const d=require('./src/degreeshorts/shorts.json');console.log(d.shorts.find(s=>s.id==='$id').slug)")
  echo "[$(date +%T)] rendering Short $id ($slug)"
  npx remotion render src/degree/entry.tsx "Degree-Short-$id" "dist/shorts/degree-short-$id-$slug.mp4" --codec=h264 --crf=18 \
    --audio-codec=aac --audio-bitrate=320k --concurrency=4 --browser-executable="$B" --log=error
  echo "[$(date +%T)] Short $id done"
done
rm -rf /tmp/remotion-webpack-bundle-* 2>/dev/null || true
echo "[$(date +%T)] all done"
