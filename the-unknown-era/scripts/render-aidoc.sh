#!/usr/bin/env bash
# Full 7:00 render of AIDoc-Full in 3 resumable video chunks + an ffmpeg audio mix, then mastering.
# Output: dist/the-unknown-era-ai-supremacy.mp4
set -euo pipefail
cd "$(dirname "$0")/.."
B=${REMOTION_BROWSER:-/opt/pw-browsers/chromium_headless_shell}
CRF=${CRF:-20}
D=out/aidoc-chunks
mkdir -p $D dist
CH=4200
for i in 0 1 2; do
  a=$((i * CH)); b=$(((i + 1) * CH - 1))
  f=$D/part$i.mp4
  if [ -s "$f" ]; then echo "skip $f"; continue; fi
  echo "[$(date +%T)] rendering frames $a-$b"
  npx remotion render AIDoc-Full "$D/tmp$i.mp4" --frames=$a-$b --muted --codec=h264 --crf=$CRF \
    --concurrency=4 --browser-executable="$B" --log=error
  mv "$D/tmp$i.mp4" "$f"
done
echo "[$(date +%T)] mixing audio"
node scripts/mix-audio.mjs $D/mix.wav aidoc
printf "file 'part0.mp4'\nfile 'part1.mp4'\nfile 'part2.mp4'\n" > $D/list.txt
ffmpeg -hide_banner -loglevel error -y -f concat -safe 0 -i $D/list.txt -c copy $D/video.mp4
echo "[$(date +%T)] mastering"
node scripts/master-audio.mjs $D/video.mp4 dist/the-unknown-era-ai-supremacy.mp4 $D/mix.wav
echo "[$(date +%T)] done"
