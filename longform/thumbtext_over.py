"""Full-bleed colour thumbnail: art fills 1280x720, text sits left over a soft gradient (1280x720 out).

Usage: python3 longform/thumbtext_over.py art.jpg out.jpg "LINE 1|LINE 2|LINE 3" KEYWORD [dark|light] [width_fraction] [mid|top|bottom]  (top/bottom = centred text over a vertical gradient)
'dark' = white text on a dark gradient (default); 'light' = dark navy text on a light wash. Keyword is drawn yellow
(dark) or red (light). Lines auto-shrink to fit 55% of the width.
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

art, out, text, kw = sys.argv[1:5]
mode = sys.argv[5] if len(sys.argv) > 5 else "dark"
frac = float(sys.argv[6]) if len(sys.argv) > 6 else 0.55  # text width as a fraction of the frame
vpos = sys.argv[7] if len(sys.argv) > 7 else "mid"  # mid | top
lines = text.split("|")
F = str(Path(__file__).parent / "fonts" / "Anton-Regular.ttf")
im = Image.open(art).convert("RGB").resize((1280, 720), Image.LANCZOS)

# horizontal gradient on the left 62%
base = (0, 0, 0) if mode == "dark" else (245, 252, 252)
maxa = 215 if mode == "dark" else 205
ov = Image.new("RGBA", im.size, base + (0,))
px = ov.load()
vertical = vpos in ("top", "bottom")
if vertical:
    h = int(720 * 0.62)
    for k in range(h):
        a = int(maxa * (1 - k / h) ** 1.3)
        y = 719 - k if vpos == "bottom" else k
        for x in range(1280):
            px[x, y] = base + (a,)
else:
    w = int(1280 * 0.62)
    for x in range(w):
        a = int(maxa * (1 - x / w) ** 1.3)
        for y in range(720):
            px[x, y] = base + (a,)
im = Image.alpha_composite(im.convert("RGBA"), ov).convert("RGB")
d = ImageDraw.Draw(im)
maxw = 1280 * frac
sizes = []
for ln in lines:
    s = 190
    while s > 50 and d.textlength(ln, font=ImageFont.truetype(F, s)) > maxw:
        s -= 4
    sizes.append(s)
# keep the later lines smaller than the first
sizes = [sizes[0]] + [min(s, int(sizes[0] * 0.62)) for s in sizes[1:]]
fonts = [ImageFont.truetype(F, s) for s in sizes]
heights = [f.getmetrics()[0] + f.getmetrics()[1] for f in fonts]
total = sum(heights) - 20 * (len(lines) - 1)
y = {"mid": (720 - total) / 2, "top": 30, "bottom": 720 - total - 40}[vpos]
txt = (255, 255, 255) if mode == "dark" else (12, 24, 60)
hi = (255, 214, 0) if mode == "dark" else (235, 40, 70)
stroke = (0, 0, 0) if mode == "dark" else (255, 255, 255)
for ln, f, h in zip(lines, fonts, heights):
    lw = sum(d.textlength(wd + " ", font=f) for wd in ln.split(" ")) - d.textlength(" ", font=f)
    x = (1280 - lw) / 2 if vertical else 48
    for wd in ln.split(" "):
        col = hi if wd.strip("?!.,").upper() == kw.upper() else txt
        d.text((x, y), wd, font=f, fill=col, stroke_width=6, stroke_fill=stroke)
        x += d.textlength(wd + " ", font=f)
    y += h - 20
im.save(out, quality=92)
print("ok", out)
