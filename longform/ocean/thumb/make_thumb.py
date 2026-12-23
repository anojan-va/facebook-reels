"""Ocean-video thumbnails (no people): sonar lock-on, true-scale depth ruler, the bag in a spotlight, face-on anglerfish.
Real NOAA Ocean Exploration frames (thumb/src/) + one AI still; all words are typed here, never generated.
Usage: python3 thumb/make_thumb.py"""
import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

H = Path(__file__).parent
ANTON = str(H.parent.parent / "fonts" / "Anton-Regular.ttf")
MONT = str(H.parent.parent / "motion" / "hyperframes" / "assets" / "fonts" / "Montserrat-Black.ttf")
CYAN, RED, WHITE = (60, 240, 200), (240, 55, 50), (255, 255, 255)
W, Ht = 1280, 720


def F(n, s):
    return ImageFont.truetype(n, s)


def cover(p, focus=(.5, .5)):
    im = Image.open(p).convert("RGB")
    s = max(W / im.width, Ht / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    x = int((im.width - W) * focus[0]); y = int((im.height - Ht) * focus[1])
    return im.crop((x, y, x + W, y + Ht))


def vignette(im, k=0.75):
    m = Image.new("L", (W, Ht), 0)
    ImageDraw.Draw(m).ellipse([-W * .25, -Ht * .35, W * 1.25, Ht * 1.35], fill=255)
    m = m.filter(ImageFilter.GaussianBlur(160))
    dark = ImageEnhance.Brightness(im).enhance(1 - k)
    return Image.composite(im, dark, m)


def outlined(d, xy, t, f, fill, w=8, stroke=(0, 0, 0)):
    d.text(xy, t, font=f, fill=fill, stroke_width=w, stroke_fill=stroke)


def glow_text(im, xy, t, f, fill):
    g = Image.new("RGBA", im.size, (0, 0, 0, 0))
    ImageDraw.Draw(g).text(xy, t, font=f, fill=fill + (255,))
    g = g.filter(ImageFilter.GaussianBlur(14))
    im.paste(g, (0, 0), g)
    d = ImageDraw.Draw(im)
    outlined(d, xy, t, f, fill, w=5)


def sonar_lock():
    im = cover(H / "src" / "fangtooth-crop-2.jpg", focus=(.3, .6))
    im = ImageEnhance.Contrast(ImageEnhance.Brightness(im).enhance(0.75)).enhance(1.25)
    im = vignette(im, 0.7)
    d = ImageDraw.Draw(im, "RGBA")
    cx, cy = 545, 425
    for r, a in ((110, 255), (175, 150), (245, 80)):
        d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=CYAN + (a,), width=5)
    for ang in (0, 90, 180, 270):
        x1, y1 = cx + 125 * math.cos(math.radians(ang)), cy + 125 * math.sin(math.radians(ang))
        x2, y2 = cx + 165 * math.cos(math.radians(ang)), cy + 165 * math.sin(math.radians(ang))
        d.line([x1, y1, x2, y2], fill=CYAN, width=6)
    glow_text(im, (830, 110), "11 KM", F(ANTON, 190), WHITE)
    d = ImageDraw.Draw(im)
    outlined(d, (830, 360), "WHAT'S", F(ANTON, 110), CYAN)
    outlined(d, (830, 490), "DOWN THERE?", F(ANTON, 72), CYAN)
    im.save(H / "thumbnail-26-sonar-lock.jpg", quality=92)


def depth_ruler():
    im = cover(H.parent / "img" / "plastic-bag-deep.jpg", focus=(.5, .6))
    im = ImageEnhance.Brightness(im).enhance(0.85)
    d = ImageDraw.Draw(im, "RGBA")
    x0, x1, y0, y1 = 70, 130, 50, 630
    for i in range(y1 - y0):
        t = i / (y1 - y0)
        c = (int(70 * (1 - t)), int(200 * (1 - t) + 20), int(255 * (1 - t) + 40))
        d.line([x0, y0 + i, x1, y0 + i], fill=c)
    d.rectangle([x0, y0, x1, y1], outline=WHITE, width=4)
    y = lambda m: y0 + (y1 - y0) * m / 11000
    marks = [(1000, "SUNLIGHT ENDS", WHITE), (8336, "LAST FISH", WHITE), (10898, "A PLASTIC BAG", RED)]
    for m, lab, col in marks:
        d.line([x1, y(m), x1 + 40, y(m)], fill=col, width=6)
        outlined(d, (x1 + 52, y(m) - 34), lab, F(ANTON, 52), col, w=6)
        outlined(d, (x1 + 54, y(m) + 22), f"{m:,} M", F(MONT, 30), WHITE, w=5)
    outlined(d, (x0 - 10, y1 + 2 - 30), "", F(MONT, 10), WHITE)
    outlined(d, (640, 60), "DRAWN", F(ANTON, 110), WHITE)
    outlined(d, (640, 180), "TO SCALE", F(ANTON, 110), CYAN)
    im.save(H / "thumbnail-27-depth-ruler.jpg", quality=92)


def bag_spotlight():
    im = cover(H.parent / "img" / "plastic-bag-deep.jpg", focus=(.5, .55))
    im = vignette(ImageEnhance.Contrast(im).enhance(1.2), 0.8)
    d = ImageDraw.Draw(im, "RGBA")
    bx, by, r = 760, 470, 175
    for k in range(3):
        d.ellipse([bx - r - k * 3, by - r - k * 3, bx + r + k * 3, by + r + k * 3], outline=RED, width=8)
    outlined(d, (50, 50), "FOUND", F(ANTON, 150), WHITE)
    outlined(d, (50, 220), "11 KM", F(ANTON, 150), CYAN)
    outlined(d, (50, 390), "DOWN.", F(ANTON, 150), WHITE)
    im.save(H / "thumbnail-28-bag-spotlight.jpg", quality=92)


def angler_face():
    im = cover(H / "src" / "anglerfish-3.jpg", focus=(.35, .4))
    im = ImageEnhance.Color(ImageEnhance.Contrast(im).enhance(1.2)).enhance(1.15)
    im = vignette(im, 0.6)
    d = ImageDraw.Draw(im)
    outlined(d, (760, 90), "IT LIVES", F(ANTON, 130), WHITE)
    outlined(d, (760, 240), "WHERE", F(ANTON, 130), WHITE)
    outlined(d, (760, 390), "LIGHT", F(ANTON, 130), CYAN)
    outlined(d, (760, 590), "NEVER GOES", F(ANTON, 80), CYAN)
    im.save(H / "thumbnail-29-angler-face.jpg", quality=92)


if __name__ == "__main__":
    sonar_lock(); depth_ruler(); bag_spotlight(); angler_face()
