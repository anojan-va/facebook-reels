"""Second set of thumbnails for 'What if the world ran out of oil overnight?' in three styles the channel has never used
(clean studio minimal, 2x2 crossed-out grid, magnifier zoom). No people. Usage: python3 make_thumb.py"""
import os
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps
HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(HERE)
W, H = 1280, 720
MONT = os.path.join(HERE, "../../motion/hyperframes/assets/fonts/Montserrat-Black.ttf")
IBLK = "/usr/share/fonts/opentype/inter/Inter-Black.otf"
IBOLD = "/usr/share/fonts/opentype/inter/Inter-Bold.otf"
RED, INK, CREAM = (226, 38, 38), (22, 22, 24), (246, 238, 224)


def fit(path, w, h, fx=0.5, fy=0.5, mirror=False):
    im = Image.open(path).convert("RGB")
    if mirror:
        im = ImageOps.mirror(im)
    s = max(w / im.width, h / im.height)
    im = im.resize((int(im.width * s) + 1, int(im.height * s) + 1), Image.LANCZOS)
    x, y = int((im.width - w) * fx), int((im.height - h) * fy)
    return im.crop((x, y, x + w, y + h))


def F(p, s):
    f = ImageFont.truetype(p, s)
    if p == MONT:
        f.set_variation_by_name("Black")   # the bundled Montserrat is a variable font; default axis is Thin
    return f


out = []
# 1. Clean studio minimal: cream background, the nozzle on the right, quiet black type on the left.
noz = fit("nozzle.jpg", W, H, 0.5, 0.5, mirror=True)
img = Image.new("RGB", (W, H), noz.getpixel((W - 5, 5)))
img.paste(noz.crop((0, 0, W - 330, H)), (330, 0))
bg = noz.getpixel((W - 5, 5))
grad = Image.new("L", (120, H))
for x in range(120):
    ImageDraw.Draw(grad).line([(x, 0), (x, H)], fill=int(255 * (1 - x / 119)))
img.paste(Image.new("RGB", (120, H), bg), (330, 0), grad)   # soften the seam
d = ImageDraw.Draw(img)
d.text((70, 150), "WHAT IF", font=F(IBLK, 40), fill=RED)
d.text((64, 200), "THE LAST", font=F(MONT, 112), fill=INK)
d.text((64, 320), "DROP", font=F(MONT, 150), fill=INK)
d.text((70, 500), "of oil ran out", font=F(IBOLD, 46), fill=(110, 100, 90))
d.text((70, 556), "tonight?", font=F(IBOLD, 46), fill=(110, 100, 90))
d.rectangle([70, 630, 250, 638], fill=RED)
img.save("thumbnail-4-minimal.jpg", quality=93); out.append("thumbnail-4-minimal.jpg")

