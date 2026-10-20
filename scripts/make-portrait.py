"""Derive card-sized portraits (5:8) from an original photo, without touching the original.

Usage: python3 scripts/make-portrait.py public/images/people/ernesto-urenda.jpg
Writes <slug>-<width>.{avif,webp,jpg} next to the original for each card width at 1x/2x.
The crop keeps the full height and trims the sides symmetrically (no retouching, no background change).
"""
import sys
from pathlib import Path
from PIL import Image, ImageOps

WIDTHS = [160, 240, 320, 480, 640]  # card is ≤310 px wide: 1x/2x of 42vw phones, 260 px tablets and 310 px desktop
RATIO = (5, 8)

src = Path(sys.argv[1])
img = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
w, h = img.size
cw = round(h * RATIO[0] / RATIO[1])
if cw > w:
    raise SystemExit(f"{src.name}: too narrow for 5:8 ({w}x{h})")
left = (w - cw) // 2
crop = img.crop((left, 0, left + cw, h))
print(f"{src.name}: {w}x{h} -> crop {cw}x{h} (x {left}..{left + cw})")
for tw in WIDTHS:
    th = round(tw * RATIO[1] / RATIO[0])
    out = crop.resize((tw, th), Image.LANCZOS)
    stem = src.with_name(f"{src.stem}-{tw}")
    out.save(f"{stem}.jpg", quality=82, optimize=True, progressive=True)
    out.save(f"{stem}.webp", quality=80, method=6)
    out.save(f"{stem}.avif", quality=60)
    print(tw, th, [f"{e}:{Path(f'{stem}.{e}').stat().st_size // 1024}KB" for e in ("avif", "webp", "jpg")])
