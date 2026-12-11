"""Animated flood map (or, with END_ONLY=1, one clean final frame without title/readout -> ../img/mapend-<name>.jpg) from real elevation data (GMT earth_relief 2', ocean-connected flooding).
Usage: python3 floodmap.py <name> <lat_c> <lon_c> <lat_span> <level> <title> [city;lat;lon|...] -> ../motion/map-<name>.mp4
The sea rises from 0 to <level> m between 0.6 s and 6 s, then holds to 9 s. Land stays as it is today (no rebound, no dykes)."""
import math, os, subprocess, sys
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dem import mosaic, DEM_DIR
W, H, FPS, DUR = 1920, 1080, 30, 13.0
HERE = os.path.dirname(os.path.abspath(__file__))
MONT = os.path.join(HERE, "../../fonts/Montserrat-Black.ttf")
ANTON = os.path.join(HERE, "../../fonts/Anton-Regular.ttf")
ICE = np.array([95, 200, 255], np.float32)


def font(p, s):
    f = ImageFont.truetype(p, s)
    try:
        f.set_variation_by_name("Black")
    except Exception:
        pass
    return f


def main():
    name, lat_c, lon_c, lat_span, level, title = sys.argv[1], *map(float, sys.argv[2:6]), sys.argv[6]
    cities = [c.split(";") for c in sys.argv[7].split("|")] if len(sys.argv) > 7 and sys.argv[7] else []
    lon_span = lat_span * (W / H) / max(math.cos(math.radians(lat_c)), 0.2)
    Z = mosaic(); L = np.load(os.path.join(DEM_DIR, "floodlevel.npy"), mmap_mode="r")
    r0 = int((90 - (lat_c + lat_span / 2)) * 30); r1 = int((90 - (lat_c - lat_span / 2)) * 30)
    c0 = int((lon_c - lon_span / 2 + 180) * 30); c1 = int((lon_c + lon_span / 2 + 180) * 30)
    cols = np.arange(c0, c1) % 10800
    z = np.array(Z[r0:r1][:, cols], np.float32); lv = np.array(L[r0:r1][:, cols], np.float32)
    z = cv2.resize(z, (W, H), interpolation=cv2.INTER_CUBIC); lv = cv2.resize(lv, (W, H), interpolation=cv2.INTER_LINEAR)
    # base layers: hillshaded land, deep ocean, today's coastline
    gy, gx = np.gradient(z)
    shade = np.clip(0.75 + (-gx + gy) * 0.004 * (H / (lat_span * 111000 / 30)) * 30, 0.45, 1.25)
    t = np.clip(z / 2500, 0, 1)[..., None]
    land = (np.array([58, 60, 54], np.float32) * (1 - t) + np.array([120, 112, 96], np.float32) * t) * shade[..., None]
    ocean = np.array([8, 20, 36], np.float32) + np.clip(-z / 6000, 0, 1)[..., None] * np.array([-4, -8, -14], np.float32)
    sea0 = (lv <= 0.5) & (z < -8)              # today's sea; low land behind dykes (polders) counts as land today
    lv = np.where((lv <= 0.5) & ~sea0, 0.6, lv)  # ...and floods as soon as the water starts rising
    base = np.where(sea0[..., None], ocean, land)
    coast = cv2.Canny((sea0 * 255).astype(np.uint8), 50, 150) > 0
    coast = cv2.dilate(coast.astype(np.uint8), np.ones((2, 2), np.uint8)) > 0
    f_lab, f_big, f_tag = font(MONT, 30), font(ANTON, 120), font(MONT, 30)
    city_px = []
    for nm, la, lo in cities:
        x = ((float(lo) - (lon_c - lon_span / 2)) % 360) / lon_span * W; y = ((lat_c + lat_span / 2) - float(la)) / lat_span * H
        city_px.append((nm, x, y))
    end_only = os.environ.get("END_ONLY") == "1"
    out = os.path.join(HERE, f"../motion/map-{name}.mp4"); os.makedirs(os.path.dirname(out), exist_ok=True)
    if end_only:
        global DUR
        DUR = 1 / FPS
    ff = None if end_only else subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                           "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "16", out], stdin=subprocess.PIPE)
    for n in range(int(DUR * FPS)):
        T = n / FPS
        p = 1.0 if end_only else min(max((T - 0.6) / 5.4, 0), 1); p = p * p * (3 - 2 * p)
        cur = level * p
        new = (lv > 0.5) & (lv <= cur + 0.01)
        edge = np.clip(1 - np.abs(lv - cur) / max(level * 0.025, 0.3), 0, 1) * new * (1 - p ** 4)   # bright front while rising
        fr = base.copy()
        fr[new] = fr[new] * 0.25 + ICE * 0.55
        fr += edge[..., None] * ICE * 0.6
        fr[coast] = fr[coast] * 0.3 + np.array([235, 240, 245], np.float32) * 0.7
        im = Image.fromarray(np.clip(fr, 0, 255).astype(np.uint8))
        d = ImageDraw.Draw(im)
        for nm, x, y in city_px:
            r_, c_ = int(min(max(y, 0), H - 1)), int(min(max(x, 0), W - 1))
            under = lv[r_, c_] <= cur + 0.01 and cur > 0.3
            col = (95, 200, 255) if under else (255, 255, 255)
            d.ellipse([x - 9, y - 9, x + 9, y + 9], fill=col, outline=(0, 0, 0), width=3)
            d.text((x + 16, y - 18), nm.upper(), font=f_lab, fill=col, stroke_width=5, stroke_fill=(0, 0, 0))
        if end_only:
            im.save(os.path.join(HERE, f"../img/mapend-{name}.jpg"), quality=93); print("end", name); return
        d.text((60, 50), title.upper(), font=f_tag, fill=(235, 240, 245), stroke_width=5, stroke_fill=(0, 0, 0))
        d.text((60, 92), "REAL ELEVATION DATA · GMT EARTH RELIEF", font=font(MONT, 18), fill=(150, 170, 185), stroke_width=3, stroke_fill=(0, 0, 0))
        txt = f"+{cur:.0f} M" if level >= 10 else f"+{cur:.1f} M"
        d.text((W - 60, 40), "SEA LEVEL", font=f_tag, fill=(95, 200, 255), anchor="ra", stroke_width=5, stroke_fill=(0, 0, 0))
        d.text((W - 60, 80), txt, font=f_big, fill=(255, 255, 255), anchor="ra", stroke_width=8, stroke_fill=(0, 0, 0))
        ff.stdin.write(np.asarray(im).tobytes())
    ff.stdin.close(); ff.wait(); print(out)


main()
