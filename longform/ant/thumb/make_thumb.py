"""Thumbnails for the ant video (no people). Styles new to the channel: macro + measuring ruler, macro + countdown
timer, field-notebook page with a taped photo. Usage: python3 thumb/make_thumb.py"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

H = Path(__file__).parent
ANTON = str(H.parent.parent / "fonts" / "Anton-Regular.ttf")
MONT = str(H.parent.parent / "motion" / "hyperframes" / "assets" / "fonts" / "Montserrat-Black.ttf")
LIME, INK, PAPER = (150, 220, 60), (28, 28, 26), (239, 233, 214)
W, Ht = 1280, 720


def F(n, s):
    return ImageFont.truetype(n, s)


def cover(p, box=(W, Ht), focus=(.5, .5)):
    im = Image.open(p).convert("RGB")
    r = max(box[0] / im.width, box[1] / im.height)
    im = im.resize((int(im.width * r + 1), int(im.height * r + 1)), Image.LANCZOS)
    x = int((im.width - box[0]) * focus[0]); y = int((im.height - box[1]) * focus[1])
    return im.crop((x, y, x + box[0], y + box[1]))


def outlined(d, xy, t, f, fill, w=8, stroke=(0, 0, 0)):
    d.text(xy, t, font=f, fill=fill, stroke_width=w, stroke_fill=stroke)


def tape(im, box, angle):
    w, h = box[2] - box[0], box[3] - box[1]
    t = Image.new("RGBA", (w, h), (236, 228, 200, 235))
    t = t.rotate(angle, expand=True, resample=Image.BICUBIC)
    im.paste(t, (box[0], box[1]), t)


def ruler_thumb():
    im = cover(H / "raw-drop-ant.jpg", focus=(.5, .45))
    im = ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(1.2)).enhance(1.1)
    d = ImageDraw.Draw(im, "RGBA")
    d.rectangle([0, 600, W, Ht], fill=(232, 201, 106, 255)); d.line([0, 600, W, 600], fill=INK, width=4)
    for i in range(0, 129):
        x = 20 + i * 10
        d.line([x, 600, x, 600 + (40 if i % 10 == 0 else 24 if i % 5 == 0 else 14)], fill=INK, width=3 if i % 10 == 0 else 2)
        if i % 10 == 0 and i <= 110:
            d.text((x - 6, 650), str(i // 10), font=F(ANTON, 40), fill=INK)
    d.text((1180, 652), "MM", font=F(ANTON, 36), fill=INK)
    outlined(d, (40, 40), "SURVIVE", F(ANTON, 150), (255, 255, 255))
    outlined(d, (40, 200), "24 HOURS", F(ANTON, 150), LIME)
    # label on the ant
    tape(im, (820, 465, 1130, 545), -4)
    d = ImageDraw.Draw(im, "RGBA")
    d.text((850, 470), "YOU = 3 MM", font=F(ANTON, 52), fill=INK)
    im.save(H / "thumbnail-19-ruler.jpg", quality=92)


def timer_thumb():
    im = cover(H / "raw-spider-ant.jpg", focus=(.5, .5))
    im = ImageEnhance.Brightness(im).enhance(0.85)
    d = ImageDraw.Draw(im, "RGBA")
    d.rounded_rectangle([700, 40, 1245, 225], 18, fill=(10, 10, 10, 235), outline=(255, 70, 60), width=5)
    d.text((735, 52), "23:59:59", font=F(ANTON, 132), fill=(255, 70, 60))
    outlined(d, (40, 470), "ANT-SIZED.", F(ANTON, 120), (255, 255, 255))
    outlined(d, (40, 600), "CAN YOU LAST?", F(ANTON, 80), LIME, w=6)
    im.save(H / "thumbnail-20-timer.jpg", quality=92)


def notebook_thumb():
    im = Image.new("RGB", (W, Ht), PAPER)
    d = ImageDraw.Draw(im)
    for x in range(0, W, 32):
        d.line([x, 0, x, Ht], fill=(205, 215, 190), width=1 if x % 160 else 2)
    for y in range(0, Ht, 32):
        d.line([0, y, W, y], fill=(205, 215, 190), width=1 if y % 160 else 2)
    ph = cover(H / "raw-dew-ant.jpg", (700, 470), (.6, .5))
    fr = Image.new("RGB", (740, 560), (250, 250, 246)); fr.paste(ph, (20, 20))
    fr = fr.rotate(4, expand=True, resample=Image.BICUBIC, fillcolor=PAPER)
    sh = Image.new("RGBA", fr.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).rectangle([30, 40, fr.width - 20, fr.height - 10], fill=(0, 0, 0, 90))
    sh = sh.filter(ImageFilter.GaussianBlur(12))
    im.paste(sh, (520, 90), sh); im.paste(fr, (500, 70))
    tape(im, (640, 60, 860, 120), -8); tape(im, (1050, 560, 1250, 620), 10)
    d = ImageDraw.Draw(im)
    d.rectangle([40, 120, 470, 290], fill=LIME)
    d.text((60, 110), "HOUR 1", font=F(ANTON, 150), fill=INK)
    d.text((50, 320), "OF 24.", font=F(ANTON, 150), fill=INK)
    d.text((55, 520), "SHRUNK TO", font=F(ANTON, 72), fill=INK)
    d.text((55, 600), "ANT SIZE", font=F(ANTON, 72), fill=(200, 40, 40))
    im.save(H / "thumbnail-21-notebook.jpg", quality=92)


if __name__ == "__main__":
    ruler_thumb(); timer_thumb(); notebook_thumb()
