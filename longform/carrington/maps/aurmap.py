"""Animated map: the 1859 aurora spreading from the Arctic towards the tropics, on real GMT Earth Relief elevation data.
Markers light up when the glow reaches places where the aurora was reported. -> ../motion/aurmap.mp4 (10 s)."""
import math, os, subprocess, sys
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dem import mosaic
W, H, FPS, DUR = 1920, 1080, 30, 10.0
HERE = os.path.dirname(os.path.abspath(__file__))
MONT = os.path.join(HERE, "../../fonts/Montserrat-Black.ttf")
SERIF = "/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf"
LAT_TOP, LAT_BOT, LON_C = 80, -20, -60
lat_span = LAT_TOP - LAT_BOT; lon_span = lat_span * (W / H) / math.cos(math.radians(35))
PLACES = [("Redhill, England", 51.24, -0.17), ("Boston", 42.36, -71.06), ("Rocky Mountains", 39.7, -105.5),
          ("Cuba", 23.1, -82.4), ("Hawaii", 21.3, -157.9), ("Caribbean", 17.5, -64.8)]


def font(p, s):
    f = ImageFont.truetype(p, s)
    try:
        f.set_variation_by_name("Black")
    except Exception:
        pass
    return f


Z = mosaic()
r0 = int((90 - LAT_TOP) * 30); r1 = int((90 - LAT_BOT) * 30)
c0 = int((LON_C - lon_span / 2 + 180) * 30); c1 = int((LON_C + lon_span / 2 + 180) * 30)
z = np.array(Z[r0:r1][:, np.arange(c0, c1) % 10800], np.float32)
z = cv2.resize(z, (W, H), interpolation=cv2.INTER_CUBIC)
gy, gx = np.gradient(z)
shade = np.clip(0.8 + (-gx + gy) * 0.0025, 0.5, 1.2)
t = np.clip(z / 2500, 0, 1)[..., None]
land = (np.array([70, 58, 44], np.float32) * (1 - t) + np.array([140, 118, 90], np.float32) * t) * shade[..., None]
sea = np.array([10, 12, 20], np.float32)
base = np.where((z < 0)[..., None], sea, land)
coast = cv2.dilate((cv2.Canny(((z >= 0) * 255).astype(np.uint8), 50, 150) > 0).astype(np.uint8), np.ones((2, 2), np.uint8)) > 0
base[coast] = base[coast] * 0.4 + np.array([233, 215, 176], np.float32) * 0.6
lat_px = LAT_TOP - (np.arange(H, dtype=np.float32) + 0.5) / H * lat_span        # latitude of each row
def xy(la, lo):
    return ((lo - (LON_C - lon_span / 2)) % 360) / lon_span * W, (LAT_TOP - la) / lat_span * H
fx, fs, ft = font(MONT, 28), font(MONT, 20), ImageFont.truetype(SERIF, 52)
out = os.path.join(HERE, "../motion/aurmap.mp4")
ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                       "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "16", out], stdin=subprocess.PIPE)
xs = np.arange(W, dtype=np.float32)
for n in range(int(DUR * FPS)):
    T = n / FPS
    p = min(max((T - 0.8) / 5.0, 0), 1); p = p * p * (3 - 2 * p)
    edge = 66 - (66 - 16) * p                                                      # southern edge of the glow (degrees)
    wob = 1.6 * np.sin(xs / 140 + T * 1.3) + 0.8 * np.sin(xs / 47 - T * 2.1)
    d = lat_px[:, None] - (edge + wob[None, :])                                    # >0 north of the edge
    a = np.clip(d / 9, 0, 1) * np.clip(1 - (d - 30) / 40, 0.25, 1)
    green = np.clip(1 - np.abs(d - 4) / 6, 0, 1)
    shimmer = 0.93 + 0.07 * np.sin(xs[None, :] / 23 + T * 4 + lat_px[:, None] / 3)
    col = (np.array([235, 50, 60], np.float32)[None, None] * (1 - green[..., None]) + np.array([90, 255, 140], np.float32)[None, None] * green[..., None])
    fr = base * (1 - 0.55 * a[..., None]) + col * (0.6 * a * shimmer)[..., None]
    im = Image.fromarray(np.clip(fr, 0, 255).astype(np.uint8))
    dr = ImageDraw.Draw(im)
    for nm, la, lo in PLACES:
        x, y = xy(la, lo); lit = edge <= la + 1
        c = (255, 120, 110) if lit else (200, 190, 170)
        r = 12 if lit else 8
        dr.ellipse([x - r, y - r, x + r, y + r], fill=c, outline=(0, 0, 0), width=3)
        dr.text((x + 18, y - 16), nm.upper(), font=fx, fill=c, stroke_width=5, stroke_fill=(0, 0, 0))
    dr.text((60, 40), "WHERE THE AURORA WAS SEEN", font=ft, fill=(233, 215, 176), stroke_width=4, stroke_fill=(0, 0, 0))
    dr.text((64, 108), "1–2 SEPTEMBER 1859 · REAL ELEVATION DATA · GLOW EXTENT ILLUSTRATIVE", font=fs, fill=(200, 180, 150), stroke_width=3, stroke_fill=(0, 0, 0))
    ff.stdin.write(np.asarray(im).tobytes())
ff.stdin.close(); ff.wait(); print(out)
