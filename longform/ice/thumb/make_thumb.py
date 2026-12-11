"""Thumbnails for "If All the Ice Melted, Would Your City Survive?" in styles not used before on the channel:
13 waterline ruler over a drowned skyline, 14 before/after split of the real-data flood map, 15 melting ice-cube Earth.
No people. Usage: python3 make_thumb.py (needs europe-today.jpg / europe-70.jpg from the map video, and the AI images)."""
import os
from PIL import Image, ImageDraw, ImageFilter, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
W, H = 1280, 720
ANTON = os.path.join(HERE, "../../fonts/Anton-Regular.ttf")
MONT = os.path.join(HERE, "../../fonts/Montserrat-Black.ttf")
ICE = (95, 200, 255)
F = ImageFont.truetype


def mont(s):
    f = F(MONT, s)
    try:
        f.set_variation_by_name("Black")
    except Exception:
        pass
    return f


def fit(path, w, h, fx=.5, fy=.5, zoom=1.0):
    im = Image.open(path).convert("RGB"); s = max(w / im.width, h / im.height) * zoom
    im = im.resize((int(im.width * s) + 1, int(im.height * s) + 1), Image.LANCZOS)
    x, y = int((im.width - w) * fx), int((im.height - h) * fy); return im.crop((x, y, x + w, y + h)).convert("RGBA")


def text(img, xy, s, f, fill, stroke=8, anchor="la", glow=None):
    if glow:
        g = Image.new("RGBA", img.size, (0, 0, 0, 0))
        ImageDraw.Draw(g).text(xy, s, font=f, fill=(*glow, 255), anchor=anchor, stroke_width=stroke + 8, stroke_fill=(*glow, 255))
        img.alpha_composite(g.filter(ImageFilter.GaussianBlur(18)))
    ImageDraw.Draw(img).text(xy, s, font=f, fill=fill, anchor=anchor, stroke_width=stroke, stroke_fill=(0, 0, 0, 255))


out = []
# 13. Waterline ruler: drowned skyline, a big measuring ruler on the left, a glowing water line at +70 M.
img = fit("city-sea.jpg", W, H, .5, .55, 1.05)
d = ImageDraw.Draw(img)
d.rectangle([40, 160, 150, 690], fill=(245, 214, 70, 255), outline=(0, 0, 0, 255), width=4)
for k in range(0, 101, 5):
    y = 690 - k * 5.15
    d.line([40, y, 40 + (70 if k % 10 == 0 else 40), y], fill=(0, 0, 0, 255), width=5 if k % 10 == 0 else 3)
    if k % 10 == 0 and k and 690 - k * 5.15 > 175:
        d.text((118, y), str(k), font=mont(26), fill=(0, 0, 0, 255), anchor="mm")
wl = int(690 - 70 * 5.15)
line = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ImageDraw.Draw(line).rectangle([30, wl - 5, W, wl + 5], fill=(*ICE, 255))
img.alpha_composite(line.filter(ImageFilter.GaussianBlur(10))); img.alpha_composite(line)
text(img, (180, wl - 140), "+70 M", F(ANTON, 120), (255, 255, 255, 255), 9, glow=ICE)
text(img, (1240, 470), "WOULD YOUR", F(ANTON, 96), (255, 255, 255, 255), 8, anchor="ra")
text(img, (1240, 575), "CITY SURVIVE?", F(ANTON, 110), (*ICE, 255), 9, anchor="ra")
out.append(("thumbnail-13-waterline.jpg", img))

# 14. Before / after: the real flood map of Europe today and at +70 m, split on a diagonal.
a = fit("europe-today.jpg", W, H, .42, .6, 1.4); b = fit("europe-70.jpg", W, H, .42, .6, 1.4)
m = Image.new("L", (W, H), 0); ImageDraw.Draw(m).polygon([(700, 0), (W, 0), (W, H), (520, H)], fill=255)
img = Image.composite(b, a, m)
d = ImageDraw.Draw(img); d.line([(700, 0), (520, H)], fill=(255, 255, 255, 255), width=10)
for (x, y, s, c) in [(40, 30, "TODAY", (255, 255, 255)), (1240, 30, "NO ICE", ICE)]:
    text(img, (x, y), s, F(ANTON, 110), (*c, 255), 9, anchor="la" if x < 600 else "ra")
text(img, (W // 2, 640), "LONDON · AMSTERDAM · BERLIN: GONE", mont(40), (255, 255, 255, 255), 7, anchor="mm")
out.append(("thumbnail-14-before-after.jpg", img))

# 15. Melting ice-cube Earth with a short question.
img = fit("earth-cube.jpg", W, H, .5, .5, 1.05)
shade = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ImageDraw.Draw(shade).rectangle([0, 0, 560, H], fill=(0, 0, 0, 120))
img.alpha_composite(shade.filter(ImageFilter.GaussianBlur(60)))
text(img, (50, 150), "ALL THE ICE", F(ANTON, 120), (255, 255, 255, 255), 9)
text(img, (50, 290), "MELTS.", F(ANTON, 150), (*ICE, 255), 10, glow=ICE)
text(img, (54, 500), "HOW HIGH", mont(54), (255, 255, 255, 255), 7)
text(img, (54, 570), "WOULD THE SEA RISE?", mont(54), (255, 255, 255, 255), 7)
out.append(("thumbnail-15-ice-earth.jpg", img))

for fn, im in out:
    im.convert("RGB").save(fn, quality=92); print(fn)
