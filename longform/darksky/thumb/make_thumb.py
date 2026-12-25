"""Dark-sky thumbnails (no people): blackboard + night-sky palette, chalk handwriting, pastel chalk pink / yellow.
Real Mixkit frames (thumb/src/, free licence); every word is typed here, never generated.
Usage: python3 thumb/make_thumb.py"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

H = Path(__file__).parent
FONTS = H.parent.parent / "fonts"
ANTON, CHALK, BRUSH = str(FONTS / "Anton-Regular.ttf"), str(FONTS / "PatrickHand-Regular.ttf"), str(FONTS / "CaveatBrush-Regular.ttf")
PINK, YEL, WHITE, BOARD = (255, 168, 200), (255, 231, 160), (240, 242, 236), (30, 41, 40)
W, Ht = 1280, 720


def src(name, c=1.1, b=1.0):
    im = Image.open(H / "src" / f"{name}.jpg").convert("RGB").resize((W, Ht))
    return ImageEnhance.Brightness(ImageEnhance.Contrast(im).enhance(c)).enhance(b)


def text(d, xy, s, font, fill, anchor="la", stroke=3):
    d.text((xy[0] + 4, xy[1] + 5), s, font=font, fill=(0, 0, 0), anchor=anchor, stroke_width=stroke + 3, stroke_fill=(0, 0, 0))
    d.text(xy, s, font=font, fill=fill, anchor=anchor, stroke_width=stroke, stroke_fill=(8, 10, 14))


def chalk(im, xy, s, font, fill, wobble=None):
    lay = Image.new("RGBA", im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    d.text(xy, s, font=font, fill=fill + (255,))
    if wobble:
        x0, y0, x1 = wobble
        d.line([(x0 + (x1 - x0) * t / 10, y0 + (5 if t % 2 else -4)) for t in range(11)], fill=fill + (255,), width=7)
    a = np.asarray(lay).copy()
    a[..., 3] = (a[..., 3] * np.random.default_rng(len(s)).uniform(0.72, 1.0, a.shape[:2])).astype(np.uint8)
    im.paste(Image.fromarray(a), (0, 0), Image.fromarray(a))


def t1():   # the sky split: blazing vs dark
    dark = src("many-stars", 1.2, 1.05)
    st = np.asarray(dark.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.5))).astype(np.float32)
    xs, ys = np.meshgrid(np.linspace(-1, 1, W), np.linspace(-1, 1, Ht))
    halo = np.exp(-((xs + 0.6) ** 2 + (ys + 0.1) ** 2) * 1.2)[..., None]
    bright = np.clip(st * 2.6 + np.array([255, 190, 110]) * (0.18 + 0.6 * halo), 0, 255).astype(np.uint8)
    bright = Image.fromarray(bright)
    m = Image.linear_gradient("L").rotate(90).resize((W, Ht)).point(lambda v: 255 if v > 128 else 0).filter(ImageFilter.GaussianBlur(30))
    im = Image.composite(dark, bright, m)
    d = ImageDraw.Draw(im)
    d.text((60, 60), "SHOULD", font=ImageFont.truetype(ANTON, 120), fill=(60, 40, 20))
    d.text((60, 190), "BE THIS", font=ImageFont.truetype(ANTON, 120), fill=(60, 40, 20))
    text(d, (700, 380), "WHY IS IT", ImageFont.truetype(ANTON, 110), WHITE)
    text(d, (700, 510), "DARK?", ImageFont.truetype(ANTON, 140), PINK)
    im.save(H / "thumb_1.jpg", quality=92)


def t2():   # blackboard puzzle
    im = src("board", 1.0, 1.0)
    d = ImageDraw.Draw(im)
    d.rectangle([40, 40, W - 40, Ht - 40], fill=BOARD)
    for i in range(18):
        d.ellipse([900 + (i * 97) % 320, 120 + (i * 151) % 420, 930 + (i * 97) % 320, 150 + (i * 151) % 420], outline=WHITE, width=3)
    d.line([(1050, 330), (1235, 200)], fill=YEL, width=4)
    d.line([(1050, 330), (1220, 520)], fill=YEL, width=4)
    d.ellipse([1040, 320, 1060, 340], fill=PINK)
    chalk(im, (90, 90), "The night sky", ImageFont.truetype(BRUSH, 120), WHITE)
    chalk(im, (90, 230), "shouldn't be dark.", ImageFont.truetype(BRUSH, 120), WHITE)
    chalk(im, (90, 430), "So why is it?", ImageFont.truetype(BRUSH, 130), PINK, wobble=(95, 590, 640))
    im.save(H / "thumb_2.jpg", quality=92)


def t3():   # the Milky Way: it isn't actually dark
    im = src("desert-stars", 1.25, 1.15)
    d = ImageDraw.Draw(im)
    text(d, (60, 60), "THE NIGHT", ImageFont.truetype(ANTON, 130), WHITE)
    text(d, (60, 210), "ISN'T DARK.", ImageFont.truetype(ANTON, 130), YEL)
    chalk(im, (66, 400), "you just can't see it", ImageFont.truetype(BRUSH, 86), PINK)
    im.save(H / "thumb_3.jpg", quality=92)


def t4():   # a candle in the dark: the horror writer who solved it
    im = src("candle", 1.15, 1.0)
    d = ImageDraw.Draw(im)
    text(d, (60, 70), "A HORROR WRITER", ImageFont.truetype(ANTON, 100), WHITE)
    text(d, (60, 200), "SOLVED IT", ImageFont.truetype(ANTON, 150), PINK)
    chalk(im, (64, 400), "astronomers couldn't", ImageFont.truetype(BRUSH, 72), YEL)
    im.save(H / "thumb_4.jpg", quality=92)


if __name__ == "__main__":
    for f in (t1, t2, t3, t4):
        f()
    print("thumb_1..4.jpg")
