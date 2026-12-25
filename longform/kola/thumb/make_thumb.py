"""Kola-video thumbnails (no people): warm rock and heat palette, question framing.
Real Mixkit frames (thumb/src/, free licence) + a hand-drawn Earth cutaway; every word is typed here, never generated.
Usage: python3 thumb/make_thumb.py"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

H = Path(__file__).parent
ANTON = str(H.parent.parent / "fonts" / "Anton-Regular.ttf")
MONT = str(H.parent.parent / "motion" / "hyperframes" / "assets" / "fonts" / "Montserrat-Black.ttf")
JBM = str(H.parent.parent / "motion" / "hyperframes" / "assets" / "fonts" / "JetBrainsMono-ExtraBold.ttf")
EMBER, AMBER, WHITE, CYAN = (255, 90, 42), (255, 178, 62), (255, 247, 239), (0, 229, 255)
W, Ht = 1280, 720


def F(n, s):
    f = ImageFont.truetype(n, s)
    if n == MONT:
        f.set_variation_by_name("Black")
    return f


def src(name, c=1.15, b=1.0):
    im = Image.open(H / "src" / f"{name}.jpg").convert("RGB").resize((W, Ht))
    return ImageEnhance.Brightness(ImageEnhance.Contrast(im).enhance(c)).enhance(b)


def text(d, xy, s, font, fill, anchor="la", stroke=3):
    d.text((xy[0] + 5, xy[1] + 6), s, font=font, fill=(0, 0, 0), anchor=anchor, stroke_width=stroke + 3, stroke_fill=(0, 0, 0))
    d.text(xy, s, font=font, fill=fill, anchor=anchor, stroke_width=stroke, stroke_fill=(20, 8, 4))


def slab(d, box, fill=(18, 10, 7)):
    x0, y0, x1, y1 = box
    pts = [(x0, y0 + 10)] + [(x, y0 + (9 if (x // 37) % 2 else 0)) for x in range(x0 + 30, x1, 37)] + [(x1, y0 + 6), (x1, y1), (x0, y1)]
    d.polygon(pts, fill=fill)


def t1():   # the drill bit plunging into molten rock
    top = src("drill-steel", 1.35, 1.25)
    bot = src("lava-molten", 1.25, 1.05)
    m = Image.linear_gradient("L").resize((W, Ht)).point(lambda v: max(0, min(255, int((v - 150) * 2.6))))
    im = Image.composite(bot, top, m)
    d = ImageDraw.Draw(im)
    text(d, (60, 40), "12 KM DOWN", F(ANTON, 150), WHITE)
    slab(d, (55, 230, 760, 340))
    text(d, (80, 238), "THEN IT STOPPED.", F(ANTON, 86), AMBER, stroke=1)
    im.save(H / "thumb_1.jpg", quality=92)


def t2():   # a glowing Earth cutaway with a hair-thin hole
    im = Image.new("RGB", (W, Ht), (10, 6, 5))
    d = ImageDraw.Draw(im)
    for i in range(140):
        r = 120 + i * 7
        d.ellipse([640 - r, 1150 - r, 640 + r, 1150 + r], outline=(int(40 + i * 0.5), int(14 + i * 0.1), 8))
    cx, cy, R = 980, 760, 560
    layers = [(560, (110, 36, 20)), (470, (184, 54, 26)), (300, (226, 84, 28)), (110, (255, 190, 80))]
    glow = Image.new("RGB", (W, Ht), (0, 0, 0))
    dg = ImageDraw.Draw(glow)
    for r, col in layers:
        dg.pieslice([cx - r, cy - r, cx + r, cy + r], 180, 270, fill=col)
    glow = glow.filter(ImageFilter.GaussianBlur(2))
    im = Image.composite(glow, im, glow.convert("L").point(lambda v: 255 if v > 8 else 0))
    d = ImageDraw.Draw(im)
    d.arc([cx - R, cy - R, cx + R, cy + R], 180, 270, fill=(150, 130, 112), width=10)
    hx, hy = cx - int(R * 0.7071), cy - int(R * 0.7071)
    d.line([(hx, hy), (hx + 9, hy + 9)], fill=CYAN, width=6)
    d.ellipse([hx - 34, hy - 34, hx + 34, hy + 34], outline=CYAN, width=5)
    text(d, (50, 50), "12 KM", F(ANTON, 170), CYAN)
    text(d, (55, 250), "OUT OF 6,371", F(ANTON, 90), WHITE)
    text(d, (60, 380), "WHY CAN'T WE", F(MONT, 44), AMBER, stroke=2)
    text(d, (60, 440), "DIG DEEPER?", F(MONT, 44), AMBER, stroke=2)
    im.save(H / "thumb_2.jpg", quality=92)


def t3():   # the apple skin
    im = src("apples-water", 1.15, 1.0)
    d = ImageDraw.Draw(im)
    d.ellipse([175, 300, 245, 370], outline=CYAN, width=6)
    d.line([(245, 330), (520, 250)], fill=CYAN, width=5)
    slab(d, (500, 180, 1240, 300))
    text(d, (525, 192), "THE DEEPEST HOLE EVER", F(ANTON, 78), WHITE, stroke=1)
    text(d, (520, 330), "NOT EVEN", F(ANTON, 150), AMBER)
    text(d, (520, 500), "THE SKIN", F(ANTON, 150), AMBER)
    im.save(H / "thumb_3.jpg", quality=92)


def t4():   # molten rock, the reading that beat them
    im = src("lava-molten", 1.2, 0.9)
    v = Image.new("L", (W, Ht), 0)
    ImageDraw.Draw(v).rectangle([0, 0, 640, Ht], fill=170)
    im = Image.composite(Image.new("RGB", (W, Ht), (8, 4, 3)), im, v.filter(ImageFilter.GaussianBlur(120)))
    d = ImageDraw.Draw(im)
    text(d, (60, 60), "WHAT", F(ANTON, 150), WHITE)
    text(d, (60, 220), "STOPPED", F(ANTON, 150), WHITE)
    text(d, (60, 380), "THEM?", F(ANTON, 150), EMBER)
    d.rounded_rectangle([820, 520, 1220, 660], 14, fill=(18, 10, 7), outline=EMBER, width=5)
    text(d, (1020, 535), "180 °C", F(JBM, 84), WHITE, anchor="ma", stroke=1)
    text(d, (1020, 470), "AT 12 KM", F(MONT, 34), AMBER, anchor="ma", stroke=1)
    im.save(H / "thumb_4.jpg", quality=92)


if __name__ == "__main__":
    for f in (t1, t2, t3, t4):
        f()
    print("thumb_1..4.jpg")
