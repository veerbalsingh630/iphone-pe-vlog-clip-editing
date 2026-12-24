#!/usr/bin/env bash
# Full 10:00 render of WW3Doc-Full in 4 resumable video chunks + an ffmpeg audio mix, then mastering.
# Output: dist/the-unknown-era-ai-world-war-3.mp4
set -euo pipefail
cd "$(dirname "$0")/.."
B=${REMOTION_BROWSER:-/opt/pw-browsers/chromium_headless_shell}
CRF=${CRF:-20}
mkdir -p out/chunks dist
CH=4500
for i in 0 1 2 3; do
  a=$((i * CH)); b=$(((i + 1) * CH - 1))
  f=out/chunks/part$i.mp4
  if [ -s "$f" ]; then echo "skip $f"; continue; fi
  echo "[$(date +%T)] rendering frames $a-$b"
  npx remotion render WW3Doc-Full "out/chunks/tmp$i.mp4" --frames=$a-$b --muted --codec=h264 --crf=$CRF \
    --concurrency=4 --browser-executable="$B" --log=error
  mv "out/chunks/tmp$i.mp4" "$f"
done
echo "[$(date +%T)] mixing audio"
node scripts/mix-audio.mjs out/chunks/mix.wav
printf "file 'part0.mp4'\nfile 'part1.mp4'\nfile 'part2.mp4'\nfile 'part3.mp4'\n" > out/chunks/list.txt
ffmpeg -hide_banner -loglevel error -y -f concat -safe 0 -i out/chunks/list.txt -c copy out/chunks/video.mp4
echo "[$(date +%T)] mastering"
node scripts/master-audio.mjs out/chunks/video.mp4 dist/the-unknown-era-ai-world-war-3.mp4 out/chunks/mix.wav
echo "[$(date +%T)] done"
