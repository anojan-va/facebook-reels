"""Thumbnails for 'What if the Sun disappeared for 24 hours?' (1280x720, no people).
Usage: python3 make_thumb.py -> thumbnail-1-black-sun.jpg, thumbnail-2-switch.jpg, thumbnail-3-frozen.jpg, thumbs-sheet.jpg"""
import os
import sys
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "../../moon/thumb/options"))
sys.path.insert(0, os.path.join(HERE, "../../asteroid-full/thumb"))
os.chdir(os.path.join(HERE, "../../moon/thumb/options"))
from make_options import W, H, INTER, cover, text, vignette  # noqa: E402
os.chdir(os.path.join(HERE, "../../asteroid-full/thumb"))
from make_thumb import arrow  # noqa: E402
os.chdir(HERE)
ANTON = os.path.join(HERE, "../../fonts/Anton-Regular.ttf")
YEL, WHITE = (255, 214, 10, 255), (255, 255, 255, 255)


def pop(img, c=1.1, s=1.15):
    return ImageEnhance.Color(ImageEnhance.Contrast(img.convert("RGB")).enhance(c)).enhance(s).convert("RGBA")


def tag(img, xy, s, size, fill, bg, rot=0):
    f = ImageFont.truetype(INTER, size)
    b = f.getbbox(s)
    t = Image.new("RGBA", (b[2] - b[0] + 60, b[3] - b[1] + 40), (0, 0, 0, 0))
    d = ImageDraw.Draw(t)
    d.rounded_rectangle([0, 0, t.width - 1, t.height - 1], 16, fill=(*bg, 255), outline=(0, 0, 0, 255), width=6)
    d.text((30 - b[0], 20 - b[1]), s, font=f, fill=(*fill, 255))
    img.alpha_composite(t.rotate(rot, expand=True, resample=Image.BICUBIC), xy)

out = []
ORG = (255, 122, 26, 255)
# 1. Black sun over the city: "NO SUN / 24 HOURS".
img = vignette(pop(cover("art-a.jpg", 0.4, 0.35, 1.05)), 0.25)
text(img, (40, 60), "NO SUN", ANTON, 190, WHITE, stroke=10)
text(img, (40, 270), "FOR 24", ANTON, 150, ORG, stroke=10, glow=(255, 110, 0))
text(img, (40, 440), "HOURS", ANTON, 150, ORG, stroke=10, glow=(255, 110, 0))
arrow(img, (520, 610), (780, 380))
img.convert("RGB").save("thumbnail-1-black-sun.jpg", quality=92); out.append("thumbnail-1-black-sun.jpg")

# 2. Half-dead sun: "THE SUN JUST... TURNED OFF".
img = vignette(pop(cover("art-b.jpg", 0.45, 0.5, 1.05)), 0.25)
text(img, (W // 2, 80), "THE SUN JUST", ANTON, 120, WHITE, anchor="mm", stroke=9)
tag(img, (W // 2 - 230, 580), "TURNED OFF", 70, (255, 255, 255), (220, 30, 30), rot=-3)
img.convert("RGB").save("thumbnail-2-switch.jpg", quality=92); out.append("thumbnail-2-switch.jpg")

# 3. Earth drifting: "8 MINUTES LEFT".
img = vignette(pop(cover("art-c.jpg", 0.75, 0.5, 1.1)), 0.25)
text(img, (40, 60), "8 MIN", ANTON, 230, ORG, stroke=10, glow=(255, 110, 0))
text(img, (40, 320), "UNTIL", ANTON, 130, WHITE, stroke=9)
text(img, (40, 470), "DARKNESS", ANTON, 130, WHITE, stroke=9)
img.convert("RGB").save("thumbnail-3-frozen.jpg", quality=92); out.append("thumbnail-3-frozen.jpg")

sheet = Image.new("RGB", (1280, 720), (20, 20, 20))
for i, f in enumerate(out):
    t = Image.open(f).resize((640, 360))
    ImageDraw.Draw(t).rounded_rectangle([12, 300, 70, 350], 12, fill=(255, 214, 10))
    ImageDraw.Draw(t).text((41, 325), str(i + 1), font=ImageFont.truetype(INTER, 40), fill=(0, 0, 0), anchor="mm")
    sheet.paste(t, ((i % 2) * 640, (i // 2) * 360))
sheet.save("thumbs-sheet.jpg", quality=88)
print("ok")
