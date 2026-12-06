#!/usr/bin/env bash
# Encode the estate hero to spec from a 6 s, 24 fps seamless loop.
# Usage: scripts/estate/encode.sh <loop-frames-pattern-or-video> [outdir]
#   e.g. scripts/estate/encode.sh drone-loop.mov public/demo/estate/media
# Ladder, in order: AV1/WebM then H.264/MP4; 1080p desktop cap, 720p mobile cap; CRF 31; target < 2.5 MB total.
set -euo pipefail
IN="$1"; OUT="${2:-public/demo/estate/media}"
for r in 1080 720; do
  ffmpeg -y -i "$IN" -t 6 -vf "scale=-2:$r" -an -c:v libsvtav1 -crf 31 -preset 5 -g 144 -pix_fmt yuv420p "$OUT/estate-hero-$r.webm"
  ffmpeg -y -i "$IN" -t 6 -vf "scale=-2:$r" -an -c:v libx264 -crf 31 -preset veryslow -profile:v high -pix_fmt yuv420p -movflags +faststart "$OUT/estate-hero-$r.mp4"
done
# Posters from the first frame: sharp (< 60 kB) and the 7 kB inline one that is the LCP element.
ffmpeg -y -i "$IN" -frames:v 1 -vf "scale=1280:-2" /tmp/estate-first.png
python3 - "$OUT" <<'PY'
import sys
from PIL import Image
out = sys.argv[1]
im = Image.open("/tmp/estate-first.png").convert("RGB")
im.save(f"{out}/estate-poster-1280.avif", quality=64, speed=4)
im.save(f"{out}/estate-poster-1280-lite.avif", quality=30, speed=4)
PY
ls -l "$OUT"/estate-hero-* "$OUT"/estate-poster-*
echo "Now paste the base64 of estate-poster-1280-lite.avif into the poster <img src> in demo/estate/index.html"
echo "and regenerate the LQIP (32x18 WebP) used by .hero-media::before."
