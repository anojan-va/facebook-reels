"""Thumbnails for "The 10 Strangest Planets Ever Discovered" in styles not used before on the channel:
10 podium ranking (#1 #2 #3 planets on glowing pedestals), 11 collectible trading cards, 12 ten-planet ranking grid.
No people. Usage: python3 make_thumb.py"""
import os
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps, ImageEnhance
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
W, H = 1280, 720
ANTON = os.path.join(HERE, "../../fonts/Anton-Regular.ttf")
MONT = os.path.join(HERE, "../../fonts/Montserrat-Black.ttf")
VIOLET, CYAN, GOLD = (180, 108, 255), (143, 233, 255), (255, 200, 60)
F = ImageFont.truetype
IMG = "../img/"


def font_m(size):
    f = F(MONT, size)
    try:
        f.set_variation_by_name("Black")
    except Exception:
        pass
    return f


def fit(path, w, h, fx=.5, fy=.5, zoom=1.0):
    im = Image.open(path).convert("RGB"); s = max(w / im.width, h / im.height) * zoom
    im = im.resize((int(im.width * s) + 1, int(im.height * s) + 1), Image.LANCZOS)
    x, y = int((im.width - w) * fx), int((im.height - h) * fy); return im.crop((x, y, x + w, y + h))


def disc(name, d, fx=.5, fy=.5, zoom=1.0, ring=None):
    """Circular crop of a planet image with an optional glowing ring."""
    im = fit(IMG + name + ".jpg", d, d, fx, fy, zoom).convert("RGBA")
    m = Image.new("L", (d, d), 0); ImageDraw.Draw(m).ellipse([0, 0, d - 1, d - 1], fill=255)
    im.putalpha(m)
    if not ring:
        return im
    pad = 40; out = Image.new("RGBA", (d + 2 * pad, d + 2 * pad), (0, 0, 0, 0))
    g = Image.new("RGBA", out.size, (0, 0, 0, 0))
    ImageDraw.Draw(g).ellipse([pad - 10, pad - 10, pad + d + 10, pad + d + 10], outline=(*ring, 255), width=14)
    out.alpha_composite(g.filter(ImageFilter.GaussianBlur(14))); out.alpha_composite(g)
    out.alpha_composite(im, (pad, pad)); return out


def stars(img, n=400, seed=3):
    import random
    r = random.Random(seed); d = ImageDraw.Draw(img)
    for _ in range(n):
        x, y, b = r.randrange(W), r.randrange(H), r.randrange(80, 255)
        s = r.choice([1, 1, 1, 2]); d.ellipse([x, y, x + s, y + s], fill=(b, b, b, 255))


def text_c(img, xy, s, font, fill, stroke=8, anchor="mm", glow=None):
    if glow:
        g = Image.new("RGBA", img.size, (0, 0, 0, 0))
        ImageDraw.Draw(g).text(xy, s, font=font, fill=(*glow, 255), anchor=anchor, stroke_width=stroke + 6, stroke_fill=(*glow, 255))
        img.alpha_composite(g.filter(ImageFilter.GaussianBlur(16)))
    ImageDraw.Draw(img).text(xy, s, font=font, fill=fill, anchor=anchor, stroke_width=stroke, stroke_fill=(0, 0, 0, 255))


