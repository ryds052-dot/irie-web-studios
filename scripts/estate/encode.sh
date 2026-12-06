#!/usr/bin/env bash
# Encode the estate hero from a 6 s seamless loop cut from the client's drone footage (land-drone.mp4, 848x480, 30 fps).
# Usage: scripts/estate/encode.sh <6s-loop.mp4> [outdir]
# Order: AV1/WebM then H.264/MP4, CRF 31, at the source's native 480p (the 1080p/720p caps are not reached; no upscaling).
set -euo pipefail
IN="$1"; OUT="${2:-public/demo/estate/media}"
ffmpeg -y -i "$IN" -t 6 -an -c:v libsvtav1 -crf 31 -preset 5 -g 180 -pix_fmt yuv420p "$OUT/estate-hero-480.webm"
ffmpeg -y -i "$IN" -t 6 -an -c:v libx264 -crf 31 -preset veryslow -profile:v high -pix_fmt yuv420p -movflags +faststart "$OUT/estate-hero-480.mp4"
# Posters from the first frame: sharp (< 60 kB) and the ~8 kB lite one inlined into the HTML as the first paint.
ffmpeg -y -i "$IN" -frames:v 1 /tmp/estate-first.png
python3 - "$OUT" <<'PY'
import sys
from PIL import Image
out = sys.argv[1]
im = Image.open("/tmp/estate-first.png").convert("RGB")
im.save(f"{out}/estate-poster-848.avif", quality=60, speed=4)
im.save(f"{out}/estate-poster-848-lite.avif", quality=20, speed=4)
im.resize((32, 18)).save("/tmp/lqip.webp", quality=40)
PY
python3 -c "import base64;print(base64.b64encode(open('/tmp/lqip.webp','rb').read()).decode())" > demo/estate/src/lqip.txt
ls -l "$OUT"/estate-hero-* "$OUT"/estate-poster-*
echo "Now run: python3 scripts/estate/build-page.py"
