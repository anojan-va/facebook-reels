"""Sleep-video thumbnails (no people): case-file palette (cream paper, highlighter yellow, red stamp), real Mixkit
frames (thumb/src/, free licence: clock, hourglass, coffee); every word is typed here, never generated.
Usage: python3 thumb/make_thumb.py"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

H = Path(__file__).parent
ANTON = str(H.parent.parent / "fonts" / "Anton-Regular.ttf")
JBM = str(H.parent.parent / "motion" / "hyperframes" / "assets" / "fonts" / "JetBrainsMono-ExtraBold.ttf")
YEL, RED, PAPER, INK, WHITE = (255, 226, 90), (196, 44, 36), (239, 230, 210), (30, 26, 20), (255, 250, 240)
W, Ht = 1280, 720


def src(name, c=1.1, b=1.0):
    im = Image.open(H / "src" / f"{name}.jpg").convert("RGB").resize((W, Ht))
    return ImageEnhance.Brightness(ImageEnhance.Contrast(im).enhance(c)).enhance(b)


def text(d, xy, s, font, fill, anchor="la", stroke=3, sh=True):
    if sh:
        d.text((xy[0] + 5, xy[1] + 6), s, font=font, fill=(0, 0, 0), anchor=anchor, stroke_width=stroke + 3, stroke_fill=(0, 0, 0))
    d.text(xy, s, font=font, fill=fill, anchor=anchor, stroke_width=stroke, stroke_fill=(10, 8, 6))


def hl(d, box, col=YEL):
    x0, y0, x1, y1 = box
    d.polygon([(x0, y0 + 6), (x1, y0), (x1 - 4, y1), (x0 + 3, y1 - 5)], fill=col)


def stamp(im, xy, s, size=74, rot=-12):
    f = ImageFont.truetype(ANTON, size)
    w = int(f.getlength(s)) + 60
    lay = Image.new("RGBA", (w, size + 50), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    d.rectangle([4, 4, w - 5, size + 45], outline=RED + (235,), width=8)
    d.text((30, 14), s, font=f, fill=RED + (235,))
    lay = lay.rotate(rot, expand=True, resample=Image.BICUBIC)
    im.paste(lay, xy, lay)


def t1():   # the wall clock + highlighted hours
    im = src("clock-wall", 1.15, 0.95)
    v = Image.new("L", (W, Ht), 0)
    ImageDraw.Draw(v).rectangle([0, 0, 560, Ht], fill=200)
    im = Image.composite(Image.new("RGB", (W, Ht), (10, 8, 6)), im, v.filter(ImageFilter.GaussianBlur(90)))
    d = ImageDraw.Draw(im)
    f = ImageFont.truetype(ANTON, 170)
    hl(d, (40, 110, 70 + int(f.getlength("264")), 300))
    d.text((55, 80), "264", font=f, fill=INK)
    text(d, (55, 320), "HOURS", ImageFont.truetype(ANTON, 130), WHITE)
    text(d, (58, 490), "NO SLEEP.", ImageFont.truetype(ANTON, 96), YEL)
    im.save(H / "thumb_1.jpg", quality=92)


def t2():   # the case file on the desk
    im = src("coffee-beans", 1.1, 0.55).filter(ImageFilter.GaussianBlur(3))
    pg = Image.new("RGBA", (860, 560), PAPER + (255,))
    d = ImageDraw.Draw(pg)
    for y in range(120, 560, 46):
        d.line([(0, y), (860, y)], fill=(159, 182, 201), width=2)
    d.line([(0, 104), (860, 104)], fill=(201, 91, 82), width=3)
    d.text((40, 38), "CASE FILE · SAN DIEGO · 1964", font=ImageFont.truetype(JBM, 30), fill=(107, 93, 72))
    f = ImageFont.truetype(ANTON, 150)
    hl(d, (34, 150, 70 + int(f.getlength("11 DAYS")), 330))
    d.text((48, 130), "11 DAYS", font=f, fill=INK)
    d.text((48, 360), "AWAKE. WHAT HAPPENED", font=ImageFont.truetype(ANTON, 66), fill=INK)
    d.text((48, 440), "TO HIS BRAIN?", font=ImageFont.truetype(ANTON, 66), fill=RED)
    pg = pg.rotate(2.5, expand=True, resample=Image.BICUBIC)
    sh = Image.new("RGBA", pg.size, (0, 0, 0, 0))
    sh.paste((0, 0, 0, 190), (0, 0), pg.split()[3])
    sh = sh.filter(ImageFilter.GaussianBlur(24))
    im.paste(sh, (230, 100), sh)
    im.paste(pg, (210, 70), pg)
    stamp(im, (900, 545), "TRUE CASE", 64, -8)
    im.save(H / "thumb_2.jpg", quality=92)


def t3():   # the hourglass running out
    im = src("hourglass", 1.2, 1.15)
    d = ImageDraw.Draw(im)
    text(d, (60, 60), "HOW LONG", ImageFont.truetype(ANTON, 150), WHITE)
    text(d, (60, 230), "CAN YOU", ImageFont.truetype(ANTON, 150), WHITE)
    f = ImageFont.truetype(ANTON, 150)
    hl(d, (50, 420, 90 + int(f.getlength("LAST?")), 590))
    d.text((66, 395), "LAST?", font=f, fill=INK)
    im.save(H / "thumb_3.jpg", quality=92)


def t4():   # clock close-up, the record stamp
    im = src("clock-close", 1.15, 0.8)
    d = ImageDraw.Draw(im)
    d.rectangle([0, 470, W, Ht], fill=(14, 11, 8))
    text(d, (60, 495), "THE TEEN WHO DIDN'T SLEEP", ImageFont.truetype(ANTON, 92), WHITE, stroke=1)
    text(d, (64, 615), "FOR 11 DAYS", ImageFont.truetype(ANTON, 70), YEL, stroke=1)
    stamp(im, (760, 120), "264 HRS", 120, -14)
    im.save(H / "thumb_4.jpg", quality=92)


if __name__ == "__main__":
    for f in (t1, t2, t3, t4):
        f()
    print("thumb_1..4.jpg")
