#!/usr/bin/env bash
# Hero video pipeline for /demo/estate. Everything here is free and runs on CPU.
# CURRENT SOURCE: stand-in stock footage, "Forest stream in the sunlight" (Mixkit clip 529, 1280x720, 23.976 fps),
# Mixkit Stock Video Free License (commercial use, no attribution required). It is NOT the client's property.
#  1. Source frames 29.3 s to the end (the wide closing shots), mirrored so the sun flare falls on the right, away from the headline:
#      ffmpeg -ss 29.3 -i mixkit-forest-stream-in-the-sunlight-529-hd-ready.mp4 -an -vf hflip -start_number 0 src/f%04d.png
#  2. Real-ESRGAN general-x4v3, denoise 0.2, 4x then Lanczos to 1920x1080:  python scripts/estate/upscale-esrgan.py src esr 0.2
#  3. Loop (30.3-36.3 s, last second cross-faded into 29.3-30.3 s, full wide frame):  python3 scripts/estate/loop-blend.py
#  3b. Film grade: ffmpeg -i loop/l%04d.png -vf "curves=master='0/0.02 0.25/0.28 0.5/0.57 0.78/0.84 1/0.98',eq=saturation=0.9,colorbalance=rs=-0.03:bs=0.02:rm=0.03:bm=-0.03:rh=0.06:gh=0.03:bh=-0.02,vignette=PI/7" -start_number 0 graded/l%04d.png
#  4. This script, with FPS=24000/1001.
# (Earlier versions used the client's 848x480 drone clip; see git history.)
set -euo pipefail
L="${1:-/tmp/up/graded}"; OUT="${2:-public/demo/estate/media}"
ffmpeg -y -framerate ${FPS:-30} -i "$L/l%04d.png" -c:v libsvtav1 -crf 56 -preset 5 -g 144 -pix_fmt yuv420p "$OUT/estate-hero-1080.webm"
ffmpeg -y -framerate ${FPS:-30} -i "$L/l%04d.png" -vf scale=1280:720:flags=lanczos -c:v libsvtav1 -crf 56 -preset 5 -g 144 -pix_fmt yuv420p "$OUT/estate-hero-720.webm"
ffmpeg -y -framerate ${FPS:-30} -i "$L/l%04d.png" -c:v libx264 -crf 38 -preset veryslow -profile:v high -pix_fmt yuv420p -movflags +faststart "$OUT/estate-hero-1080.mp4"
ffmpeg -y -framerate ${FPS:-30} -i "$L/l%04d.png" -vf scale=1280:720:flags=lanczos -c:v libx264 -crf 35 -preset veryslow -profile:v high -pix_fmt yuv420p -movflags +faststart "$OUT/estate-hero-720.mp4"
# Posters from the first loop frame: sharp 1280w AVIF (< 60 kB) and the ~8 kB lite one inlined as first paint.
python3 - "$L/l0000.png" "$OUT" <<'PY'
import sys, base64, io
from PIL import Image
im = Image.open(sys.argv[1]).convert("RGB").resize((1280, 720), Image.LANCZOS); out = sys.argv[2]
im.save(f"{out}/estate-poster-1280.avif", quality=38, speed=4)
im.resize((848, 477), Image.LANCZOS).save(f"{out}/estate-poster-1280-lite.avif", quality=6, speed=4)
b = io.BytesIO(); im.resize((32, 18)).save(b, "WEBP", quality=40)
open("demo/estate/src/lqip.txt", "w").write(base64.b64encode(b.getvalue()).decode() + "\n")
PY
ls -l "$OUT"/estate-hero-* "$OUT"/estate-poster-*
echo "Now run: python3 scripts/estate/build-page.py"
