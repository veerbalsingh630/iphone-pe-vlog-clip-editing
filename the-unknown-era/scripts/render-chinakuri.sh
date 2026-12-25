#!/usr/bin/env bash
# Full 11:49 render of "चिनाकुरी: ज़मीन के नीचे का सच" (VEERBAL LODHI) in resumable video chunks,
# an ffmpeg audio mix (ElevenLabs Brian Hindi narration at 1.2x + synthesized score/ambience/SFX bed), then mastering to -14 LUFS.
# Output: dist/veerbal-lodhi-chinakuri.mp4
# Stages: ./scripts/render-chinakuri.sh [video|audio|all]   (default all; a finished chunk is skipped on re-run)
# Needs public/chinakuri/audio/ch*.wav (tts/ingest_chinakuri_voice.py, see tts/source/chinakuri-brian/README.md) and bed.wav (tts/sound_design_chinakuri.py).
set -euo pipefail
cd "$(dirname "$0")/.."
STAGE=${1:-all}
B=${REMOTION_BROWSER:-/opt/pw-browsers/chromium_headless_shell}
CRF=${CRF:-20}
D=out/chinakuri-chunks
ENTRY=src/chinakuri/entry.tsx
TOTAL=$(node -e "const m=require('./src/chinakuri/data/voice-manifest.json');console.log(Math.round(m.total*30))")
mkdir -p $D dist
CH=${CH:-3600}
N=$(( (TOTAL + CH - 1) / CH ))
if [ "$STAGE" != audio ]; then
  : > $D/list.txt
  for i in $(seq 0 $((N - 1))); do
    a=$((i * CH)); b=$(((i + 1) * CH - 1)); [ $b -ge $TOTAL ] && b=$((TOTAL - 1))
    f=$D/part$i.mp4
    echo "file 'part$i.mp4'" >> $D/list.txt
    if [ -s "$f" ]; then echo "skip $f"; continue; fi
    echo "[$(date +%T)] rendering frames $a-$b ($((i + 1))/$N)"
    npx remotion render $ENTRY Chinakuri-Silent "$D/tmp$i.mp4" --frames=$a-$b --muted --codec=h264 --crf=$CRF \
      --concurrency=4 --browser-executable="$B" --log=error
    mv "$D/tmp$i.mp4" "$f"
    echo "[$(date +%T)] chunk $i done"
  done
  ffmpeg -hide_banner -loglevel error -y -f concat -safe 0 -i $D/list.txt -c copy $D/video.mp4
  echo "[$(date +%T)] video done"
fi
[ "$STAGE" = video ] && exit 0
echo "[$(date +%T)] mixing audio"
node scripts/mix-audio.mjs $D/mix.wav chinakuri bed.wav
echo "[$(date +%T)] mastering"
node scripts/master-audio.mjs $D/video.mp4 dist/veerbal-lodhi-chinakuri.mp4 $D/mix.wav
echo "[$(date +%T)] done"
