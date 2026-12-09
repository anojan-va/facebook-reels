"""Thumbnails for "Yellowstone Is Moving. Here's What Scientists Found" in styles not used before on the channel:
7 evidence board (polaroids + red string), 8 data-chart overlay, 9 split ground cross-section. No people.
Usage: python3 make_thumb.py"""
import os
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
W, H = 1280, 720
ANTON = os.path.join(HERE, "../../fonts/Anton-Regular.ttf")
MONO = "/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-ExtraBold.ttf"
IBLK = "/usr/share/fonts/opentype/inter/Inter-Black.otf"
TEAL, RED, INK = (46, 196, 182), (210, 36, 36), (20, 18, 16)
F = ImageFont.truetype


def fit(path, w, h, fx=.5, fy=.5):
    im = Image.open(path).convert("RGB"); s = max(w / im.width, h / im.height)
    im = im.resize((int(im.width * s) + 1, int(im.height * s) + 1), Image.LANCZOS)
    x, y = int((im.width - w) * fx), int((im.height - h) * fy); return im.crop((x, y, x + w, y + h))


def polaroid(path, w, h, rot, cap=None):
    p = Image.new("RGBA", (w + 30, h + 70), (246, 243, 236, 255))
    p.paste(fit(path, w, h), (15, 15))
    if cap:
        ImageDraw.Draw(p).text((20, h + 24), cap, font=F(MONO, 26), fill=INK)
    sh = Image.new("RGBA", (p.width + 40, p.height + 40), (0, 0, 0, 0))
    ImageDraw.Draw(sh).rectangle([20, 26, p.width + 20, p.height + 26], fill=(0, 0, 0, 150))
    sh = sh.filter(ImageFilter.GaussianBlur(10)); sh.alpha_composite(p, (20, 20))
    return sh.rotate(rot, expand=True, resample=Image.BICUBIC)


out = []
# 7. Evidence board: cork background, three polaroids, red string, sticky-note headline.
img = Image.new("RGBA", (W, H), (150, 110, 70, 255))
cork = Image.effect_noise((W, H), 40).convert("L")
img = Image.composite(Image.new("RGBA", (W, H), (176, 132, 86, 255)), img, cork.point(lambda v: 255 if v > 128 else 0))
img = img.filter(ImageFilter.GaussianBlur(0.8))
pins = []
for (f, x, y, w, h, r, cap) in [("geyser.jpg", 40, 60, 520, 300, -4, "BISCUIT BASIN · 2024"),
                               ("ground.jpg", 610, 330, 330, 220, 5, "EXHIBIT A"),
                               ("caldera.jpg", 860, 40, 360, 220, -3, "CALDERA")]:
    p = polaroid(f, w, h, r, cap); img.alpha_composite(p, (x, y)); pins.append((x + p.width // 2, y + 40))
d = ImageDraw.Draw(img)
d.line([pins[0], pins[1], pins[2]], fill=RED, width=6)
for px, py in pins:
    d.ellipse([px - 13, py - 13, px + 13, py + 13], fill=RED, outline=(80, 10, 10), width=3)
note = Image.new("RGBA", (560, 250), (255, 226, 90, 255)); nd = ImageDraw.Draw(note)
nd.text((30, 18), "YELLOWSTONE", font=F(ANTON, 96), fill=INK)
nd.text((30, 128), "IS MOVING", font=F(ANTON, 96), fill=RED)
note = note.rotate(3, expand=True, resample=Image.BICUBIC)
img.alpha_composite(note, (40, 430))
img.convert("RGB").save("thumbnail-7-evidence.jpg", quality=93); out.append("thumbnail-7-evidence.jpg")

# 8. Data overlay: geyser photo, teal line chart rising off the top, monitor readout.
img = fit("geyser.jpg", W, H, .5, .45).convert("RGBA")
img = Image.alpha_composite(img, Image.new("RGBA", img.size, (0, 10, 14, 120)))
d = ImageDraw.Draw(img)
pts = [(60, 600), (300, 590), (420, 470), (560, 300), (700, 340), (860, 420), (1000, 380), (1220, 90)]
for wdt, col in ((22, (46, 196, 182, 90)), (9, (46, 196, 182, 255))):
    d.line(pts, fill=col, width=wdt, joint="curve")
d.ellipse([1200, 70, 1240, 110], fill=(255, 255, 255, 255))
d.rounded_rectangle([60, 60, 600, 160], 12, fill=(6, 12, 14, 220), outline=TEAL, width=3)
d.text((86, 78), "GROUND HEIGHT ▲ +25 CM", font=F(MONO, 38), fill=TEAL)
d.text((60, 470), "IT'S", font=F(IBLK, 70), fill=(255, 255, 255))
d.text((60, 545), "MOVING.", font=F(IBLK, 120), fill=(255, 255, 255))
img.convert("RGB").save("thumbnail-8-data.jpg", quality=93); out.append("thumbnail-8-data.jpg")

# 9. Split view: real caldera on top, cut-away ground with glowing magma below; label "WHAT'S DOWN THERE?"
img = Image.new("RGB", (W, H))
img.paste(fit("caldera.jpg", W, 330, .5, .55), (0, 0))
under = Image.open("../img/cross-section.jpg").convert("RGB").crop((0, 330, 2048, 1152)).resize((W, H - 330))
img.paste(under, (0, 330))
d = ImageDraw.Draw(img)
d.line([(0, 330), (W, 330)], fill=(255, 255, 255), width=6)
d.rectangle([700, 30, 1240, 150], fill=(255, 255, 255))
d.text((724, 42), "WHAT'S DOWN", font=F(IBLK, 46), fill=INK)
d.text((724, 96), "THERE?", font=F(IBLK, 46), fill=RED)
d.text((880, 640), "ONLY ~15% MELTED", font=F(ANTON, 56), fill=(255, 210, 160))
img.save("thumbnail-9-split.jpg", quality=93); out.append("thumbnail-9-split.jpg")

sheet = Image.new("RGB", (1280, 720), (20, 20, 20))
for i, f in enumerate(out):
    t = Image.open(f).resize((640, 360)); sheet.paste(t, ((i % 2) * 640, (i // 2) * 360))
sheet.save("thumbs-sheet.jpg", quality=88)
print("ok")
