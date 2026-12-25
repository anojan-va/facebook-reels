"""Moon-night thumbnails (no people): the real Apollo 11 bootprint (NASA AS11-40-5878, public domain) on the lunar soil.
Four styles new to the channel: helmet-HUD readout, choose-your-path A/B buttons, black-sky minimal with Earth,
mission-day counter. Every word is typed here, never generated.
Usage: python3 thumb/make_thumb.py"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

H = Path(__file__).parent
ANTON = str(H.parent.parent / "fonts" / "Anton-Regular.ttf")
MONT = str(H.parent.parent / "motion" / "hyperframes" / "assets" / "fonts" / "Montserrat-Black.ttf")
JBM = str(H.parent.parent / "motion" / "hyperframes" / "assets" / "fonts" / "JetBrainsMono-ExtraBold.ttf")
ORANGE, WHITE, GREEN, RED = (255, 140, 40), (255, 255, 255), (61, 220, 132), (255, 70, 60)
W, Ht = 1280, 720
PRINT = H / "src" / "as11-40-5878.jpg"


def F(n, s):
    f = ImageFont.truetype(n, s)
    if n == MONT:
        f.set_variation_by_name("Black")
    return f


def base(scale=1.0, cx=0.62, cy=0.66, out_x=0.68, out_y=0.62, contrast=1.25, bright=0.92):
    """Place the bootprint (centre at cx, cy of the photo) at (out_x, out_y) of the frame."""
    im = Image.open(PRINT).convert("RGB")
    s = W / im.width * 1.25 * scale
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    x = int(im.width * cx - W * out_x); y = int(im.height * cy - Ht * out_y)
    x = max(0, min(im.width - W, x)); y = max(0, min(im.height - Ht, y))
    im = im.crop((x, y, x + W, y + Ht))
    im = ImageEnhance.Contrast(im).enhance(contrast)
    im = ImageEnhance.Brightness(im).enhance(bright)
    # warm "apollo" tint, like the video's grade
    r, g, b = im.split()
    im = Image.merge("RGB", (r.point(lambda v: min(255, int(v * 1.05 + 4))), g, b.point(lambda v: int(v * 0.92))))
    return im


def vignette(im, strength=0.75, side=None):
    m = Image.new("L", (W, Ht), 0)
    d = ImageDraw.Draw(m)
    for i in range(60):
        k = i / 60
        d.rectangle([int(W * k * 0.25), int(Ht * k * 0.25), int(W * (1 - k * 0.25)), int(Ht * (1 - k * 0.25))], fill=int(255 * k))
    m = m.filter(ImageFilter.GaussianBlur(80))
    dark = Image.new("RGB", (W, Ht), (0, 0, 0))
    out = Image.composite(im, dark, m.point(lambda v: int(255 - (255 - v) * strength)))
    if side == "left":
        g = Image.linear_gradient("L").rotate(90).resize((W, Ht))
        out = Image.composite(out, dark, g.point(lambda v: int(min(255, v * 1.6))))
    return out


def text(d, xy, s, font, fill, anchor="la", stroke=0, sfill=(0, 0, 0), shadow=True):
    if shadow:
        d.text((xy[0] + 5, xy[1] + 6), s, font=font, fill=(0, 0, 0), anchor=anchor, stroke_width=stroke + 2, stroke_fill=(0, 0, 0))
    d.text(xy, s, font=font, fill=fill, anchor=anchor, stroke_width=stroke, stroke_fill=sfill)


def brackets(d, box, col=ORANGE, L=46, w=6):
    x0, y0, x1, y1 = box
    for ax, ay, bx, by in ((x0, y0, x0 + L, y0), (x0, y0, x0, y0 + L), (x1, y0, x1 - L, y0), (x1, y0, x1, y0 + L),
                           (x0, y1, x0 + L, y1), (x0, y1, x0, y1 - L), (x1, y1, x1 - L, y1), (x1, y1, x1, y1 - L)):
        d.line([(ax, ay), (bx, by)], fill=col, width=w)


def t1():   # helmet HUD readout: brackets lock onto the print, a temperature reading
    im = vignette(base(1.0, out_x=0.70, out_y=0.58), 0.8, side="left")
    d = ImageDraw.Draw(im)
    brackets(d, (715, 225, 1150, 650))
    text(d, (715, 178), "TRACK 001 · LOCKED", F(JBM, 26), ORANGE, shadow=False)
    text(d, (60, 70), "ONE NIGHT", F(ANTON, 150), WHITE, stroke=2)
    text(d, (60, 245), "ALONE", F(ANTON, 150), ORANGE, stroke=2)
    text(d, (66, 450), "−173 °C", F(JBM, 92), WHITE)
    text(d, (70, 565), "FOR 14 DAYS", F(MONT, 40), (230, 225, 215))
    im.save(H / "thumb_1.jpg", quality=92)


def t2():   # choose your path: two answer buttons over the print
    im = vignette(base(0.95, out_x=0.50, out_y=0.66), 0.7)
    d = ImageDraw.Draw(im)
    text(d, (W // 2, 40), "COULD YOU SURVIVE?", F(ANTON, 118), WHITE, anchor="ma", stroke=2)
    for k, (L, s, c) in enumerate((("A", "AIRLOCK 20 MIN", GREEN), ("B", "RUN FOR IT", RED))):
        x0 = 60 if k == 0 else W - 60 - 420
        y0 = 470
        d.rounded_rectangle([x0, y0, x0 + 420, y0 + 170], 18, fill=(10, 10, 12), outline=c, width=6)
        text(d, (x0 + 30, y0 + 18), L, F(ANTON, 120), c, shadow=False)
        text(d, (x0 + 125, y0 + 62), s, F(MONT, 40), WHITE, shadow=False)
    im.save(H / "thumb_2.jpg", quality=92)


def t3():   # black-sky minimal: the print small at the bottom, a tiny Earth far away, two words
    im = Image.new("RGB", (W, Ht), (0, 0, 0))
    ground = base(0.82, out_x=0.62, out_y=0.70, contrast=1.3, bright=0.95)
    g = ground.crop((0, int(Ht * 0.42), W, Ht))
    mask = Image.linear_gradient("L").resize((W, g.height)).point(lambda v: min(255, int(v * 2.2)))
    im.paste(g, (0, int(Ht * 0.42)), mask)
    d = ImageDraw.Draw(im)
    for i, (x, y) in enumerate(((140, 60), (330, 140), (520, 40), (900, 90), (1180, 30), (1050, 200), (240, 250), (760, 180))):
        d.ellipse([x, y, x + 3, y + 3], fill=(200, 200, 210))
    e = Image.open(H / "src" / "earth.png").convert("RGBA") if (H / "src" / "earth.png").exists() else None
    if e:
        e.thumbnail((120, 120))
        im.paste(e, (1040, 70), e)
    text(d, (70, 70), "14 DAYS", F(ANTON, 170), WHITE, stroke=2)
    text(d, (76, 270), "OF DARKNESS", F(ANTON, 96), ORANGE, stroke=1)
    im.save(H / "thumb_3.jpg", quality=92)


def t4():   # mission-day counter
    im = vignette(base(1.15, out_x=0.36, out_y=0.62), 0.75)
    d = ImageDraw.Draw(im)
    d.rectangle([760, 0, W, Ht], fill=(8, 8, 10))
    d.line([(760, 0), (760, Ht)], fill=ORANGE, width=6)
    text(d, (1020, 70), "DAY", F(MONT, 56), (200, 196, 188), anchor="ma", shadow=False)
    text(d, (1020, 130), "1", F(ANTON, 330), ORANGE, anchor="ma", shadow=False)
    text(d, (1020, 520), "OF 14", F(ANTON, 110), WHITE, anchor="ma", shadow=False)
    for i in range(14):
        x = 815 + i * 30
        d.rectangle([x, 660, x + 20, 680], fill=ORANGE if i == 0 else (60, 58, 54))
    text(d, (50, 40), "ALONE ON", F(ANTON, 110), WHITE, stroke=2)
    text(d, (50, 165), "THE MOON", F(ANTON, 110), WHITE, stroke=2)
    im.save(H / "thumb_4.jpg", quality=92)


if __name__ == "__main__":
    for f in (t1, t2, t3, t4):
        f()
    print("thumb_1..4.jpg")
