"""Lightning-video thumbnails (no people): high-speed freeze-frame, bolt vs Sun split, antimatter beam, fulgurite.
Real Mixkit lightning frames (thumb/src/) + AI stills; every word is typed here, never generated.
Usage: python3 thumb/make_thumb.py"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

H = Path(__file__).parent
ANTON = str(H.parent.parent / "fonts" / "Anton-Regular.ttf")
MONT = str(H.parent.parent / "motion" / "hyperframes" / "assets" / "fonts" / "Montserrat-Black.ttf")
JBM = str(H.parent.parent / "motion" / "hyperframes" / "assets" / "fonts" / "JetBrainsMono-ExtraBold.ttf")
VIOLET, WHITE, ORANGE, RED = (190, 150, 255), (255, 255, 255), (255, 150, 40), (255, 70, 90)
W, Ht = 1280, 720


def F(n, s):
    f = ImageFont.truetype(n, s)
    if n == MONT:
        f.set_variation_by_name("Black")
    return f


def cover(p, focus=(.5, .5)):
    im = Image.open(p).convert("RGB")
    s = max(W / im.width, Ht / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    x = int((im.width - W) * focus[0]); y = int((im.height - Ht) * focus[1])
    return im.crop((x, y, x + W, y + Ht))


def outlined(d, xy, t, f, fill, w=8, stroke=(0, 0, 0)):
    d.text(xy, t, font=f, fill=fill, stroke_width=w, stroke_fill=stroke)


def glow(im, xy, t, f, fill, r=16):
    g = Image.new("RGBA", im.size, (0, 0, 0, 0))
    ImageDraw.Draw(g).text(xy, t, font=f, fill=fill + (255,))
    g = g.filter(ImageFilter.GaussianBlur(r))
    im.paste(g, (0, 0), g)
    outlined(ImageDraw.Draw(im), xy, t, f, fill, w=5)


def freeze_frame():
    im = cover(H / "src" / "bolt-cloud.jpg", focus=(.5, .5))
    im = ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(1.3)).enhance(1.15)
    d = ImageDraw.Draw(im, "RGBA")
    d.rectangle([0, 0, W, 92], fill=(0, 0, 0, 150))
    d.ellipse([30, 30, 58, 58], fill=RED)
    outlined(d, (74, 24), "REC", F(MONT, 34), WHITE, w=3)
    outlined(d, (650, 18), "T + 0.021 S", F(JBM, 54), WHITE, w=4)
    for x0, y0 in ((24, 110), (W - 84, 110), (24, Ht - 84), (W - 84, Ht - 84)):     # camera frame corners
        dx = 60 if x0 < W / 2 else -60; dy = 60 if y0 < Ht / 2 else -60
        x, y = (x0 if dx > 0 else x0 + 60), (y0 if dy > 0 else y0 + 60)
        d.line([x, y, x + dx, y], fill=WHITE, width=6); d.line([x, y, x, y + dy], fill=WHITE, width=6)
    glow(im, (60, 430), "ONE BOLT.", F(ANTON, 130), WHITE)
    glow(im, (60, 570), "SLOWED DOWN.", F(ANTON, 96), VIOLET)
    im.save(H / "thumbnail-30-freeze-frame.jpg", quality=92)


def bolt_vs_sun():
    a = cover(H / "src" / "bolt-big.jpg", focus=(.5, .5)).resize((W // 2, Ht))
    a = ImageEnhance.Brightness(a).enhance(1.15)
    b = cover(H.parent / "img" / "sun-surface.jpg", focus=(.5, .5)).resize((W // 2, Ht))
    im = Image.new("RGB", (W, Ht)); im.paste(a.crop((0, 0, W // 2, Ht)), (0, 0)); im.paste(b, (W // 2, 0))
    d = ImageDraw.Draw(im)
    d.rectangle([W // 2 - 4, 0, W // 2 + 4, Ht], fill=WHITE)
    glow(im, (40, 40), "30,000°C", F(ANTON, 120), WHITE)
    glow(im, (W // 2 + 40, 40), "5,500°C", F(ANTON, 120), WHITE)
    outlined(d, (40, 200), "LIGHTNING", F(MONT, 40), VIOLET, w=5)
    outlined(d, (W // 2 + 40, 200), "THE SUN'S SURFACE", F(MONT, 40), ORANGE, w=5)
    glow(im, (330, 560), "5× HOTTER", F(ANTON, 130), VIOLET)
    im.save(H / "thumbnail-31-bolt-vs-sun.jpg", quality=92)


def antimatter():
    im = cover(H.parent / "img" / "antimatter-beam.jpg", focus=(.5, .45))
    im = ImageEnhance.Contrast(im).enhance(1.15)
    glow(im, (40, 60), "STORMS", F(ANTON, 150), WHITE)
    glow(im, (40, 230), "MAKE", F(ANTON, 150), WHITE)
    glow(im, (40, 400), "ANTIMATTER", F(ANTON, 150), VIOLET)
    im.save(H / "thumbnail-32-antimatter.jpg", quality=92)


def fulgurite():
    im = cover(H.parent / "img" / "fulgurite.jpg", focus=(.5, .5))
    im = ImageEnhance.Contrast(ImageEnhance.Brightness(im).enhance(1.05)).enhance(1.2)
    d = ImageDraw.Draw(im)
    outlined(d, (50, 40), "LIGHTNING", F(ANTON, 120), WHITE)
    outlined(d, (50, 175), "LEFT THIS", F(ANTON, 120), VIOLET)
    outlined(d, (50, 310), "IN THE SAND", F(ANTON, 86), WHITE)
    im.save(H / "thumbnail-33-fulgurite.jpg", quality=92)


if __name__ == "__main__":
    freeze_frame(); bolt_vs_sun(); antimatter(); fulgurite()
