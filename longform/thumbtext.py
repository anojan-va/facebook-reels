"""Put bold thumbnail text on the empty left half of a thumbnail art image (1280x720 out).

Usage: python3 longform/thumbtext.py art.jpg out.jpg "LINE1|LINE2|LINE3" REDWORD
White Anton text with a thick black outline; the one word equal to REDWORD is red. Art comes from polli.py with
the thumbnail prompt style in the skill (flat cartoon, black background, left half empty, no text in the art).
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

art, out, text, red = sys.argv[1:5]
im = Image.open(art).convert("RGB").resize((1280, 720))
d = ImageDraw.Draw(im)
F = str(Path(__file__).parent / "fonts" / "Anton-Regular.ttf")
lines = text.split("|")
size = 150
while True:
    f = ImageFont.truetype(F, size)
    if max(d.textlength(l, font=f) for l in lines) < 640 or size < 60:
        break
    size -= 4
asc, desc = f.getmetrics()
lh = int((asc + desc) * 0.92)
y = (720 - lh * len(lines)) // 2
for line in lines:
    x = 50
    for w in line.split(" "):
        col = (235, 40, 40) if w.strip("?!.,=").upper() == red.upper() else (255, 255, 255)
        d.text((x, y), w, font=f, fill=col, stroke_width=8, stroke_fill=(0, 0, 0))
        x += d.textlength(w + " ", font=f)
    y += lh
im.save(out, quality=92)
print("ok", out)
