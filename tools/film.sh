#!/bin/sh
# Turns rendered frames into the films in public/video. Needs ffmpeg, and python with Pillow.
#   tools/film.sh NAME FRAMES_DIR SECONDS DUSK      e.g. tools/film.sh carpark /tmp/frames 24 0.8
# Frames come from blender/scripts/integration/gather.py (carpark) and courtyard.py. They are see-through; the sky is painted in here.
set -e
cd "$(dirname "$0")/.."; mkdir -p public/video
for set in ${SETS:-wide tall}; do
  tmp=$(mktemp -d)
  python3 - "$2" "$set" "$tmp" "$4" "$1" <<'PY'
import glob, sys
from PIL import Image
src, kind, out, dusk, name = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4]), sys.argv[5]
files = sorted(glob.glob(f'{src}/{kind}-*.png'))
day, night = (169, 212, 238), (16, 38, 63)
for i, f in enumerate(files):
    n = max(0, min(1, (i / (len(files) - 1) - dusk) / .14)); m = Image.open(f).convert('RGBA')
    sky = Image.new('RGB', m.size, tuple(round(a + (b - a) * n) for a, b in zip(day, night))); sky.paste(m, (0, 0), m); sky.save(f'{out}/{i:03}.png', compress_level=1)
    if i == 0: sky.save(f'{out}/poster.webp', quality=82, method=6)
print(kind, len(files), 'frames')
PY
  n=$(ls "$tmp"/*.png | wc -l)
  ffmpeg -v error -y -framerate "$((n - 1))/$3" -i "$tmp/%03d.png" \
    -vf "minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=none,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" \
    -c:v libx264 -preset slow -crf "${CRF:-23}" -g 45 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart "$tmp/film.mp4"
  mv "$tmp/film.mp4" "public/video/$1-$set.mp4"; mv "$tmp/poster.webp" "public/video/$1-$set.webp"; rm -r "$tmp"; ls -la "public/video/$1-$set.mp4"
done
