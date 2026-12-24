#!/usr/bin/env bash
# Full 13:37 render of "America vs China: The Secret War for AI Supremacy" in 6 resumable video chunks,
# an ffmpeg audio mix (narration + synthesized score), then mastering to -14 LUFS.
# Output: dist/the-unknown-era-ai-war-america-china.mp4
set -euo pipefail
cd "$(dirname "$0")/.."
B=${REMOTION_BROWSER:-/opt/pw-browsers/chromium_headless_shell}
CRF=${CRF:-20}
D=out/aiwar-chunks
TOTAL=$(node -e "const m=require('./src/aiwar/data/voice-manifest.json');console.log(Math.round(m.total*30))")
mkdir -p $D dist
CH=4100
N=$(( (TOTAL + CH - 1) / CH ))
: > $D/list.txt
for i in $(seq 0 $((N - 1))); do
  a=$((i * CH)); b=$(((i + 1) * CH - 1)); [ $b -ge $TOTAL ] && b=$((TOTAL - 1))
  f=$D/part$i.mp4
  echo "file 'part$i.mp4'" >> $D/list.txt
  if [ -s "$f" ]; then echo "skip $f"; continue; fi
  echo "[$(date +%T)] rendering frames $a-$b"
  npx remotion render AIWar-Silent "$D/tmp$i.mp4" --frames=$a-$b --muted --codec=h264 --crf=$CRF \
    --concurrency=4 --browser-executable="$B" --log=error
  mv "$D/tmp$i.mp4" "$f"
  echo "[$(date +%T)] chunk $i done"
done
echo "[$(date +%T)] mixing audio"
node scripts/mix-audio.mjs $D/mix.wav aiwar
ffmpeg -hide_banner -loglevel error -y -f concat -safe 0 -i $D/list.txt -c copy $D/video.mp4
echo "[$(date +%T)] mastering"
node scripts/master-audio.mjs $D/video.mp4 dist/the-unknown-era-ai-war-america-china.mp4 $D/mix.wav
echo "[$(date +%T)] done"
