#!/usr/bin/env bash
# Encode Higgsfield masters (source-media/higgsfield) into web assets (assets/videos).
#   bash tools/encode-video.sh            encode every master
#   bash tools/encode-video.sh hero-showreel
# Output per clip: <id>.mp4 (H.264), <id>.webm (VP9), <id>.webp (poster from the still).
# Also builds showreel-concept.mp4 from all clips for the showreel dialog.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$ROOT/source-media/higgsfield"
OUT="$ROOT/assets/videos"
IMG_OUT="$ROOT/assets/images/generated"
mkdir -p "$OUT"

ids=("$@")
if [ ${#ids[@]} -eq 0 ]; then
  for f in "$SRC"/*.mp4; do ids+=("$(basename "$f" .mp4)"); done
fi

for id in "${ids[@]}"; do
  in="$SRC/$id.mp4"
  [ -f "$in" ] || { echo "skip $id (no master)"; continue; }
  w=$(ffprobe -v error -select_streams v:0 -show_entries stream=width -of csv=p=0 "$in")
  h=$(ffprobe -v error -select_streams v:0 -show_entries stream=height -of csv=p=0 "$in")
  # Landscape -> 1280 wide, portrait -> 720 wide
  if [ "$w" -ge "$h" ]; then scale="scale=1280:-2"; else scale="scale=720:-2"; fi
  echo "encode $id (${w}x${h})"
  ffmpeg -v error -y -i "$in" -an -vf "$scale,fps=24" -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -movflags +faststart "$OUT/$id.mp4"
  ffmpeg -v error -y -i "$in" -an -vf "$scale,fps=24" -c:v libvpx-vp9 -crf 38 -b:v 0 -row-mt 1 -deadline good -cpu-used 2 "$OUT/$id.webm"
  if [ -f "$SRC/$id.jpg" ]; then
    ffmpeg -v error -y -i "$SRC/$id.jpg" -vf "$scale" -c:v libwebp -quality 78 "$OUT/$id.webp"
  else
    ffmpeg -v error -y -i "$in" -vf "$scale" -frames:v 1 -c:v libwebp -quality 78 "$OUT/$id.webp"
  fi
done

# Still-only shots (a .jpg master with no .mp4) -> assets/images/generated/<id>.webp
mkdir -p "$IMG_OUT"
for f in "$SRC"/*.jpg; do
  id="$(basename "$f" .jpg)"
  [ -f "$SRC/$id.mp4" ] && continue
  if [ ${#ids[@]} -gt 0 ] && [ "$#" -gt 0 ] && [[ ! " $* " =~ " $id " ]]; then continue; fi
  ffmpeg -v error -y -i "$f" -vf "scale='min(1600,iw)':-2" -c:v libwebp -quality 76 "$IMG_OUT/$id.webp"
  echo "still $id"
done

# Concept showreel: 3s from each clip, 16:9, portrait clips pillarboxed in navy
order=(hero-showreel noir-district brono-doud flowpilot service-editing italia-svelata hawks-archive social-cut service-motion)
list=()
for id in "${order[@]}"; do [ -f "$SRC/$id.mp4" ] && list+=("$SRC/$id.mp4"); done
if [ ${#list[@]} -ge 2 ]; then
  args=(); filters=""; i=0
  for f in "${list[@]}"; do
    args+=(-ss 0.8 -t 3 -i "$f")
    filters+="[$i:v]scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2:color=0x0C0E1F,setsar=1,fps=24,format=yuv420p,fade=t=in:st=0:d=0.25,fade=t=out:st=2.75:d=0.25[v$i];"
    i=$((i+1))
  done
  concat=""; for ((j=0;j<i;j++)); do concat+="[v$j]"; done
  ffmpeg -v error -y "${args[@]}" -filter_complex "${filters}${concat}concat=n=$i:v=1:a=0[out]" -map "[out]" -c:v libx264 -preset slow -crf 24 -movflags +faststart "$OUT/showreel-concept.mp4"
  echo "built showreel-concept.mp4 from $i clips"
fi
ls -la "$OUT"
