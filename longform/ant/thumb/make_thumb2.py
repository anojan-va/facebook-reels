"""Second set of ant-video thumbnails (no people): you-are-here circle, danger meter, one-drop-one-car, night web.
Usage: python3 thumb/make_thumb2.py"""
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter
from make_thumb import F, ANTON, MONT, LIME, INK, W, Ht, cover, outlined, tape, H

RED = (240, 50, 45)


def you_are_here():
    im = cover(H.parent / "img" / "garden-wide.jpg", focus=(.5, .6))
    im = ImageEnhance.Color(im).enhance(1.25)
    d = ImageDraw.Draw(im, "RGBA")
    cx, cy, r = 820, 560, 34
    for k in range(3):
        d.ellipse([cx - r - k * 2, cy - r - k * 2, cx + r + k * 2, cy + r + k * 2], outline=RED, width=7)
    d.ellipse([cx - 3, cy - 3, cx + 3, cy + 3], fill=RED)
    d.line([960, 400, cx + 30, cy - 30], fill=RED, width=12)
    d.polygon([(cx + 24, cy - 24), (cx + 70, cy - 40), (cx + 40, cy - 70)], fill=RED)
    outlined(d, (900, 300), "YOU", F(ANTON, 110), (255, 255, 255))
    outlined(d, (40, 30), "YOU ARE", F(ANTON, 140), (255, 255, 255))
    outlined(d, (40, 180), "3 MM TALL.", F(ANTON, 140), LIME)
    im.save(H / "thumbnail-22-you-are-here.jpg", quality=92)


def danger_meter():
    im = cover(H.parent / "img" / "ant-head.jpg", focus=(.6, .45))
    im = ImageEnhance.Brightness(im).enhance(0.9)
    d = ImageDraw.Draw(im, "RGBA")
    x0, y0, w, h = 70, 120, 70, 520
    cols = [(220, 40, 40), (240, 130, 30), (240, 210, 40), (150, 220, 60)]
    for i, c in enumerate(cols):
        d.rectangle([x0, y0 + i * h / 4, x0 + w, y0 + (i + 1) * h / 4], fill=c)
    d.rectangle([x0, y0, x0 + w, y0 + h], outline=(255, 255, 255), width=5)
    labs = ["RAIN", "SPIDERS", "ANTS", "THE FALL"]
    for i, t in enumerate(labs):
        outlined(d, (x0 + w + 20, y0 + i * h / 4 + 30), t, F(ANTON, 56), (255, 255, 255), w=6)
    d.polygon([(x0 - 8, y0 + 60), (x0 - 50, y0 + 35), (x0 - 50, y0 + 85)], fill=(255, 255, 255))
    outlined(d, (620, 480), "WHAT KILLS", F(ANTON, 96), (255, 255, 255))
    outlined(d, (620, 580), "YOU FIRST?", F(ANTON, 96), LIME)
    im.save(H / "thumbnail-23-danger-meter.jpg", quality=92)


def drop_car():
    im = Image.new("RGB", (W, Ht), (8, 10, 12))
    ph = cover(H / "raw-drop-ant.jpg", (640, 720), (.45, .4))
    ph = ImageEnhance.Contrast(ph).enhance(1.15)
    mask = Image.new("L", (640, 720), 255)
    md = ImageDraw.Draw(mask)
    for x in range(120):
        md.line([x, 0, x, 720], fill=int(255 * x / 120))
    im.paste(ph, (640, 0), mask)
    d = ImageDraw.Draw(im, "RGBA")
    d.text((50, 70), "1 RAINDROP", font=F(ANTON, 120), fill=(255, 255, 255))
    d.text((50, 215), "=", font=F(ANTON, 130), fill=(200, 200, 200))
    d.rectangle([40, 360, 600, 520], fill=LIME)
    bb = F(ANTON, 140).getbbox("1 CAR"); d.text((60, 440 - (bb[1] + bb[3]) / 2), "1 CAR", font=F(ANTON, 140), fill=INK)
    d.text((55, 570), "IF YOU WERE ANT-SIZED", font=F(ANTON, 54), fill=(255, 255, 255))
    im.save(H / "thumbnail-24-drop-car.jpg", quality=92)


def night_web():
    im = cover(H.parent / "img" / "web-night.jpg", focus=(.5, .5))
    im = ImageEnhance.Brightness(im).enhance(1.1)
    d = ImageDraw.Draw(im, "RGBA")
    d.rounded_rectangle([40, 40, 330, 150], 16, fill=(10, 10, 10, 220), outline=LIME, width=4)
    d.text((62, 42), "HOUR 12", font=F(ANTON, 86), fill=LIME)
    outlined(d, (40, 430), "SURVIVE", F(ANTON, 120), (255, 255, 255))
    outlined(d, (40, 555), "THE NIGHT?", F(ANTON, 110), (255, 220, 60))
    im.save(H / "thumbnail-25-night-web.jpg", quality=92)


if __name__ == "__main__":
    you_are_here(); danger_meter(); drop_car(); night_web()