def bg(c1=(36, 16, 64), c2=(6, 4, 12)):
    img = Image.new("RGBA", (W, H), (*c2, 255))
    g = Image.radial_gradient("L").resize((W * 2, H * 2)).crop((W // 2, H // 3, W // 2 + W, H // 3 + H))
    img = Image.composite(img, Image.new("RGBA", (W, H), (*c1, 255)), g)
    stars(img); return img


out = []
# 10. Podium: #1 lava planet on the tall centre pedestal, #2 pulsar planet left, #3 iron-rain planet right.
img = bg()
d = ImageDraw.Draw(img)
for (x, w, h, col, n) in [(60, 280, 150, (120, 130, 160), "2"), (350, 300, 230, GOLD, "1"), (660, 280, 110, (205, 120, 60), "3")]:
    y = H - h
    d.rectangle([x, y, x + w, H], fill=(28, 20, 44, 255), outline=(*col, 255), width=6)
    text_c(img, (x + w // 2, y + min(h, 150) // 2 + 8), "#" + n, F(ANTON, 100 if n == "1" else 76), (*col, 255), stroke=0)
for (name, x, y, dsz, ring, fx, fy, z) in [("pulsar-beams", 60, 300, 280, (143, 233, 255), .5, .5, 1.7),
                                          ("cnc-atmos", 305, 70, 390, GOLD, .5, .5, 1.6),
                                          ("wasp76-split", 660, 340, 280, (255, 150, 60), .5, .5, 1.5)]:
    p = disc(name, dsz, fx, fy, z, ring); img.alpha_composite(p, (x - 40, y - 40))
text_c(img, (1110, 175), "10", F(ANTON, 230), (255, 255, 255, 255), stroke=10, glow=VIOLET)
text_c(img, (1110, 350), "STRANGEST", F(ANTON, 80), (255, 255, 255, 255), stroke=7)
text_c(img, (1110, 450), "PLANETS", F(ANTON, 104), (*VIOLET, 255), stroke=8)
out.append(("thumbnail-10-podium.jpg", img))

# 11. Trading cards: three tilted collectible planet cards with holo borders and one weird fact each.
img = bg((22, 18, 54), (4, 4, 10))
cards = [("tres-black", "TrES-2b", "BLACKER\nTHAN COAL", (143, 233, 255), -9, 70, 190, .55, .5),
         ("wasp76-rain", "WASP-76b", "IT RAINS\nIRON", (255, 150, 60), 0, 445, 170, .5, .45),
         ("k16-twosuns", "KEPLER-16b", "TWO\nSUNS", VIOLET, 9, 820, 190, .45, .5)]
for (name, title, fact, col, rot, x, y, fx, fy) in cards:
    cw, ch = 360, 500
    c = Image.new("RGBA", (cw, ch), (0, 0, 0, 0)); cd = ImageDraw.Draw(c)
    cd.rounded_rectangle([0, 0, cw - 1, ch - 1], 26, fill=(14, 12, 24, 255), outline=(*col, 255), width=10)
    art = fit(IMG + name + ".jpg", cw - 40, 290, fx, fy, 1.25).convert("RGBA"); c.alpha_composite(art, (20, 20))
    cd.rectangle([20, 20, cw - 21, 309], outline=(*col, 255), width=3)
    cd.text((cw // 2, 345), title, font=font_m(34), fill=(*col, 255), anchor="mm")
    for k, line in enumerate(fact.split("\n")):
        cd.text((cw // 2, 405 + k * 52), line, font=F(ANTON, 50), fill=(255, 255, 255, 255), anchor="mm")
    sh = Image.new("RGBA", (cw + 80, ch + 80), (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle([40, 50, cw + 40, ch + 50], 26, fill=(0, 0, 0, 200))
    sh = sh.filter(ImageFilter.GaussianBlur(16)); sh.alpha_composite(c, (40, 40))
    sh = sh.rotate(rot, expand=True, resample=Image.BICUBIC); img.alpha_composite(sh, (x - 40, y - 60))
text_c(img, (W // 2, 62), "THE 10 STRANGEST PLANETS", F(ANTON, 84), (255, 255, 255, 255), stroke=8, glow=VIOLET)
out.append(("thumbnail-11-cards.jpg", img))

# 12. Ranking grid: ten planet portraits #10..#1, the #1 lava world huge with a gold ring and "#1 ?!" tag.
img = bg((40, 14, 30), (5, 3, 8))
small = [("k16-system", .5, .5, 1.3), ("tres-black", .55, .5, 1.4), ("ltt-mirror", .45, .5, 1.5), ("wasp193-puff", .5, .5, 1.5),
         ("wasp12-egg", .4, .5, 1.3), ("gj436-tail", .6, .5, 1.6), ("hd189-blue", .4, .55, 1.6), ("wasp76-split", .5, .5, 1.5),
         ("pulsar-beams", .5, .5, 1.6)]
for i, (name, fx, fy, z) in enumerate(small):
    col, row = i % 3, i // 3
    x, y = 40 + col * 200, 60 + row * 210
    img.alpha_composite(disc(name, 170, fx, fy, z, (110, 80, 170)), (x - 40, y - 40))
    text_c(img, (x + 22, y + 22), f"#{10 - i}", F(ANTON, 44), (255, 255, 255, 255), stroke=5)
img.alpha_composite(disc("cnc-atmos", 480, .5, .5, 1.6, GOLD), (700, 120))
text_c(img, (790, 175), "#1", F(ANTON, 150), (*GOLD, 255), stroke=10, glow=(255, 120, 20))
text_c(img, (980, 670), "STRANGEST PLANETS", F(ANTON, 72), (255, 255, 255, 255), stroke=7, glow=VIOLET)
out.append(("thumbnail-12-grid.jpg", img))

for fn, im in out:
    im.convert("RGB").save(fn, quality=92)
    print(fn)
