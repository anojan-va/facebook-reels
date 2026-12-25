"""Animals-video thumbnails (no people): arena / broadcast palette (navy, neon green, red KO). The tardigrade is real
NASA microscopy (Space to Ground, jsc2021m000029, public domain); the meteor and bracket are Mixkit / this video's
own cards. Every word is typed here, never generated. Usage: python3 thumb/make_thumb.py"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont, ImageOps

H = Path(__file__).parent
ANTON = str(H.parent.parent / "fonts" / "Anton-Regular.ttf")
NEON, RED, WHITE, NAVY = (80, 255, 140), (235, 60, 50), (250, 252, 255), (10, 16, 40)
W, Ht = 1280, 720


def src(name, c=1.1, b=1.0):
    im = Image.open(H / "src" / f"{name}.jpg").convert("RGB").resize((W, Ht))
    return ImageEnhance.Brightness(ImageEnhance.Contrast(im).enhance(c)).enhance(b)


def text(d, xy, s, font, fill, anchor="la", stroke=3):
    d.text((xy[0] + 5, xy[1] + 6), s, font=font, fill=(0, 0, 0), anchor=anchor, stroke_width=stroke + 3, stroke_fill=(0, 0, 0))
    d.text(xy, s, font=font, fill=fill, anchor=anchor, stroke_width=stroke, stroke_fill=NAVY)


def bar(d, xy, s, size, fg=NAVY, bg=NEON):
    f = ImageFont.truetype(ANTON, size)
    x, y = xy
    w = f.getlength(s)
    d.polygon([(x - 10 + size * 0.2, y), (x + w + 30, y), (x + w + 30 - size * 0.2, y + size * 1.25), (x - 10, y + size * 1.25)], fill=bg)
    d.text((x + 8, y + size * 0.08), s, font=f, fill=fg)


def t1():   # the water bear, huge
    im = src("tg-side", 1.25, 1.0)
    im = ImageOps.mirror(im)
    v = Image.new("L", (W, Ht), 0)
    ImageDraw.Draw(v).rectangle([0, 0, W, 250], fill=200)
    im = Image.composite(Image.new("RGB", (W, Ht), NAVY), im, v.filter(ImageFilter.GaussianBlur(80)))
    d = ImageDraw.Draw(im)
    text(d, (50, 30), "THE LAST ANIMAL ALIVE?", ImageFont.truetype(ANTON, 112), WHITE)
    bar(d, (60, 580), "0.5 MM · SURVIVED SPACE", 58)
    im.save(H / "thumb_1.jpg", quality=92)


def t2():   # the bracket
    im = src("bracket", 1.05, 1.0)
    d = ImageDraw.Draw(im)
    d.rectangle([620, 0, W, Ht], fill=(12, 20, 48))
    d.rectangle([380, 0, 640, 80], fill=(12, 20, 48))
    text(d, (660, 90), "WHO", ImageFont.truetype(ANTON, 150), WHITE)
    text(d, (660, 260), "SURVIVES", ImageFont.truetype(ANTON, 150), NEON)
    text(d, (660, 430), "THE END?", ImageFont.truetype(ANTON, 150), WHITE)
    im.save(H / "thumb_2.jpg", quality=92)


def t3():   # tardigrade vs the asteroid
    a = src("tg-orange", 1.2, 1.0)
    b = src("meteor-fire", 1.2, 1.05)
    m = Image.new("L", (W, Ht), 0)
    ImageDraw.Draw(m).polygon([(700, 0), (W, 0), (W, Ht), (520, Ht)], fill=255)
    im = Image.composite(b, a, m)
    d = ImageDraw.Draw(im)
    d.line([(700, 0), (520, Ht)], fill=NEON, width=14)
    text(d, (610, 300), "VS", ImageFont.truetype(ANTON, 190), WHITE, anchor="mm", stroke=5)
    bar(d, (40, 610), "WHO WINS?", 62)
    im.save(H / "thumb_3.jpg", quality=92)


def t4():   # cockroach knocked out
    im = src("roach-card", 1.05, 1.0)
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, W, Ht], fill=None)
    lay = Image.new("RGBA", (900, 240), (0, 0, 0, 0))
    dl = ImageDraw.Draw(lay)
    dl.rectangle([6, 6, 894, 234], outline=RED + (255,), width=12)
    dl.text((44, 20), "KNOCKED OUT", font=ImageFont.truetype(ANTON, 150), fill=RED + (255,))
    lay = lay.rotate(-12, expand=True, resample=Image.BICUBIC)
    im.paste(lay, (150, 200), lay)
    text(d, (60, 590), "NOT THE COCKROACH.", ImageFont.truetype(ANTON, 92), WHITE)
    im.save(H / "thumb_4.jpg", quality=92)


if __name__ == "__main__":
    for f in (t1, t2, t3, t4):
        f()
    print("thumb_1..4.jpg")
