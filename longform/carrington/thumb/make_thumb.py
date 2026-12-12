"""Thumbnails for "In 1859, the Sun Attacked Earth. It Will Happen Again." in styles not used before on the channel:
16 vintage 'EXTRA!' broadsheet, 17 then-vs-now split (1859 telegraph / modern blackout), 18 real NASA flare with hazard tape.
No people. Usage: python3 make_thumb.py"""
import os
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps, ImageEnhance
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
W, H = 1280, 720
ANTON = os.path.join(HERE, "../../fonts/Anton-Regular.ttf")
SERIF = "/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf"
MONT = os.path.join(HERE, "../../fonts/Montserrat-Black.ttf")
RED, INK, PAPER = (178, 34, 28), (28, 20, 14), (236, 222, 188)
F = ImageFont.truetype


def fit(path, w, h, fx=.5, fy=.5, zoom=1.0):
    im = Image.open(path).convert("RGB"); s = max(w / im.width, h / im.height) * zoom
    im = im.resize((int(im.width * s) + 1, int(im.height * s) + 1), Image.LANCZOS)
    x, y = int((im.width - w) * fx), int((im.height - h) * fy); return im.crop((x, y, x + w, y + h)).convert("RGBA")


def text(img, xy, s, f, fill, stroke=0, sc=(0, 0, 0), anchor="la"):
    ImageDraw.Draw(img).text(xy, s, font=f, fill=fill, anchor=anchor, stroke_width=stroke, stroke_fill=sc)


out = []
# 16. Vintage broadsheet: paper, rules, huge serif headline, a sepia aurora photo.
img = Image.new("RGBA", (W, H), (*PAPER, 255))
noise = Image.effect_noise((W, H), 18).convert("L").point(lambda v: 255 - v // 6)
img = Image.composite(img, Image.new("RGBA", (W, H), (214, 196, 156, 255)), noise)
d = ImageDraw.Draw(img)
text(img, (W // 2, 30), "EXTRA!", F(SERIF, 54), (*RED, 255), anchor="ma")
d.line([40, 96, W - 40, 96], fill=(*INK, 255), width=4); d.line([40, 104, W - 40, 104], fill=(*INK, 255), width=1)
text(img, (W // 2, 112), "THE SKY", F(SERIF, 150), (*INK, 255), anchor="ma")
text(img, (W // 2, 262), "CAUGHT FIRE", F(SERIF, 150), (*RED, 255), anchor="ma")
d.line([40, 430, W - 40, 430], fill=(*INK, 255), width=2)
photo = ImageOps.grayscale(fit("../img/telegraph-poles.jpg", 760, 250, .5, .35, 1.1).convert("RGB"))
photo = ImageOps.colorize(photo, (40, 22, 10), (250, 225, 180)).convert("RGBA")
img.alpha_composite(photo, (40, 446)); d.rectangle([40, 446, 800, 696], outline=(*INK, 255), width=3)
text(img, (830, 450), "SEPT. 2, 1859", F(SERIF, 40), (*INK, 255))
for k, line in enumerate(["TELEGRAPHS SPARK", "MINERS RISE AT", "MIDNIGHT", "IT WILL HAPPEN", "AGAIN"]):
    text(img, (830, 506 + k * 38), line, F(SERIF, 34), (*(RED if k >= 3 else INK), 255))
out.append(("thumbnail-16-broadsheet.jpg", img))

# 17. Then vs now: sepia 1859 telegraph desk with sparks | modern dark city, a jagged lightning split.
a = fit("../img/telegraph-office.jpg", W, H, .7, .5, 1.15)
a = ImageOps.colorize(ImageOps.grayscale(a.convert("RGB")), (30, 16, 6), (255, 220, 160), (140, 100, 60)).convert("RGBA")
b = fit("../img/blackout-city.jpg", W, H, .6, .5, 1.1)
m = Image.new("L", (W, H), 0)
ImageDraw.Draw(m).polygon([(700, 0), (W, 0), (W, H), (560, H), (650, 470), (590, 470), (680, 240), (620, 240)], fill=255)
img = Image.composite(b, a, m)
g = Image.new("RGBA", (W, H), (0, 0, 0, 0))
ImageDraw.Draw(g).line([(700, 0), (620, 240), (680, 240), (590, 470), (650, 470), (560, H)], fill=(255, 210, 120, 255), width=12)
img.alpha_composite(g.filter(ImageFilter.GaussianBlur(10))); img.alpha_composite(g)
text(img, (40, 30), "1859", F(ANTON, 150), (255, 230, 190, 255), 8)
text(img, (W - 40, 30), "TOMORROW?", F(ANTON, 130), (255, 90, 70, 255), 8, anchor="ra")
text(img, (W // 2, 620), "THE SUN WILL DO IT AGAIN", F(ANTON, 76), (255, 255, 255, 255), 8, anchor="mm")
out.append(("thumbnail-17-then-now.jpg", img))

# 18. Real NASA flare (SDO) with hazard tape and a warning label.
img = fit("sdo-frame.jpg", W, H, .5, .5, 1.25)
img = Image.fromarray(__import__("numpy").asarray(ImageEnhance.Contrast(img.convert("RGB")).enhance(1.15))).convert("RGBA")
tape = Image.new("RGBA", (W + 400, 90), (250, 200, 20, 255)); td = ImageDraw.Draw(tape)
for x in range(-100, W + 400, 90):
    td.polygon([(x, 0), (x + 45, 0), (x - 45 + 90 - 45, 90), (x - 90 + 45, 90)], fill=(20, 20, 20, 255))
text(tape, ((W + 400) // 2, 45), "SOLAR STORM WARNING", F(ANTON, 60), (250, 200, 20, 255), 6, (20, 20, 20), anchor="mm")
tape = tape.rotate(-8, expand=True, resample=Image.BICUBIC)
img.alpha_composite(tape, (-200, 470))
text(img, (50, 40), "IT HAPPENED", F(ANTON, 120), (255, 255, 255, 255), 9)
text(img, (50, 175), "IN 1859.", F(ANTON, 120), (255, 255, 255, 255), 9)
text(img, (52, 318), "IT WILL HAPPEN AGAIN.", F(ANTON, 64), (255, 220, 120, 255), 7)
text(img, (W - 20, H - 14), "IMAGE: NASA/SDO", F(MONT, 16), (255, 255, 255, 180), 3, anchor="rd")
out.append(("thumbnail-18-nasa-warning.jpg", img))

for fn, im in out:
    im.convert("RGB").save(fn, quality=92); print(fn)
