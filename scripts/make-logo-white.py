"""White, transparent version of an institutional logo for the dark footer (one colour, no redrawing).

Two kinds of source are accepted (detected automatically):

* Dark ink on an opaque white background (docs/branding/originales/HC.png, CUCS.png). Every pixel becomes white;
  its opacity is how dark it is relative to the logo's own ink colour, so the ink turns fully opaque, the white
  background and the white details inside the logo turn transparent, and antialiased edges keep their intermediate
  opacity.
* Light ink on a transparent background (public/images/branding/udg-cucei-lockup.png). Its antialiased edges are
  stored as opaque greys (light ink matted on black), so every pixel becomes white with opacity = original opacity ×
  its luminance. The edges stay smooth on any background.

Optionally, --keep x0,y0,x1,y1 (repeatable, source pixels, x1/y1 exclusive) keeps only those areas of the source and
clears everything else. It is used to take single logos out of the UdeG | CUCEI lockup without touching their pixels.

Then the image is cropped to the drawing (plus a small margin) and scaled to a fixed height keeping its proportions.
Outputs <out>.png (RGBA) and <out>.webp (lossless, with alpha). The source file is never modified.

  python3 scripts/make-logo-white.py docs/branding/originales/HC.png public/images/branding/hospital-civil-blanco
  python3 scripts/make-logo-white.py docs/branding/originales/CUCS.png public/images/branding/cucs-blanco
  # UdeG: shield + "UNIVERSIDAD DE GUADALAJARA" (without the rule and the "Red Universitaria…" line below it)
  python3 scripts/make-logo-white.py public/images/branding/udg-cucei-lockup.png public/images/branding/udg-blanco \
      --keep 0,0,666,1000 --keep 827,0,2998,740
  # CUCEI: the whole CUCEI block (without the vertical bar that separates it from UdeG)
  python3 scripts/make-logo-white.py public/images/branding/udg-cucei-lockup.png public/images/branding/cucei-blanco \
      --keep 3603,0,5500,1000

Requires Pillow (same as make-portrait.py).
"""
import argparse
from collections import Counter
from pathlib import Path
from PIL import Image

HEIGHT = 192  # output height: 3x the largest display height in the footer (64px)
PAD = 0.02  # margin kept around the drawing, as a fraction of its longest side
BACKGROUND = 245  # luminance at or above this (and fully opaque) counts as the white background when cropping


def luminance(r, g, b):
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def box(value):
    x0, y0, x1, y1 = (int(v) for v in value.split(","))
    if not (x0 < x1 and y0 < y1):
        raise argparse.ArgumentTypeError(f"invalid box {value!r}")
    return x0, y0, x1, y1


parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
parser.add_argument("src", type=Path)
parser.add_argument("out", type=Path, help="output path without extension")
parser.add_argument("--keep", type=box, action="append", default=[], metavar="x0,y0,x1,y1")
args = parser.parse_args()
src, out = args.src, args.out

img = Image.open(src).convert("RGBA")
w, h = img.size
px = list(img.get_flattened_data() if hasattr(img, "get_flattened_data") else img.getdata())  # Pillow ≥ 12.1 / older

if args.keep:
    def kept(i):
        x, y = i % w, i // w
        return any(x0 <= x < x1 and y0 <= y < y1 for x0, y0, x1, y1 in args.keep)

    px = [p if kept(i) else (0, 0, 0, 0) for i, p in enumerate(px)]

light = any(p[3] < 255 for p in px)  # transparent background: light ink on transparency

if light:
    alpha = [round(p[3] * luminance(*p[:3]) / 255) for p in px]
    detail = "light ink on transparency"
else:
    # Ink colour: the most frequent clearly dark colour of the drawing.
    dark = Counter(p[:3] for p in px if p[3] == 255 and luminance(*p[:3]) < 160)
    if not dark:
        raise SystemExit(f"{src.name}: no dark ink found")
    ink = dark.most_common(1)[0][0]
    ink_l = luminance(*ink)
    alpha = [round(p[3] * max(0.0, min(1.0, (255 - luminance(*p[:3])) / (255 - ink_l)))) for p in px]
    detail = f"ink rgb{ink} (L {ink_l:.1f})"

# Drawing bounds: everything that will be visible.
if light:
    visible = [i for i, a in enumerate(alpha) if a > 8]
else:  # same rule as before: not the opaque white background
    visible = [i for i, p in enumerate(px) if p[3] > 8 and not (p[3] == 255 and luminance(*p[:3]) >= BACKGROUND)]
if not visible:
    raise SystemExit(f"{src.name}: nothing to keep")
xs, ys = [i % w for i in visible], [i // w for i in visible]
x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
# Same margin on all four sides (never more than the source has), so spacing between logos stays uniform.
pad = min(round(max(x1 - x0 + 1, y1 - y0 + 1) * PAD), x0, y0, w - 1 - x1, h - 1 - y1)
crop_box = (max(0, x0 - pad), max(0, y0 - pad), min(w, x1 + 1 + pad), min(h, y1 + 1 + pad))

white = Image.new("RGBA", (w, h))
white.putdata([(255, 255, 255, a) for a in alpha])
crop = white.crop(crop_box)
cw, ch = crop.size
tw = round(cw * HEIGHT / ch)
final = crop.resize((tw, HEIGHT), Image.LANCZOS)

out.parent.mkdir(parents=True, exist_ok=True)
final.save(out.with_suffix(".png"), optimize=True)
final.save(out.with_suffix(".webp"), lossless=True, quality=100, method=6)
print(
    f"{src.name}: {w}x{h}, {detail}, drawing {x1 - x0 + 1}x{y1 - y0 + 1}, "
    f"crop {cw}x{ch} -> {tw}x{HEIGHT}"
)
for ext in ("png", "webp"):
    f = out.with_suffix(f".{ext}")
    print(f"  {f} {f.stat().st_size // 1024} KB")
