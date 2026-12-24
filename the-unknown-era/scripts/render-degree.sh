#!/usr/bin/env bash
# Full 10:43 render of "What If Your College Degree Becomes WORTHLESS Tomorrow?" in resumable video chunks,
# an ffmpeg audio mix (Kokoro am_michael narration + synthesized score/SFX), then mastering to -14 LUFS.
# Output: dist/the-unknown-era-degree-worthless.mp4
# Stages: ./scripts/render-degree.sh [video|audio|all]   (default all; a finished chunk is skipped on re-run)
set -euo pipefail
cd "$(dirname "$0")/.."
STAGE=${1:-all}
B=${REMOTION_BROWSER:-/opt/pw-browsers/chromium_headless_shell}
CRF=${CRF:-20}
D=out/degree-chunks
ENTRY=src/degree/entry.tsx
TOTAL=$(node -e "const m=require('./src/degree/data/voice-manifest.json');console.log(Math.round(m.total*30))")
mkdir -p $D dist
CH=4100
N=$(( (TOTAL + CH - 1) / CH ))
if [ "$STAGE" != audio ]; then
  : > $D/list.txt
  for i in $(seq 0 $((N - 1))); do
    a=$((i * CH)); b=$(((i + 1) * CH - 1)); [ $b -ge $TOTAL ] && b=$((TOTAL - 1))
    f=$D/part$i.mp4
    echo "file 'part$i.mp4'" >> $D/list.txt
    if [ -s "$f" ]; then echo "skip $f"; continue; fi
    echo "[$(date +%T)] rendering frames $a-$b"
    npx remotion render $ENTRY Degree-Silent "$D/tmp$i.mp4" --frames=$a-$b --muted --codec=h264 --crf=$CRF \
      --concurrency=4 --browser-executable="$B" --log=error
    mv "$D/tmp$i.mp4" "$f"
    echo "[$(date +%T)] chunk $i done"
  done
  ffmpeg -hide_banner -loglevel error -y -f concat -safe 0 -i $D/list.txt -c copy $D/video.mp4
  echo "[$(date +%T)] video done"
fi
[ "$STAGE" = video ] && exit 0
echo "[$(date +%T)] mixing audio"
node scripts/mix-audio.mjs $D/mix.wav degree
echo "[$(date +%T)] mastering"
node scripts/master-audio.mjs $D/video.mp4 dist/the-unknown-era-degree-worthless.mp4 $D/mix.wav
echo "[$(date +%T)] done"
