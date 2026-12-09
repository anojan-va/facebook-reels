"""Thumbnail with a centred two-line banner on top and the art centred below (1280x720 out).

Usage: python3 longform/thumbtext_top.py art.jpg out.jpg "BIG LINE|smaller line" REDWORD
Line 1 is large (red keyword), line 2 smaller; the art is scaled to about 62% of the height and sits at the bottom centre.
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

art, out, text, red = sys.argv[1:5]
l1, l2 = (text.split("|") + [""])[:2]
F = str(Path(__file__).parent / "fonts" / "Anton-Regular.ttf")
im = Image.new("RGB", (1280, 720), (0, 0, 0))
a = Image.open(art).convert("RGB").resize((800, 450))
im.paste(a, (240, 266))
d = ImageDraw.Draw(im)


def fit(line, size, maxw):
    while size > 40:
        f = ImageFont.truetype(F, size)
        if d.textlength(line, font=f) <= maxw:
            return f
        size -= 4
    return ImageFont.truetype(F, 40)


def draw_line(line, f, y):
    words = line.split(" ")
    total = sum(d.textlength(w + " ", font=f) for w in words) - d.textlength(" ", font=f)
    x = (1280 - total) / 2
    for w in words:
        col = (235, 40, 40) if w.strip("?!.,=").upper() == red.upper() else (255, 255, 255)
        d.text((x, y), w, font=f, fill=col, stroke_width=7, stroke_fill=(0, 0, 0))
        x += d.textlength(w + " ", font=f)


f1 = fit(l1, 124, 1180)
draw_line(l1, f1, 18)
if l2:
    f2 = fit(l2, 68, 1180)
    draw_line(l2, f2, 12 + f1.getmetrics()[0] + f1.getmetrics()[1] - 34)
im.save(out, quality=92)
print("ok", out)
