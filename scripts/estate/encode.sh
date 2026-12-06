#!/usr/bin/env bash
# Hero video pipeline for /demo/estate. Everything here is free and runs on CPU.
# Source: the client's drone clip (848x480, H.264, ~0.8 Mbps). There is no higher-resolution original.
#  1. Frames 282-481 of the clip as PNG:      ffmpeg -i land-drone.mp4 -vf "select='between(n,282,481)'" -vsync 0 -start_number 282 src/f%04d.png
#  2. Real-ESRGAN realesr-general-x4v3 (BSD-3), denoise 0.5, 4x then Lanczos to 1920 wide (needs torch, numpy, pillow
#     and the two .pth weights from the Real-ESRGAN v0.2.5.0 release):  python scripts/estate/upscale-esrgan.py src esr 0.5
#  3. Six-second seamless loop, 20-frame crossfade at the seam, cropped to 1920x1080:  python3 scripts/estate/loop-blend.py
#  3b. Film grade (lower midtones, warm highlights, slightly muted greens, soft vignette):
#      ffmpeg -i loop/l%04d.png -vf "curves=master='0/0.03 0.22/0.18 0.5/0.48 0.78/0.8 1/0.98',eq=saturation=0.92,colorbalance=rs=-0.02:bs=0.02:rm=0.03:bm=-0.03:rh=0.05:gh=0.03:bh=-0.01,vignette=PI/6" -start_number 0 graded/l%04d.png
#  4. This script: AV1/WebM then H.264/MP4 at 1080p and 720p, plus the posters.
set -euo pipefail
L="${1:-/tmp/up/graded}"; OUT="${2:-public/demo/estate/media}"
ffmpeg -y -framerate 30 -i "$L/l%04d.png" -c:v libsvtav1 -crf 46 -preset 5 -g 180 -pix_fmt yuv420p "$OUT/estate-hero-1080.webm"
ffmpeg -y -framerate 30 -i "$L/l%04d.png" -vf scale=1280:720:flags=lanczos -c:v libsvtav1 -crf 46 -preset 5 -g 180 -pix_fmt yuv420p "$OUT/estate-hero-720.webm"
ffmpeg -y -framerate 30 -i "$L/l%04d.png" -c:v libx264 -crf 33 -preset veryslow -profile:v high -pix_fmt yuv420p -movflags +faststart "$OUT/estate-hero-1080.mp4"
ffmpeg -y -framerate 30 -i "$L/l%04d.png" -vf scale=1280:720:flags=lanczos -c:v libx264 -crf 30 -preset veryslow -profile:v high -pix_fmt yuv420p -movflags +faststart "$OUT/estate-hero-720.mp4"
# Posters from the first loop frame: sharp 1280w AVIF (< 60 kB) and the ~8 kB lite one inlined as first paint.
python3 - "$L/l0000.png" "$OUT" <<'PY'
import sys, base64, io
from PIL import Image
im = Image.open(sys.argv[1]).convert("RGB").resize((1280, 720), Image.LANCZOS); out = sys.argv[2]
im.save(f"{out}/estate-poster-1280.avif", quality=55, speed=4)
im.resize((848, 477), Image.LANCZOS).save(f"{out}/estate-poster-1280-lite.avif", quality=14, speed=4)
b = io.BytesIO(); im.resize((32, 18)).save(b, "WEBP", quality=40)
open("demo/estate/src/lqip.txt", "w").write(base64.b64encode(b.getvalue()).decode() + "\n")
PY
ls -l "$OUT"/estate-hero-* "$OUT"/estate-poster-*
echo "Now run: python3 scripts/estate/build-page.py"