# 2. 2x2 grid of everyday things, each crossed out, with a round "NO OIL" seal in the middle.
img = Image.new("RGB", (W, H), (255, 255, 255))
g = 8
tw, th = (W - g) // 2, (H - g) // 2
tiles = [("g-plane.jpg", "FLIGHTS"), ("g-food.jpg", "FOOD"), ("g-med.jpg", "MEDICINE"), ("g-car.jpg", "CARS")]
for i, (f, lab) in enumerate(tiles):
    x, y = (i % 2) * (tw + g), (i // 2) * (th + g)
    t = fit(f, tw, th).convert("RGBA")
    ov = Image.new("RGBA", t.size, (0, 0, 0, 0))
    od = ImageDraw.Draw(ov)
    od.rectangle([0, 0, tw, th], fill=(0, 0, 0, 60))
    m = 70
    for a, b in (((m, m), (tw - m, th - m)), ((tw - m, m), (m, th - m))):
        od.line([a, b], fill=(*RED, 235), width=30)
    fl = F(IBLK, 34)
    lw = od.textlength(lab, font=fl)
    od.rounded_rectangle([24, th - 74, 24 + lw + 36, th - 22], 10, fill=(255, 255, 255, 240))
    od.text((42, th - 70), lab, font=fl, fill=(*INK, 255))
    img.paste(Image.alpha_composite(t, ov).convert("RGB"), (x, y))
seal = Image.new("RGBA", (380, 380), (0, 0, 0, 0))
sd = ImageDraw.Draw(seal)
sd.ellipse([10, 10, 370, 370], fill=(*INK, 255), outline=(255, 255, 255, 255), width=12)
for txt, fs, yy in (("NO", 96, 120), ("OIL", 120, 220)):
    f = F(MONT, fs)
    sd.text((190, yy), txt, font=f, fill=(255, 255, 255, 255) if txt == "NO" else (*RED, 255), anchor="mm")
sh = Image.new("RGBA", img.size, (0, 0, 0, 0))
ImageDraw.Draw(sh).ellipse([W // 2 - 180, H // 2 - 170, W // 2 + 200, H // 2 + 210], fill=(0, 0, 0, 140))
img = Image.alpha_composite(img.convert("RGBA"), sh.filter(ImageFilter.GaussianBlur(18)))
img.alpha_composite(seal, (W // 2 - 190, H // 2 - 190))
img.convert("RGB").save("thumbnail-5-grid.jpg", quality=93); out.append("thumbnail-5-grid.jpg")

# 3. Magnifier: frozen motorway, a big zoom bubble on an empty fuel gauge, white caption strip.
img = fit("wide.jpg", W, H, 0.5, 0.6).convert("RGBA")
img = Image.alpha_composite(img, Image.new("RGBA", img.size, (0, 0, 0, 50)))
cx, cy, r = 920, 300, 245
src = (400, 300)                                   # the spot on the road the bubble "zooms" into
d = ImageDraw.Draw(img)
d.ellipse([src[0] - 34, src[1] - 34, src[0] + 34, src[1] + 34], outline=(255, 255, 255, 255), width=7)
d.line([(src[0] + 24, src[1] - 24), (cx - r * 0.72, cy + r * 0.69)], fill=(255, 255, 255, 255), width=7)
d.line([(src[0] + 34, src[1] + 4), (cx - r + 4, cy + 40)], fill=(255, 255, 255, 255), width=7)
bub = fit("gauge.jpg", 2 * r, 2 * r, 0.5, 0.55)
mask = Image.new("L", (2 * r, 2 * r), 0)
ImageDraw.Draw(mask).ellipse([0, 0, 2 * r - 1, 2 * r - 1], fill=255)
shadow = Image.new("RGBA", img.size, (0, 0, 0, 0))
ImageDraw.Draw(shadow).ellipse([cx - r + 10, cy - r + 18, cx + r + 10, cy + r + 18], fill=(0, 0, 0, 170))
img = Image.alpha_composite(img, shadow.filter(ImageFilter.GaussianBlur(16)))
img.paste(bub, (cx - r, cy - r), mask)
ImageDraw.Draw(img).ellipse([cx - r, cy - r, cx + r, cy + r], outline=(255, 255, 255, 255), width=12)
d = ImageDraw.Draw(img)
d.rounded_rectangle([50, 560, 860, 670], 18, fill=(255, 255, 255, 245))
d.text((80, 575), "EVERY TANK ON EARTH", font=F(IBLK, 58), fill=INK)
d.rounded_rectangle([50, 488, 330, 548], 12, fill=(*RED, 255))
d.text((68, 494), "OVERNIGHT", font=F(IBLK, 40), fill=(255, 255, 255))
img.convert("RGB").save("thumbnail-6-zoom.jpg", quality=93); out.append("thumbnail-6-zoom.jpg")

sheet = Image.new("RGB", (1280, 720), (20, 20, 20))
for i, f in enumerate(out):
    t = Image.open(f).resize((640, 360))
    ImageDraw.Draw(t).rounded_rectangle([12, 300, 70, 350], 12, fill=(255, 214, 10))
    ImageDraw.Draw(t).text((41, 325), str(i + 4), font=F(IBLK, 40), fill=(0, 0, 0), anchor="mm")
    sheet.paste(t, ((i % 2) * 640, (i // 2) * 360))
sheet.save("thumbs-sheet-2.jpg", quality=88)
print("ok")
