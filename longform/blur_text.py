#!/usr/bin/env python3
"""Blur AI-generated (fake) text in a still so no gibberish lettering reaches the screen.

  python3 longform/blur_text.py img/newspaper.jpg 0.20,0.30,0.75,0.95 [0.05,0.05,0.30,0.20 ...] [--radius 14]

Boxes are x0,y0,x1,y1 as fractions of the image. Writes img/<name>-clean.jpg (the original is kept); point the
shot at the -clean file. Feathered edges, so the blur reads as shallow depth of field, not a censor box.
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter


def main():
    args = sys.argv[1:]
    radius = 14
    if "--radius" in args:
        i = args.index("--radius")
        radius = float(args[i + 1])
        del args[i:i + 2]
    src, boxes = Path(args[0]), args[1:]
    if not boxes:
        sys.exit(__doc__)
    im = Image.open(src).convert("RGB")
    w, h = im.size
    blurred = im.filter(ImageFilter.GaussianBlur(radius))
    mask = Image.new("L", im.size, 0)
    d = ImageDraw.Draw(mask)
    for b in boxes:
        x0, y0, x1, y1 = (float(v) for v in b.split(","))
        d.rectangle([x0 * w, y0 * h, x1 * w, y1 * h], fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(max(w, h) / 80))
    out = src.with_name(src.stem + "-clean" + src.suffix)
    Image.composite(blurred, im, mask).save(out, quality=94)
    print(out)


if __name__ == "__main__":
    main()
