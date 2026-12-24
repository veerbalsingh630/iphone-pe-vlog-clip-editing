#!/usr/bin/env bash
# Builds and renders the five vertical Shorts cut from "Jensen Huang, Elon Musk & Trump: The Battle for AI Supremacy"
# → dist/shorts/aidoc-short-<n>-<slug>.mp4      usage: ./scripts/render-aidoc-shorts.sh [ids…]   (default: 1 2 3 4 5)
set -euo pipefail
cd "$(dirname "$0")/.."
B=${REMOTION_BROWSER:-/opt/pw-browsers/chromium_headless_shell}
IDS=${*:-1 2 3 4 5}
python3 scripts/build-aidoc-shorts.py $IDS
mkdir -p dist/shorts
for id in $IDS; do
  slug=$(node -e "const d=require('./src/aidocshorts/shorts.json');console.log(d.shorts.find(s=>s.id==='$id').slug)")
  echo "[$(date +%T)] rendering Short $id ($slug)"
  npx remotion render "AIDocShort-$id" "dist/shorts/aidoc-short-$id-$slug.mp4" --codec=h264 --crf=18 \
    --audio-codec=aac --audio-bitrate=320k --concurrency=4 --browser-executable="$B" --log=error
  echo "[$(date +%T)] Short $id done"
done
rm -rf /tmp/remotion-webpack-bundle-* 2>/dev/null || true
echo "[$(date +%T)] all done"
