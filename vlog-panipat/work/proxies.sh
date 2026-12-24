#!/usr/bin/env bash
# Normalise every clip to 1920x1080 30 fps SDR H.264 (short GOP for fast seeking) + a 48 kHz stereo WAV.
set -euo pipefail
cd "$(dirname "$0")/.."   # vlog-panipat/
OUT=../the-unknown-era/public/vlog
TM="zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p"
GRADE="eq=contrast=1.06:saturation=1.18:gamma=1.02,unsharp=5:5:0.45"
for f in raw/*; do
  b=$(basename ${f%.*})
  [ "$b" = "IMG_4943" ] && continue
  [ -s "$OUT/$b.mp4" ] && continue
  W=$(ffprobe -v error -select_streams v:0 -show_entries stream=width -of csv=p=0 $f)
  H=$(ffprobe -v error -select_streams v:0 -show_entries stream=height -of csv=p=0 $f)
  R=$(ffprobe -v error -select_streams v:0 -show_entries stream_side_data=rotation -of csv=p=0 $f | tr -d "," | grep -v "^$" | head -1)
  pre="fps=30"
  case "$f" in *.mov) pre="$TM,fps=30";; esac
  portrait=0; case "$R" in -90|90|270|-270) portrait=1;; esac
  if [ $portrait = 1 ]; then
    vf="[0:v]$pre,split[a][b];[a]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,boxblur=30:3,eq=brightness=-0.08:saturation=1.1[bg];[b]scale=-2:1080:flags=lanczos,$GRADE[fg];[bg][fg]overlay=(W-w)/2:0,format=yuv420p[v]"
  else
    vf="[0:v]$pre,scale=1920:1080:flags=lanczos:force_original_aspect_ratio=increase,crop=1920:1080,$GRADE,format=yuv420p[v]"
  fi
  nice -n 10 ffmpeg -v error -y -i $f -filter_complex "$vf" -map "[v]" -an -c:v libx264 -preset veryfast -crf 18 -g 15 -movflags +faststart $OUT/$b.tmp.mp4
  mv $OUT/$b.tmp.mp4 $OUT/$b.mp4
  ffmpeg -v error -y -i $f -map 0:a:0 -ac 2 -ar 48000 work/audio/$b.wav
  echo "$b done (portrait=$portrait)"
done
