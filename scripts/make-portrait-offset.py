"""Individual framing exception for one portrait: same output as make-portrait.py, but with a chosen crop window.

make-portrait.py always takes the centred 5:8 window. When a person is off-centre in the original photo, this
script takes the 5:8 window starting at a given x instead (full height kept). Same widths, formats and quality
settings as make-portrait.py; no retouching, filters or colour changes; the original file is never modified.

Only for exceptions authorised one by one (see REDESIGN_NOTES.md, "Encuadres individuales"):
  python3 scripts/make-portrait-offset.py public/images/people/azul-mata.jpg 18
"""
import sys
from pathlib import Path
from PIL import Image, ImageOps

WIDTHS = [160, 240, 320, 480, 640]  # keep in sync with make-portrait.py
RATIO = (5, 8)

src = Path(sys.argv[1])
left = int(sys.argv[2])
img = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
w, h = img.size
cw = round(h * RATIO[0] / RATIO[1])
if cw > w:
    raise SystemExit(f"{src.name}: too narrow for 5:8 ({w}x{h})")
if not 0 <= left <= w - cw:
    raise SystemExit(f"{src.name}: left must be between 0 and {w - cw}, got {left}")
crop = img.crop((left, 0, left + cw, h))
print(f"{src.name}: {w}x{h} -> crop {cw}x{h} (x {left}..{left + cw}; centred would be {(w - cw) // 2})")
for tw in WIDTHS:
    th = round(tw * RATIO[1] / RATIO[0])
    out = crop.resize((tw, th), Image.LANCZOS)
    stem = src.with_name(f"{src.stem}-{tw}")
    out.save(f"{stem}.jpg", quality=82, optimize=True, progressive=True)
    out.save(f"{stem}.webp", quality=80, method=6)
    out.save(f"{stem}.avif", quality=60)
    print(tw, th, [f"{e}:{Path(f'{stem}.{e}').stat().st_size // 1024}KB" for e in ("avif", "webp", "jpg")])
