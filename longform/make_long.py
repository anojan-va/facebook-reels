"""Render a long-form 16:9 video (1920x1080, 30 fps) for the psychology channel: AI line-art images, stock video,
motion graphics, transitions and retention-style sound design, frame by frame.

Usage: python3 make_long.py path/to/video.json [--preview] [--from S --to E]
  --preview  half resolution, fast encode (check timing/framing quickly)
  --from/--to render only that part of the timeline (seconds), for QA of one section

video.json (relative paths resolve against its folder):
{
  "out": "../output/my-video.mp4",
  "audio": "voice.wav", "speed": 1.0,
  "music_cues": [{"shot": 0, "music": "../../reels/audio/music/echoes.mp3", "start": 162.865}, ...],   # as in reels
  "music_volume": 0.35, "music_duck_db": 7.5, "fade_out": 1.2, "progress": true,
  "look": {"captions": "box" | "mono" | "pill" | "line" | "serif" | "tape" | "sonar" | "volt" | "hud" | "slab" | "marker" | "ticker", "bars": 0.085, "hud": "SUN: OFF", "hud_pos": "right", "accent": [r,g,b]},
          # optional alternate look (default: classic); grades: none | warm | cold | night | doc | lava | space | ice | archive
  "shots": [{
    "text": "Exact words spoken during this shot.",          # verbatim and consecutive, like reels
    "v": {"img": "img/a.jpg", "focus": [x, y], "zoom": 1.1, "drift": 0.06,           # AI image / photo
          "to": [x, y], "to_zoom": 1.6, "spin": 2}                                   # optional camera move over the shot
       | {"video": "stock/a.mp4", "start": 2.0, "zoom": 1.05, "drift": 0.04, "focus": [x, y], "rate": 1.0}
       | {"mg": "<motion graphic name>", ...params},                                  # full-screen motion graphic
    "in": "cut" | "whip" | "zoom" | "flash" | "glitch" | "dip"                        # transition into this shot
          | "iris" | "slide" | "leak" | "blur" | "push" | "warp" | "wave" | "burn" | "ripple" | "sink" | "strike" | "flare" | "heat" | "page" | "swipe" | "twinkle",                                        # (alternate look: circle wipe,
                                                                                       #  vertical push, light leak, defocus)
    "hud": "T+ 00:08:20",          # sticky top-left clock label (spec "look.hud"), carries to later shots
    "grade": "cold",               # sticky colour grade: none | warm | cold | night (spec "look.grade")
    "punch": {"at": "@word", "zoom": 1.8, "focus": [x, y]},                           # fast push-in at a word
    "shake": ["@word", 0.0],                                                          # camera shake hits
    "fx": ["vhs"] | [{"name": "light_off", "at": "@off"}],
    "overlays": [{"mg": "lower_third", "at": "@Cornell", "title": "...", "sub": "..."}, ...],
                 # {"mg": "clip", "dir": "motion/x", "at": "@word"}: RGBA PNG sequence (Remotion/HyperFrames render)
    "captions": true,
    "sfx": ["whoosh", {"name": "pop", "at": "@word", "gain": 0.8}],                   # names: SFX table
    "amb": {"name": "crowd-murmur", "gain": 0.12},                                    # ambience bed under the shot
    "music_fx": "muffle",                                                             # low-pass the music during the shot ("drop" = silence it: twist/reveal)
    "voice_fx": {"at": "@not", "fx": "echo"},                                          # echo tail on a word
    "pause_before": 0.25
  }]
}
Times in "at" are seconds after the cut, or "@word" (first word in the shot's text starting with it), or "@word+0.2".
"""
import argparse
import json
import math
import re
import subprocess
import sys
from functools import lru_cache
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from scipy.signal import butter, sosfilt

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "reels"))
from make_reel import SFX as REEL_SFX, align, music_bed, norm, read_audio, write_wav  # noqa: E402
from fonts import font  # noqa: E402

W, H, FPS, SR = 1920, 1080, 30, 44100
LEAD, TAIL = 0.12, 1.2
YELLOW = (255, 214, 10)
RED = (235, 50, 50)
WHITE = (245, 245, 245)
ANTON = str(HERE / "fonts" / "Anton-Regular.ttf")
INTER = "/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf"
INTER_SB = "/usr/share/fonts/opentype/inter/Inter-SemiBold.otf"
if not Path(INTER).exists():
    INTER = INTER_SB = font("bold")

# name: (file, peak s into file, pre, post, gain) -- peak lands on the cue time
SFX = {k: (HERE.parent / "reels" / "audio" / "sfx" / v[0], *v[1:]) for k, v in REEL_SFX.items()}
LS = HERE / "sfx"
SFX.update({
    "switch":     (LS / "switch-pull.mp3", 0.43, 0.43, 0.6, 1.0),
    "click":      (LS / "switch-tap.mp3", 0.0, 0.0, 0.5, 1.0),
    "tick":       (LS / "tick.mp3", 0.0, 0.0, 0.12, 0.6),
    "typing":     (LS / "typing.mp3", 1.01, 0.0, 1.2, 0.5),
    "shutter":    (LS / "shutter.mp3", 0.19, 0.06, 0.2, 0.9),
    "sweep":      (LS / "sweep.mp3", 0.29, 0.16, 0.45, 0.8),
    "swoosh":     (LS / "swoosh-short.mp3", 0.16, 0.12, 0.8, 0.8),
    "swoosh-fast": (LS / "swoosh-fast.mp3", 0.11, 0.08, 0.45, 0.8),
    "trailer":    (LS / "whoosh-trailer.mp3", 1.06, 0.6, 0.3, 0.8),
    "reveal":     (LS / "reveal.mp3", 0.18, 0.15, 2.0, 0.7),
    "boom":       (LS / "boom.mp3", 0.93, 0.5, 3.5, 0.9),
    "tunnel":     (LS / "tunnel-woosh.mp3", 0.62, 0.32, 1.6, 0.6),
    "glitch-hit": (LS / "glitch-hit.mp3", 0.11, 0.1, 1.6, 0.6),
    "glass":      (LS / "glass-hit.mp3", 0.2, 0.16, 3.0, 0.7),
    "zap":        (LS / "electric-glitch.mp3", 0.3, 0.3, 0.6, 0.6),
    "thunder":    (LS / "thunder-rumble.mp3", 0.96, 0.9, 7.0, 0.7),
    "thunder-deep": (LS / "thunder-deep.mp3", 0.43, 0.4, 5.0, 0.7),
    "hull-crack": (LS / "hull-crack.mp3", 0.83, 0.8, 5.0, 0.8),
    "bubbles":    (LS / "bubbles.mp3", 0.13, 0.1, 4.0, 0.5),
    "ping":       (LS / "ping.mp3", 0.13, 0.1, 1.1, 0.9),
    "sinking":    (LS / "sinking.mp3", 3.16, 3.0, 9.0, 0.5),
    "thunder-close": (LS / "thunder-close.mp3", 1.17, 0.75, 7.0, 0.9),
    "thunder-far": (LS / "thunder-far.mp3", 1.4, 1.3, 9.0, 0.6),
    "thunder-mid": (LS / "thunder-mid.mp3", 1.4, 0.95, 8.0, 0.8),
    "crackle":    (LS / "crackle.mp3", 0.3, 0.28, 1.6, 0.9),
    "suit-alarm": (LS / "suit-alarm.mp3", 0.25, 0.2, 2.9, 0.45),
    "beep-rise":  (LS / "beep-rise.mp3", 0.3, 0.1, 1.9, 0.5),
    "radio-static": (LS / "radio-static.mp3", 0.2, 0.15, 3.0, 0.5),
    "vacuum-hiss": (LS / "vacuum-hiss.mp3", 0.4, 0.3, 4.0, 0.6),
    "air-vacuum": (LS / "air-vacuum.mp3", 0.5, 0.4, 3.0, 0.6),
    "drill":      (LS / "drill-electric.mp3", 4.0, 0.6, 3.0, 0.5),
    "rock-collapse": (LS / "rock-collapse.mp3", 0.45, 0.35, 0.85, 0.7),
    "metal-hit":  (LS / "metal-hit.mp3", 0.35, 0.3, 0.75, 0.7),
    "metal-plate": (LS / "metal-plate.mp3", 0.25, 0.2, 2.3, 0.6),
    "charge-up":  (LS / "charge-up.mp3", 0.7, 0.45, 1.8, 0.6),
})
AMB = {"crowd-murmur": LS / "crowd-murmur.mp3"}
# real-world beds (rumble, geiger, seismograph, rain, paper rustle...): drop an mp3 into sfx/amb/, use "amb": {"name": stem}
AMB.update({p.stem: p for p in sorted((LS / "amb").glob("*.mp3"))})


def _movavg(x, n):
    """Same result as np.convolve(x, np.ones(n) / n, "same") but O(len(x)) (cumulative sum), for long audio envelopes."""
    n = max(1, int(n))
    c = np.concatenate([[0.0], np.cumsum(x, dtype=np.float64)])
    lo = np.clip(np.arange(len(x)) - n // 2, 0, len(x))
    hi = np.clip(np.arange(len(x)) - n // 2 + n, 0, len(x))
    return ((c[hi] - c[lo]) / n).astype(np.float32)


# ---------------------------------------------------------------- drawing helpers
def ease_out(x):
    x = min(max(x, 0.0), 1.0)
    return 1 - (1 - x) ** 3


def ease_io(x):
    x = min(max(x, 0.0), 1.0)
    return x * x * (3 - 2 * x)


def ease_back(x):
    x = min(max(x, 0.0), 1.0)
    c = 1.9
    return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2


@lru_cache(maxsize=48)   # big glowing layers are several MB each; 4 render jobs share the memory limit
def text_layer(text, path, size, color=WHITE, glow=0, stroke=0, track=0):
    """RGBA numpy layer of one line of text; glow = blur radius of a coloured halo; stroke = black outline px."""
    f = ImageFont.truetype(path, size)
    widths = [f.getlength(ch) + track for ch in text] if track else None
    tw = int(sum(widths) if track else f.getlength(text)) + 2
    asc, desc = f.getmetrics()
    pad = glow * 3 + stroke + 8
    im = Image.new("RGBA", (tw + pad * 2, asc + desc + pad * 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)

    def draw(dd, fill, sw=0, sf=None):
        if track:
            x = pad
            for ch, w in zip(text, widths):
                dd.text((x, pad), ch, font=f, fill=fill, stroke_width=sw, stroke_fill=sf)
                x += w
        else:
            dd.text((pad, pad), text, font=f, fill=fill, stroke_width=sw, stroke_fill=sf)
    if glow:
        g = Image.new("RGBA", im.size, (0, 0, 0, 0))
        draw(ImageDraw.Draw(g), (*color[:3], 255))
        g = g.filter(ImageFilter.GaussianBlur(glow))
        im = Image.alpha_composite(im, g)
        im = Image.alpha_composite(im, g)
        d = ImageDraw.Draw(im)
    draw(d, (*color[:3], 255), stroke, (0, 0, 0, 255) if stroke else None)
    return np.asarray(im)


def blit(fr, layer, cx, cy, scale=1.0, alpha=1.0, anchor="c"):
    """Alpha-blend an RGBA layer onto the RGB frame, centred at (cx, cy) px (anchor 'l' = left edge at cx)."""
    if alpha <= 0.003 or scale <= 0.01:
        return
    if abs(scale - 1) > 0.003:
        layer = cv2.resize(layer, (max(1, int(layer.shape[1] * scale)), max(1, int(layer.shape[0] * scale))),
                           interpolation=cv2.INTER_LINEAR)
    lh, lw = layer.shape[:2]
    x0 = int(cx - (0 if anchor == "l" else lw / 2))
    y0 = int(cy - lh / 2)
    fx0, fy0, fx1, fy1 = max(x0, 0), max(y0, 0), min(x0 + lw, fr.shape[1]), min(y0 + lh, fr.shape[0])
    if fx1 <= fx0 or fy1 <= fy0:
        return
    sub = layer[fy0 - y0:fy1 - y0, fx0 - x0:fx1 - x0].astype(np.float32)
    a = sub[..., 3:4] / 255.0 * alpha
    reg = fr[fy0:fy1, fx0:fx1].astype(np.float32)
    fr[fy0:fy1, fx0:fx1] = (reg * (1 - a) + sub[..., :3] * a).astype(np.uint8)


def rect(fr, x0, y0, x1, y1, color, alpha=1.0):
    x0, y0, x1, y1 = [int(round(v)) for v in (x0, y0, x1, y1)]
    x0, y0, x1, y1 = max(x0, 0), max(y0, 0), min(x1, fr.shape[1]), min(y1, fr.shape[0])
    if x1 <= x0 or y1 <= y0:
        return
    reg = fr[y0:y1, x0:x1].astype(np.float32)
    fr[y0:y1, x0:x1] = (reg * (1 - alpha) + np.array(color, np.float32) * alpha).astype(np.uint8)


@lru_cache(maxsize=64)
def person_icon(h, color, alpha=255):
    """Simple person pictogram (head + rounded body), RGBA, height h."""
    s = 4
    w = int(h * 0.55)
    im = Image.new("RGBA", (w * s, h * s), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    c = (*color, alpha)
    r = h * s * 0.17
    d.ellipse([w * s / 2 - r, 0, w * s / 2 + r, 2 * r], fill=c)
    d.rounded_rectangle([w * s * 0.08, 2 * r + h * s * 0.05, w * s * 0.92, h * s], radius=int(w * s * 0.38), fill=c)
    return np.asarray(im.resize((w, h), Image.Resampling.LANCZOS))


def glow_layer(layer, radius=18):
    im = Image.fromarray(layer).filter(ImageFilter.GaussianBlur(radius))
    return np.asarray(im)


# ---------------------------------------------------------------- motion graphics
# Each takes (fr, t, d, p, ctx): fr = RGB frame to draw on, t = seconds since it started, d = its length,
# p = its params, ctx = shot context (word times relative to the shot, etc.).

def mg_kinetic(fr, t, d, p, ctx):
    """Big words slamming in one by one, centred; p: lines [[text, color], ...], "times": ["@word", ...]."""
    lines = p["lines"]
    times = [ctx.at(x) for x in p.get("times", [0.0] * len(lines))]
    size = p.get("size", 150)
    gap = size * 1.15
    y0 = H / 2 - gap * (len(lines) - 1) / 2 + p.get("dy", 0)
    for k, ((txt, col), t0) in enumerate(zip(lines, times)):
        lt = t - t0
        if lt < 0:
            continue
        col = tuple(col) if isinstance(col, (list, tuple)) else YELLOW if col == "yellow" else RED if col == "red" else WHITE
        lay = text_layer(txt, ANTON, size, col, glow=12 if col != WHITE else 0, track=4)
        s = 1.0 + 0.5 * (1 - ease_out(lt / 0.18)) + 0.03 * t / max(d, 1)
        blit(fr, lay, W / 2, y0 + gap * k, scale=s, alpha=min(1, lt / 0.08))


def mg_title(fr, t, d, p, ctx):
    """Section title: tracking tightens, scale settles, a light sweep crosses once. p: text, sub, y."""
    y = p.get("y", 0.5) * H
    lay = text_layer(p["text"], ANTON, p.get("size", 140), YELLOW, glow=16, track=6)
    s = 0.85 + 0.15 * ease_back(t / 0.45) + 0.02 * t
    a = min(1, t / 0.12)
    # dark band behind for legibility
    rect(fr, 0, y - lay.shape[0] * 0.55, W, y + lay.shape[0] * 0.55 + (60 if p.get("sub") else 0), (0, 0, 0), 0.45 * a)
    sw = (t - 0.35) / 0.6
    if 0 < sw < 1:   # light sweep: brighten a diagonal band of the text
        lay = lay.copy()
        xs = np.arange(lay.shape[1])[None, :] + np.arange(lay.shape[0])[:, None] * 0.4
        band = np.clip(1 - np.abs(xs - sw * (lay.shape[1] + 200)) / 70, 0, 1)[..., None]
        rgb = lay[..., :3].astype(np.float32)
        lay = np.concatenate([np.clip(rgb + band * 200, 0, 255).astype(np.uint8), lay[..., 3:]], axis=2)
    blit(fr, lay, W / 2, y, scale=s, alpha=a)
    if p.get("sub") and t > 0.4:
        sub = text_layer(p["sub"], INTER_SB, 40, WHITE, track=6)
        blit(fr, sub, W / 2, y + lay.shape[0] * 0.5 + 18, alpha=min(1, (t - 0.4) / 0.25))


def mg_year(fr, t, d, p, ctx):
    """Year counter rolling back from p.from to p.to, with a label; sepia-dark background."""
    fr[:] = (18, 14, 10)
    k = ease_out(t / p.get("roll", 0.9))
    yr = round(p["from"] + (p["to"] - p["from"]) * k)
    lay = text_layer(str(yr), ANTON, 300, YELLOW if k >= 1 else WHITE, glow=20 if k >= 1 else 0, track=10)
    blit(fr, lay, W / 2, H * 0.46, scale=1.0 + (0.08 * (1 - ease_out((t - p.get("roll", 0.9)) / 0.25)) if k >= 1 else 0))
    if p.get("label"):
        lab = text_layer(p["label"], INTER_SB, 44, (200, 190, 170), track=10)
        blit(fr, lab, W / 2, H * 0.72, alpha=min(1, t / 0.3))
    # film scratches
    rng = np.random.default_rng(int(t * FPS))
    for _ in range(2):
        x = int(rng.uniform(0, W))
        rect(fr, x, 0, x + 2, H, (120, 110, 95), 0.25)


def grid_people(fr, t, d, p, ctx, cx=W / 2, cy=H * 0.40, cols=10, rows=2, h=150):
    n = cols * rows
    lit = p.get("lit", 0)
    if isinstance(lit, list) and len(lit) == 2:
        lit = lit + [0.0, d]
    if isinstance(lit, list):   # [from, to, "@start", "@end"] animate
        a, b = lit[0], lit[1]
        t0, t1 = ctx.at(lit[2]), ctx.at(lit[3])
        lit = a + (b - a) * ease_io((t - t0) / max(t1 - t0, 0.01))
    gapx, gapy = h * 0.75, h * 1.18
    x0 = cx - gapx * (cols - 1) / 2
    y0 = cy - gapy * (rows - 1) / 2
    dim = person_icon(h, (90, 90, 90))
    on = person_icon(h, YELLOW)
    for i in range(n):
        x, y = x0 + gapx * (i % cols), y0 + gapy * (i // cols)
        appear = min(1, max(0, (t - i * 0.02) / 0.15))
        blit(fr, dim, x, y, alpha=appear)
        f = min(1, max(0, lit - i))
        if f > 0:
            blit(fr, glow_layer(on, 10), x, y, alpha=0.6 * f)
            blit(fr, on, x, y, alpha=f, scale=1 + 0.12 * (1 - ease_out(f)))
    return lit


def mg_grid(fr, t, d, p, ctx):
    """2x10 people grid; p: lit (number or [from, to, "@a", "@b"]), label, pct (number or [from, to, "@a", "@b"]),
    "question": true shows a big pulsing '?'."""
    fr[:] = (8, 8, 10)
    grid_people(fr, t, d, p, ctx, cy=H * p.get("cy", 0.33), cols=p.get("cols", 10), rows=p.get("rows", 2), h=p.get("h", 150))
    if p.get("question"):
        fr[:] = (fr.astype(np.float32) * 0.3).astype(np.uint8)
        s = 1 + 0.06 * math.sin(t * 9)
        blit(fr, text_layer("?", ANTON, 380, YELLOW, glow=24), W / 2, H * 0.40, scale=s * ease_back(t / 0.3))
    if p.get("label"):
        blit(fr, text_layer(p["label"], INTER_SB, 46, WHITE, track=8), W / 2, H * 0.08, alpha=min(1, t / 0.2))
    pct = p.get("pct")
    if pct is not None:
        if isinstance(pct, list):
            a, b = pct[0], pct[1]
            t0, t1 = ctx.at(pct[2]), ctx.at(pct[3])
            v = a + (b - a) * ease_out((t - t0) / max(t1 - t0, 0.01))
            done = t >= t1
        else:
            v, done = pct, True
        lay = text_layer(f"{round(v)}%", ANTON, 170, YELLOW, glow=14 if done else 0)
        pop = 1 + 0.1 * (1 - ease_out((t - (ctx.at(pct[3]) if isinstance(pct, list) else 0)) / 0.2))
        blit(fr, lay, W / 2, H * 0.65, scale=pop)


def mg_bars(fr, t, d, p, ctx):
    """Two horizontal bars comparing values; p: bars [[label, value, color], ...], headline."""
    fr[:] = (8, 8, 10)
    if p.get("headline"):
        hl = text_layer(p["headline"], ANTON, 120, WHITE, track=4)
        blit(fr, hl, W / 2, H * 0.2, scale=1 + 0.3 * (1 - ease_out(t / 0.2)), alpha=min(1, t / 0.1))
    for k, (label, val, col) in enumerate(p["bars"]):
        col = YELLOW if col == "yellow" else (110, 110, 110)
        y = H * (0.48 + 0.2 * k)
        t0 = 0.15 + 0.25 * k
        g = ease_out((t - t0) / 0.6)
        bx, bw = 700, 820
        lab = text_layer(label, INTER_SB, 44, WHITE, track=4)
        blit(fr, lab, bx - 40 - lab.shape[1] / 2, y, alpha=min(1, max(0, (t - t0) / 0.2)))
        rect(fr, bx, y - 36, bx + bw, y + 36, (38, 38, 40), min(1, max(0, (t - t0) / 0.2)))
        rect(fr, bx, y - 36, bx + bw * val / 100 * g, y + 36, col, 1.0)
        if p.get("values", True):
            blit(fr, text_layer(f"{round(val * g)}%", ANTON, 84, col), bx + bw + 30, y, anchor="l", alpha=min(1, g * 3))


def mg_list(fr, t, d, p, ctx):
    """Teaser list: a big headline and n locked numbered cards that drop in one after another."""
    fr[:] = (8, 8, 10)
    n = p.get("n", 7)
    head = text_layer(p["headline"], ANTON, 120, YELLOW, glow=14, track=4)
    blit(fr, head, W / 2, H * 0.2, scale=1 + 0.4 * (1 - ease_out(t / 0.2)), alpha=min(1, t / 0.1))
    cw, ch, gap = 200, 260, 30
    x0 = W / 2 - (cw + gap) * (n - 1) / 2
    stagger = p.get("stagger", 0.22)
    for i in range(n):
        lt = t - 0.3 - i * stagger
        if lt < 0:
            continue
        k = ease_back(lt / 0.3)
        x, y = x0 + (cw + gap) * i, H * 0.6 + 140 * (1 - k)
        a = min(1, lt / 0.12)
        rect(fr, x - cw / 2, y - ch / 2, x + cw / 2, y + ch / 2, (30, 30, 34), a)
        rect(fr, x - cw / 2, y - ch / 2, x + cw / 2, y - ch / 2 + 8, YELLOW, a)
        blit(fr, text_layer(str(i + 1), ANTON, 120, WHITE), x, y - 20, alpha=a)
        blit(fr, text_layer("LOCKED", INTER_SB, 26, (150, 150, 150), track=4), x, y + 85, alpha=a)


def mg_chapter(fr, t, d, p, ctx):
    """Chapter card: small label, giant number, optional red stamp at a word."""
    fr[:] = (8, 8, 10)
    blit(fr, text_layer(p.get("label", "TRICK"), INTER_SB, 56, WHITE, track=14), W / 2, H * 0.16, alpha=min(1, t / 0.2))
    big = text_layer(p["text"], ANTON, 330, YELLOW, glow=22, track=6)
    blit(fr, big, W / 2, H * 0.44, scale=1 + 0.35 * (1 - ease_out(t / 0.22)) + 0.03 * t / max(d, 1), alpha=min(1, t / 0.08))
    if p.get("stamp"):
        ts = t - ctx.at(p.get("stamp_at", 0.6))
        if ts > 0:
            st = text_layer(p["stamp"], ANTON, 70, RED, glow=8, track=4)
            pad = 18
            box = np.zeros((st.shape[0] + pad * 2, st.shape[1] + pad * 2, 4), np.uint8)
            cv2.rectangle(box, (4, 4), (box.shape[1] - 5, box.shape[0] - 5), (*RED, 255), 6)
            box[pad:pad + st.shape[0], pad:pad + st.shape[1]] = np.maximum(box[pad:pad + st.shape[0], pad:pad + st.shape[1]], st)
            M = cv2.getRotationMatrix2D((box.shape[1] / 2, box.shape[0] / 2), 6, 1)
            box = cv2.warpAffine(box, M, (box.shape[1], box.shape[0]))
            blit(fr, box, W / 2, H * 0.70, scale=1 + 1.2 * (1 - ease_out(ts / 0.15)), alpha=min(1, ts / 0.06))
    if p.get("sub"):
        ts = t - ctx.at(p.get("sub_at", 0.35))
        if ts > 0:
            sub = text_layer(p["sub"], ANTON, 84, WHITE, track=4)
            blit(fr, sub, W / 2, H * 0.70 + 30 * (1 - ease_out(ts / 0.25)), alpha=min(1, ts / 0.2))


def mg_versus(fr, t, d, p, ctx):
    """Two columns: p.left = [header, word] (grey), p.right = [header, word] (yellow), right side revealed at p.at."""
    fr[:] = (8, 8, 10)
    rect(fr, W / 2 - 2, H * 0.18, W / 2 + 2, H * 0.72, (60, 60, 60), min(1, t / 0.2))
    for side, (hdr, word), col, t0 in ((-1, p["left"], (150, 150, 150), ctx.at(p.get("left_at", 0.0))),
                                       (1, p["right"], YELLOW, ctx.at(p.get("at", 0.8)))):
        lt = t - t0
        if lt < 0:
            continue
        x = W / 2 + side * W * 0.24
        blit(fr, text_layer(hdr, INTER_SB, 44, WHITE, track=10), x, H * 0.28, alpha=min(1, lt / 0.2))
        w = text_layer(word, ANTON, 150, col, glow=16 if side > 0 else 0, track=4)
        blit(fr, w, x, H * 0.48, scale=1 + 0.4 * (1 - ease_out(lt / 0.2)), alpha=min(1, lt / 0.08))


def mg_recap(fr, t, d, p, ctx):
    """Numbered list revealed item by item at p.times; the newest item is yellow."""
    fr[:] = (8, 8, 10)
    items = p["items"]
    times = [ctx.at(x) for x in p["times"]]
    blit(fr, text_layer(p.get("title", "RECAP"), ANTON, 90, YELLOW, glow=12, track=8), W / 2, H * 0.1, alpha=min(1, t / 0.2))
    shown = [i for i, t0 in enumerate(times) if t >= t0]
    for i in shown:
        lt = t - times[i]
        col = YELLOW if i == shown[-1] else WHITE
        row, colx = i % 4, (0 if i < 4 else 1)
        x = 170 + colx * 850
        y = H * 0.26 + row * 125
        blit(fr, text_layer(f"{i + 1}", ANTON, 80, col), x + 40 * (1 - ease_out(lt / 0.25)), y, anchor="l", alpha=min(1, lt / 0.15))
        blit(fr, text_layer(items[i], INTER_SB, 40, col), x + 90 + 40 * (1 - ease_out(lt / 0.25)), y, anchor="l", alpha=min(1, lt / 0.15))


# overlays (drawn on top of a shot)
def ov_lower_third(fr, t, d, p, ctx):
    k = ease_out(t / 0.35)
    out = ease_io((t - (d - 0.3)) / 0.3)
    x = 110 - 700 * (1 - k) - 700 * out
    y = H * p.get("y", 0.70)
    title = text_layer(p["title"], ANTON, 64, WHITE, track=3)
    rect(fr, x - 30, y - 50, x - 18, y + 70, YELLOW, 1.0)
    rect(fr, x - 18, y - 50, x + title.shape[1] + 30, y + 70, (0, 0, 0), 0.6)
    blit(fr, title, x, y - 12, anchor="l")
    if p.get("sub"):
        n = int(len(p["sub"]) * min(1, max(0, (t - 0.2) / 0.35)))   # typewriter
        if n:
            blit(fr, text_layer(p["sub"][:n], INTER_SB, 30, YELLOW), x + 4, y + 42, anchor="l")


def ov_scan(fr, t, d, p, ctx):
    """HUD scan box over a region [x0, y0, x1, y1] (0..1), corner brackets, moving scan line, typed label."""
    x0, y0, x1, y1 = p["box"]
    k = ease_back(t / 0.3)
    cx, cy = (x0 + x1) / 2 * W, (y0 + y1) / 2 * H
    hw, hh = (x1 - x0) / 2 * W * (1.4 - 0.4 * k), (y1 - y0) / 2 * H * (1.4 - 0.4 * k)
    a = min(1, t / 0.15)
    L = 50
    for sx in (-1, 1):
        for sy in (-1, 1):
            px, py = int(cx + sx * hw), int(cy + sy * hh)
            cv2.line(fr, (px, py), (int(px - sx * L), py), YELLOW, 5)
            cv2.line(fr, (px, py), (px, int(py - sy * L)), YELLOW, 5)
    ly = cy - hh + (2 * hh) * ((t * 0.9) % 1)
    rect(fr, cx - hw, ly - 2, cx + hw, ly + 2, YELLOW, 0.7 * a)
    rect(fr, cx - hw, ly - 40, cx + hw, ly, YELLOW, 0.08 * a)
    lab = p.get("label", "")
    n = int(len(lab) * min(1, max(0, (t - 0.2) / 0.7)))
    if n:
        blit(fr, text_layer(lab[:n] + ("_" if int(t * 6) % 2 else ""), INTER_SB, 34, YELLOW, stroke=2), cx - hw, cy - hh - 36, anchor="l")


def ov_tag(fr, t, d, p, ctx):
    """Small HUD text tag (e.g. '◀◀ REPLAY  YESTERDAY 11:47 PM'), blinking dot."""
    x, y = p.get("pos", [0.05, 0.09])
    if int(t * 2.5) % 2 == 0:
        cv2.circle(fr, (int(x * W) + 12, int(y * H)), 12, RED, -1)
    blit(fr, text_layer(p["text"], INTER_SB, 40, WHITE, stroke=2, track=4), x * W + 40, y * H, anchor="l")


def ov_title(fr, t, d, p, ctx):
    mg_title(fr, t, d, p, ctx)


@lru_cache(maxsize=4)
def clip_files(d):
    return sorted(Path(d).glob("*.png"))


@lru_cache(maxsize=8)
def clip_frame(f):
    im = cv2.imread(str(f), cv2.IMREAD_UNCHANGED)
    return np.ascontiguousarray(cv2.cvtColor(im, cv2.COLOR_BGRA2RGBA))


def ov_clip(fr, t, d, p, ctx):
    """Pre-rendered RGBA layer (PNG sequence from Remotion/HyperFrames, 1920x1080, 30 fps) played from its 'at'.
    p: dir (folder of frames, relative to the spec), hold (keep the last frame if the shot outlasts the clip)."""
    files = clip_files(p["_dir"])
    i = int(t * FPS + 1e-6)
    if i >= len(files):
        if not p.get("hold"):
            return
        i = len(files) - 1
    blit(fr, clip_frame(files[i]), W / 2, H / 2, alpha=p.get("alpha", 1.0))


MG = {"kinetic": mg_kinetic, "title": mg_title, "year": mg_year, "grid": mg_grid, "bars": mg_bars,
      "list": mg_list, "chapter": mg_chapter, "versus": mg_versus, "recap": mg_recap}
OV = {"lower_third": ov_lower_third, "scan": ov_scan, "tag": ov_tag, "title": ov_title, "kinetic": mg_kinetic, "clip": ov_clip}


# ---------------------------------------------------------------- sources
class ImageSource:
    def __init__(self, path, v, dur):
        im = cv2.cvtColor(cv2.imread(str(path)), cv2.COLOR_BGR2RGB)
        self.im, self.v, self.dur = im, v, dur

    def frame(self, t, extra_zoom=1.0, extra_focus=None, shake=(0, 0)):
        v = self.v
        ih, iw = self.im.shape[:2]
        k = ease_io(t / max(self.dur, 0.01))
        f0 = v.get("focus", [0.5, 0.5])
        f1 = v.get("to", f0)
        z0 = v.get("zoom", 1.0)
        z1 = v.get("to_zoom", z0)
        fx, fy = f0[0] + (f1[0] - f0[0]) * k, f0[1] + (f1[1] - f0[1]) * k
        drift = v.get("drift", 0.05)
        z = (z0 + (z1 - z0) * k) * (1 + drift * min(max(t, 0), self.dur) / max(self.dur, 0.01))
        if drift < 0:
            z = (z0 + (z1 - z0) * k) * (1 - drift * (1 - min(max(t, 0), self.dur) / max(self.dur, 0.01)))
        if extra_focus is not None:
            fx, fy = extra_focus
        return warp(self.im, fx, fy, max(z * extra_zoom, 1.0), v.get("spin", 0) * t / max(self.dur, 0.01), shake)


def warp(im, fx, fy, z, rot=0.0, shake=(0, 0)):
    """Crop the image around (fx, fy) at zoom z (1 = whole image covers the frame) into a W x H frame."""
    ih, iw = im.shape[:2]
    cover = max(W / iw, H / ih)
    s = cover * z
    vw, vh = W / s, H / s           # visible source size
    cx = min(max(fx * iw, vw / 2), iw - vw / 2)
    cy = min(max(fy * ih, vh / 2), ih - vh / 2)
    M = cv2.getRotationMatrix2D((cx, cy), rot, s)
    M[0, 2] += W / 2 - cx + shake[0]
    M[1, 2] += H / 2 - cy + shake[1]
    return cv2.warpAffine(im, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)


GRADE = "eq=saturation=0.62:contrast=1.12:brightness=-0.035:gamma=0.95,colorbalance=rs=-0.04:bs=0.05:rh=0.03:gh=0.01"


class VideoSource:
    """Stock clip, graded to the channel look (desaturated, contrasty, cool shadows), read frame by frame."""
    def __init__(self, path, v, dur):
        self.v, self.dur = v, dur
        rate = v.get("rate", 1.0)
        vf = (f"setpts=PTS/{rate},fps={FPS},scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},"
              + (GRADE if v.get("grade", True) else "null"))
        self.p = subprocess.Popen(["ffmpeg", "-v", "error", "-stream_loop", "-1", "-ss", str(v.get("start", 0)), "-i", str(path),
                                   "-t", f"{dur + 1.5:.3f}", "-vf", vf, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                                  stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
        self.idx, self.last = -1, np.zeros((H, W, 3), np.uint8)

    def frame(self, t, extra_zoom=1.0, extra_focus=None, shake=(0, 0)):
        want = max(0, int(round(t * FPS)))
        while self.idx < want:
            buf = self.p.stdout.read(W * H * 3)
            if len(buf) < W * H * 3:
                break
            self.last = np.frombuffer(buf, np.uint8).reshape(H, W, 3)
            self.idx += 1
        v = self.v
        drift = v.get("drift", 0.03)
        z = v.get("zoom", 1.0) * (1 + drift * min(max(t, 0), self.dur) / max(self.dur, 0.01))
        f = extra_focus or v.get("focus", [0.5, 0.5])
        return warp(self.last, f[0], f[1], max(z * extra_zoom, 1.0), 0, shake)

    def close(self):
        self.p.kill()


class MgSource:
    def __init__(self, v, dur, ctx):
        self.v, self.dur, self.ctx = v, dur, ctx

    def frame(self, t, extra_zoom=1.0, extra_focus=None, shake=(0, 0)):
        fr = np.zeros((H, W, 3), np.uint8)
        MG[self.v["mg"]](fr, max(t, 0), self.dur, self.v, self.ctx)
        if extra_zoom != 1.0 or shake != (0, 0):
            fr = warp(fr, 0.5, 0.5, extra_zoom, 0, shake)
        return fr


class Ctx:
    """Word timing inside one shot, to resolve '@word' times."""
    def __init__(self, words, start):
        self.words, self.start = words, start   # words: [(word, t_start_abs)]

    def at(self, x):
        if isinstance(x, (int, float)):
            return float(x)
        m = re.match(r"@([^+\-]+)([+\-][\d.]+)?$", x)
        key, off = norm(m.group(1)), float(m.group(2) or 0)
        for w, ts in self.words:
            if norm(w).startswith(key):
                return ts - self.start + off
        print(f"  ! '{x}' not found in shot; using 0")
        return off


# ---------------------------------------------------------------- frame effects
def fx_vhs(fr, t):
    out = fr.copy()
    out[..., 0] = np.roll(fr[..., 0], 6, axis=1)
    out[..., 2] = np.roll(fr[..., 2], -6, axis=1)
    out[::4] = (out[::4] * 0.6).astype(np.uint8)
    rng = np.random.default_rng(int(t * FPS) + 7)
    y = int(rng.uniform(0, H - 40))
    out[y:y + 30] = np.roll(out[y:y + 30], int(rng.uniform(-40, 40)), axis=1)
    return out


def fx_glitch(fr, t, amt=1.0):
    out = fr.copy()
    rng = np.random.default_rng(int(t * 1000))
    sh = int(18 * amt)
    out[..., 0] = np.roll(fr[..., 0], sh, axis=1)
    out[..., 2] = np.roll(fr[..., 2], -sh, axis=1)
    for _ in range(int(6 * amt)):
        y = int(rng.uniform(0, H - 60))
        h = int(rng.uniform(10, 60))
        out[y:y + h] = np.roll(out[y:y + h], int(rng.uniform(-120, 120) * amt), axis=1)
    return out


def motion_blur(fr, px, axis=1):
    px = int(px)
    if px < 3:
        return fr
    k = np.zeros((1, px) if axis == 1 else (px, 1), np.float32)
    k[:] = 1.0 / px
    return cv2.filter2D(fr, -1, k)


def zoom_blur(fr, amt):
    if amt < 0.01:
        return fr
    acc = fr.astype(np.float32)
    for i in range(1, 4):
        z = 1 + amt * i / 3
        acc += warp(fr, 0.5, 0.5, z)
    return (acc / 4).astype(np.uint8)


# ---------------------------------------------------------------- captions
def phrases_for(words_abs, shot_of, shots):
    """Group words into caption phrases of up to 3 words (break at punctuation and shot boundaries)."""
    out, cur = [], []
    for i, (w, s, e) in enumerate(words_abs):
        if not shots[shot_of[i]].get("captions", True):
            if cur:
                out.append(cur)
                cur = []
            continue
        if cur and (shot_of[cur[-1]] != shot_of[i] or len(cur) >= 3):
            out.append(cur)
            cur = []
        cur.append(i)
        if re.search(r"[.,?!…]$|\.\.\.$", w):
            out.append(cur)
            cur = []
    if cur:
        out.append(cur)
    return out


@lru_cache(maxsize=48)
def caption_layer(words, active):
    f = ImageFont.truetype(INTER, 66)
    sp = f.getlength(" ")
    ws = [f.getlength(w) for w in words]
    tw = int(sum(ws) + sp * (len(words) - 1)) + 40
    asc, desc = f.getmetrics()
    im = Image.new("RGBA", (tw + 40, asc + desc + 50), (0, 0, 0, 0))
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
    ds = ImageDraw.Draw(sh)
    d = ImageDraw.Draw(im)
    x = 30
    for k, (w, wl) in enumerate(zip(words, ws)):
        ds.text((x + 4, 30), w, font=f, fill=(0, 0, 0, 200), stroke_width=8, stroke_fill=(0, 0, 0, 200))
        d.text((x, 24), w, font=f, fill=(*(YELLOW if k == active else WHITE), 255), stroke_width=7, stroke_fill=(0, 0, 0, 255))
        x += wl + sp
    sh = sh.filter(ImageFilter.GaussianBlur(6))
    return np.asarray(Image.alpha_composite(sh, im))


@lru_cache(maxsize=48)
def caption_box_layer(words, active, accent=(255, 122, 26)):
    """Alternate caption look: uppercase words, the active word on a solid accent box (black text)."""
    f = ImageFont.truetype(INTER, 58)
    words = tuple(w.upper() for w in words)
    sp = f.getlength(" ") * 1.1
    ws = [f.getlength(w) for w in words]
    asc, desc = f.getmetrics()
    padx, pady = 16, 8
    tw = int(sum(ws) + sp * (len(words) - 1)) + 2 * padx + 40
    im = Image.new("RGBA", (tw, asc + desc + 2 * pady + 30), (0, 0, 0, 0))
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
    d, ds = ImageDraw.Draw(im), ImageDraw.Draw(sh)
    x = 20 + padx
    for k, (w, wl) in enumerate(zip(words, ws)):
        if k == active:
            d.rounded_rectangle([x - padx, 10, x + wl + padx, 10 + asc + desc + pady], 10, fill=(*accent, 255))
            d.text((x, 10 + pady // 2), w, font=f, fill=(15, 15, 15, 255))
        else:
            ds.text((x + 3, 14 + pady // 2), w, font=f, fill=(0, 0, 0, 220), stroke_width=6, stroke_fill=(0, 0, 0, 220))
            d.text((x, 10 + pady // 2), w, font=f, fill=(250, 250, 250, 255), stroke_width=3, stroke_fill=(0, 0, 0, 255))
        x += wl + sp
    sh = sh.filter(ImageFilter.GaussianBlur(5))
    return np.asarray(Image.alpha_composite(sh, im))


@lru_cache(maxsize=48)
def caption_pill_layer(words, active, accent=(180, 108, 255)):
    """Alternate caption look 'pill': sentence-case words on a frosted dark rounded pill, centred; the active word in
    the accent colour with a small accent dot under it."""
    f = ImageFont.truetype(INTER, 54)
    sp = f.getlength(" ")
    ws = [f.getlength(w) for w in words]
    asc, desc = f.getmetrics()
    tw = int(sum(ws) + sp * (len(words) - 1))
    h = asc + desc + 40
    im = Image.new("RGBA", (tw + 76, h + 14), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, im.width - 1, h], h // 2, fill=(12, 8, 22, 190), outline=(*accent, 120), width=2)
    x = 38
    for k, (w, wl) in enumerate(zip(words, ws)):
        col = (*accent, 255) if k == active else (245, 243, 250, 255)
        d.text((x, 16), w, font=f, fill=col)
        if k == active:
            d.ellipse([x + wl / 2 - 5, h + 2, x + wl / 2 + 5, h + 12], fill=(*accent, 255))
        x += wl + sp
    return np.asarray(im)


@lru_cache(maxsize=96)
def caption_line_layer(words, active, frac_q, accent=(95, 200, 255)):
    """Alternate caption look 'line': sentence-case white words with a soft shadow, the active word in the accent
    colour, and a thin accent 'water line' under the phrase that fills from left to right as it is spoken."""
    f = ImageFont.truetype(INTER, 60)
    sp = f.getlength(" ")
    ws = [f.getlength(w) for w in words]
    asc, desc = f.getmetrics()
    tw = int(sum(ws) + sp * (len(words) - 1))
    im = Image.new("RGBA", (tw + 60, asc + desc + 44), (0, 0, 0, 0))
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
    d, ds = ImageDraw.Draw(im), ImageDraw.Draw(sh)
    x = 30
    for k, (w, wl) in enumerate(zip(words, ws)):
        ds.text((x + 3, 8), w, font=f, fill=(0, 0, 0, 230), stroke_width=7, stroke_fill=(0, 0, 0, 230))
        d.text((x, 4), w, font=f, fill=(*accent, 255) if k == active else (255, 255, 255, 255))
        x += wl + sp
    y = asc + desc + 22
    d.rectangle([30, y, 30 + tw, y + 5], fill=(255, 255, 255, 70))
    d.rectangle([30, y, 30 + int(tw * frac_q / 20), y + 5], fill=(*accent, 255))
    sh = sh.filter(ImageFilter.GaussianBlur(7))
    return np.asarray(Image.alpha_composite(sh, im))


SERIF = "/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf"


@lru_cache(maxsize=96)
def caption_serif_layer(words, active, accent=(235, 80, 95)):
    """Alternate caption look 'serif': Victorian-style bold serif words in warm ivory with a soft dark shadow, the active
    word in the accent colour, framed by two thin ornamental rules."""
    f = ImageFont.truetype(SERIF if Path(SERIF).exists() else INTER, 64)
    sp = f.getlength(" ")
    ws = [f.getlength(w) for w in words]
    asc, desc = f.getmetrics()
    tw = int(sum(ws) + sp * (len(words) - 1))
    im = Image.new("RGBA", (tw + 80, asc + desc + 40), (0, 0, 0, 0))
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
    d, ds = ImageDraw.Draw(im), ImageDraw.Draw(sh)
    x = 40
    for k, (w, wl) in enumerate(zip(words, ws)):
        ds.text((x + 3, 14), w, font=f, fill=(0, 0, 0, 235), stroke_width=8, stroke_fill=(0, 0, 0, 235))
        d.text((x, 10), w, font=f, fill=(*accent, 255) if k == active else (246, 238, 222, 255))
        x += wl + sp
    y = asc + desc + 22
    for x0, x1 in ((40, 40 + tw * 0.42), (40 + tw * 0.58, 40 + tw)):
        d.line([x0, y, x1, y], fill=(246, 238, 222, 150), width=2)
    d.polygon([(40 + tw / 2, y - 6), (46 + tw / 2, y), (40 + tw / 2, y + 6), (34 + tw / 2, y)], fill=(*accent, 255))
    sh = sh.filter(ImageFilter.GaussianBlur(7))
    return np.asarray(Image.alpha_composite(sh, im))


@lru_cache(maxsize=48)
def caption_tape_layer(words, active, accent=(150, 220, 60)):
    """Alternate caption look 'tape': condensed uppercase words on a strip of off-white masking tape with torn ends,
    tilted slightly; the active word sits on a highlighter swipe in the accent colour (field-notebook feel)."""
    f = ImageFont.truetype(ANTON, 58)
    up = [w.upper() for w in words]
    sp = f.getlength(" ")
    ws = [f.getlength(w) for w in up]
    asc, desc = f.getmetrics()
    tw = int(sum(ws) + sp * (len(up) - 1))
    w_, h_ = tw + 70, asc + desc + 26
    im = Image.new("RGBA", (w_ + 40, h_ + 40), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    rnd = np.random.default_rng(len(" ".join(words)))
    # torn tape: zig-zag ends
    pts = [(20, 20)] + [(20 + w_, 20)]
    pts += [(20 + w_ + (6 if k % 2 else -4) + rnd.integers(-3, 4), 20 + h_ * k / 8) for k in range(1, 8)]
    pts += [(20 + w_, 20 + h_), (20, 20 + h_)]
    pts += [(20 + (-6 if k % 2 else 4) + rnd.integers(-3, 4), 20 + h_ * (8 - k) / 8) for k in range(1, 8)]
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).polygon([(x + 4, y + 6) for x, y in pts], fill=(0, 0, 0, 150))
    sh = sh.filter(ImageFilter.GaussianBlur(6))
    d.polygon(pts, fill=(238, 231, 210, 246))
    d.line([24, 24, 16 + w_, 24], fill=(255, 252, 240, 170), width=2)            # light top edge
    d.line([24, 16 + h_, 16 + w_, 16 + h_], fill=(205, 195, 170, 200), width=2)  # shaded bottom edge
    bb = f.getbbox("HXG")
    ty = 20 + (h_ - (bb[3] - bb[1])) / 2 - bb[1]
    x = 55
    for k, (w, wl) in enumerate(zip(up, ws)):
        if k == active:
            d.rounded_rectangle([x - 7, ty + bb[1] - 6, x + wl + 7, ty + bb[3] + 6], 5, fill=(*accent, 235))
        d.text((x, ty), w, font=f, fill=(28, 28, 26, 255))
        x += wl + sp
    im = Image.alpha_composite(sh, im).rotate(-1.2, resample=Image.BICUBIC, expand=True)
    return np.asarray(im)


@lru_cache(maxsize=96)
def caption_sonar_layer(words, active, ping, accent=(60, 240, 200)):
    """Alternate caption look 'sonar': clean white words with a soft cyan glow, the active word in the accent colour,
    and a sonar ping (dot + expanding ring, `ping` 0..9) to the left of the phrase."""
    f = ImageFont.truetype(INTER if Path(INTER).exists() else ANTON, 54)
    sp = f.getlength(" ")
    ws = [f.getlength(w) for w in words]
    asc, desc = f.getmetrics()
    tw = int(sum(ws) + sp * (len(words) - 1))
    pad = 96
    im = Image.new("RGBA", (tw + pad + 40, asc + desc + 60), (0, 0, 0, 0))
    gl = Image.new("RGBA", im.size, (0, 0, 0, 0))
    d, dg = ImageDraw.Draw(im), ImageDraw.Draw(gl)
    cy = 30 + (asc + desc) / 2
    r = 6 + ping * 3.2
    a = int(220 * (1 - ping / 10))
    d.ellipse([40 - r, cy - r, 40 + r, cy + r], outline=(*accent, a), width=3)
    d.ellipse([34, cy - 6, 46, cy + 6], fill=(*accent, 255))
    x = pad
    for k, (w, wl) in enumerate(zip(words, ws)):
        col = (*accent, 255) if k == active else (245, 250, 252, 255)
        dg.text((x, 30), w, font=f, fill=(*accent, 150) if k == active else (0, 30, 40, 220), stroke_width=6,
                stroke_fill=(*accent, 90) if k == active else (0, 20, 30, 200))
        d.text((x, 30), w, font=f, fill=col)
        x += wl + sp
    gl = gl.filter(ImageFilter.GaussianBlur(8))
    return np.asarray(Image.alpha_composite(gl, im))


VOLT_FONT = str(HERE / "motion" / "hyperframes" / "assets" / "fonts" / "Montserrat-Black.ttf")


def _bolt_points(x0, x1, y, seed, amp=7, n=7):
    rng = np.random.default_rng(seed)
    xs = np.linspace(x0, x1, n)
    return [(float(x), float(y + (rng.uniform(-amp, amp) if 0 < i < n - 1 else 0))) for i, x in enumerate(xs)]


@lru_cache(maxsize=64)
def caption_volt_layer(words, active, accent=(178, 132, 255)):
    """Alternate caption look 'volt': heavy white caps with a dark soft shadow; the active word in electric violet
    with a glow and a small jagged bolt underline."""
    f = ImageFont.truetype(VOLT_FONT if Path(VOLT_FONT).exists() else ANTON, 52)
    try:
        f.set_variation_by_name("Black")      # variable font: defaults to Thin otherwise
    except Exception:
        pass
    words = tuple(w.upper() for w in words)
    sp = f.getlength(" ") * 1.1
    ws = [f.getlength(w) for w in words]
    asc, desc = f.getmetrics()
    tw = int(sum(ws) + sp * (len(words) - 1))
    im = Image.new("RGBA", (tw + 60, asc + desc + 64), (0, 0, 0, 0))
    gl = Image.new("RGBA", im.size, (0, 0, 0, 0))
    d, dg = ImageDraw.Draw(im), ImageDraw.Draw(gl)
    x = 30
    for k, (w, wl) in enumerate(zip(words, ws)):
        on = k == active
        dg.text((x, 22), w, font=f, fill=(*accent, 210) if on else (0, 0, 10, 230), stroke_width=8,
                stroke_fill=(*accent, 120) if on else (0, 0, 10, 200))
        d.text((x, 22), w, font=f, fill=(*accent, 255) if on else (250, 250, 255, 255))
        if on:
            pts = _bolt_points(x + 2, x + wl - 2, 22 + asc + 12, sum(map(ord, w)), amp=6, n=6)
            dg.line(pts, fill=(*accent, 255), width=12)
            d.line(pts, fill=(*accent, 255), width=6)
            d.line(pts, fill=(255, 255, 255, 255), width=2)
        x += wl + sp
    gl = gl.filter(ImageFilter.GaussianBlur(9))
    return np.asarray(Image.alpha_composite(gl, im))


MONO = "/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-ExtraBold.ttf"


@lru_cache(maxsize=64)
def caption_ticker_layer(words, active, accent=(80, 255, 140)):
    """Alternate caption look 'ticker': sports-broadcast lower third. Anton caps in white on a slanted navy bar,
    the active word inverted onto a neon box; the whole line is sheared like broadcast italics."""
    f = ImageFont.truetype(ANTON, 56)
    words = tuple(w.upper() for w in words)
    sp = f.getlength(" ") * 1.4
    ws = [f.getlength(w) for w in words]
    asc, desc = f.getmetrics()
    tw = int(sum(ws) + sp * (len(words) - 1))
    Wd, Hd = tw + 110, asc + desc + 36
    im = Image.new("RGBA", (Wd, Hd), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.polygon([(22, 6), (Wd - 4, 6), (Wd - 22, Hd - 6), (4, Hd - 6)], fill=(10, 16, 40, 220))
    d.polygon([(8, 6), (20, 6), (6, Hd - 6), (-6, Hd - 6)], fill=(*accent, 255))
    x = 55
    for k, (w, wl) in enumerate(zip(words, ws)):
        on = k == active
        if on:
            d.rectangle([x - 8, 12, x + wl + 8, Hd - 12], fill=(*accent, 255))
        d.text((x, 16), w, font=f, fill=(8, 14, 30, 255) if on else (250, 252, 255, 255))
        x += wl + sp
    sh = 0.18
    im = im.transform((int(Wd + Hd * sh), Hd), Image.AFFINE, (1, sh, -Hd * sh, 0, 1, 0), Image.BICUBIC)
    return np.asarray(im)


CHALK = str(HERE / "fonts" / "PatrickHand-Regular.ttf")


@lru_cache(maxsize=64)
def caption_chalk_layer(words, active, accent=(255, 168, 200)):
    """Alternate caption look 'chalk': handwritten chalk words on a faint smudge of blackboard; the active word turns
    pastel chalk-pink with a hand-drawn wobbly underline. Grainy chalk texture comes from a noise mask on the strokes."""
    f = ImageFont.truetype(CHALK, 76)
    sp = f.getlength(" ") * 1.25
    ws = [f.getlength(w) for w in words]
    asc, desc = f.getmetrics()
    tw = int(sum(ws) + sp * (len(words) - 1))
    Wd, Hd = tw + 120, asc + desc + 56
    seed = sum(map(ord, "".join(words))) % 7919
    rng = np.random.default_rng(seed)
    bg = Image.new("RGBA", (Wd, Hd), (0, 0, 0, 0))
    ImageDraw.Draw(bg).rounded_rectangle([20, 8, Wd - 20, Hd - 8], radius=30, fill=(22, 30, 34, 165))
    bg = bg.filter(ImageFilter.GaussianBlur(12))
    tx = Image.new("RGBA", (Wd, Hd), (0, 0, 0, 0))
    d = ImageDraw.Draw(tx)
    x = 60
    for k, (w, wl) in enumerate(zip(words, ws)):
        on = k == active
        col = (*accent, 255) if on else (240, 242, 236, 255)
        d.text((x, 18), w, font=f, fill=col)
        if on:
            y = 18 + asc + 4
            pts = [(x - 4 + wl * t / 8, y + float(rng.uniform(-2.5, 2.5))) for t in range(9)]
            d.line(pts, fill=col, width=5)
        x += wl + sp
    a = np.asarray(tx).copy()
    grain = np.random.default_rng(seed + 1).uniform(0.7, 1.0, a.shape[:2])
    a[..., 3] = (a[..., 3] * grain).astype(np.uint8)
    return np.asarray(Image.alpha_composite(bg, Image.fromarray(a)))


@lru_cache(maxsize=64)
def caption_marker_layer(words, active, accent=(255, 226, 90)):
    """Alternate caption look 'marker': clean white Inter words with a soft shadow; the active word gets a slightly
    uneven yellow highlighter swipe behind it, as if marked in a case file."""
    f = ImageFont.truetype(INTER, 54)
    sp = f.getlength(" ") * 1.6
    ws = [f.getlength(w) for w in words]
    asc, desc = f.getmetrics()
    tw = int(sum(ws) + sp * (len(words) - 1))
    im = Image.new("RGBA", (tw + 80, asc + desc + 50), (0, 0, 0, 0))
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
    d, ds = ImageDraw.Draw(im), ImageDraw.Draw(sh)
    x = 40
    rng = np.random.default_rng(sum(map(ord, "".join(words))) % 7919)
    for k, (w, wl) in enumerate(zip(words, ws)):
        on = k == active
        if on:
            y0, y1 = 22 + asc * 0.30, 22 + asc + desc * 0.35
            sk = float(rng.uniform(-3, 3))
            d.polygon([(x - 7, y0 + sk), (x + wl + 8, y0 - sk), (x + wl + 6, y1 - sk), (x - 5, y1 + sk)], fill=(*accent, 230))
        ds.text((x, 22), w, font=f, fill=(0, 0, 0, 230), stroke_width=6, stroke_fill=(0, 0, 0, 200))
        x += wl + sp
    sh = sh.filter(ImageFilter.GaussianBlur(7))
    d2 = ImageDraw.Draw(im)
    x = 40
    for k, (w, wl) in enumerate(zip(words, ws)):
        d2.text((x, 22), w, font=f, fill=(30, 26, 20, 255) if k == active else (250, 248, 242, 255))
        x += wl + sp
    return np.asarray(Image.alpha_composite(sh, im))


@lru_cache(maxsize=64)
def caption_slab_layer(words, active, accent=(255, 90, 42)):
    """Alternate caption look 'slab': heavy warm-white caps sitting on a dark basalt slab with a jagged rock top edge
    and thin strata lines; the active word glows ember-red like hot rock."""
    f = ImageFont.truetype(ANTON, 58)
    words = tuple(w.upper() for w in words)
    sp = f.getlength(" ") * 1.2
    ws = [f.getlength(w) for w in words]
    asc, desc = f.getmetrics()
    tw = int(sum(ws) + sp * (len(words) - 1))
    Wd, Hd = tw + 90, asc + desc + 34
    im = Image.new("RGBA", (Wd, Hd + 20), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    rng = np.random.default_rng(sum(map(ord, "".join(words))) % 9973)
    top = [(0, 22)] + [(x, 12 + float(rng.uniform(0, 12))) for x in range(18, Wd - 10, 26)] + [(Wd, 20)]
    d.polygon(top + [(Wd, Hd + 8), (0, Hd + 8)], fill=(18, 11, 8, 215))
    for k in range(2):
        y = Hd - 2 + k * 7
        d.line([(8, y), (Wd - 8, y + int(rng.uniform(-3, 3)))], fill=(120, 62, 32, 170), width=2)
    gl = Image.new("RGBA", im.size, (0, 0, 0, 0))
    dg = ImageDraw.Draw(gl)
    x = 45
    for k, (w, wl) in enumerate(zip(words, ws)):
        on = k == active
        if on:
            dg.text((x, 22), w, font=f, fill=(*accent, 255), stroke_width=12, stroke_fill=(*accent, 230))
        d.text((x, 22), w, font=f, fill=(255, 196, 120, 255) if on else (250, 240, 228, 255))
        x += wl + sp
    gl = gl.filter(ImageFilter.GaussianBlur(10))
    return np.asarray(Image.alpha_composite(gl, im))


@lru_cache(maxsize=64)
def caption_hud_layer(words, active, accent=(255, 140, 40)):
    """Alternate caption look 'hud': clean condensed white caps like a helmet readout, the active word in NASA orange
    framed by thin corner brackets; a small orange tick leads the line."""
    f = ImageFont.truetype(MONO if Path(MONO).exists() else INTER, 46)
    words = tuple(w.upper() for w in words)
    sp = f.getlength(" ") * 0.9
    ws = [f.getlength(w) for w in words]
    asc, desc = f.getmetrics()
    tw = int(sum(ws) + sp * (len(words) - 1))
    im = Image.new("RGBA", (tw + 110, asc + desc + 60), (0, 0, 0, 0))
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
    d, ds = ImageDraw.Draw(im), ImageDraw.Draw(sh)
    y0 = 28
    d.rectangle([14, y0 + 8, 22, y0 + asc - 6], fill=(*accent, 255))
    x = 44
    for k, (w, wl) in enumerate(zip(words, ws)):
        on = k == active
        ds.text((x, y0), w, font=f, fill=(0, 0, 0, 220), stroke_width=6, stroke_fill=(0, 0, 0, 200))
        d.text((x, y0), w, font=f, fill=(*accent, 255) if on else (245, 245, 240, 255))
        if on:
            x0, x1, t0, t1, L = x - 10, x + wl + 10, y0 - 6, y0 + asc + desc - 2, 12
            for (ax, ay, bx, by) in ((x0, t0, x0 + L, t0), (x0, t0, x0, t0 + L), (x1, t0, x1 - L, t0), (x1, t0, x1, t0 + L),
                                     (x0, t1, x0 + L, t1), (x0, t1, x0, t1 - L), (x1, t1, x1 - L, t1), (x1, t1, x1, t1 - L)):
                d.line([(ax, ay), (bx, by)], fill=(*accent, 255), width=3)
        x += wl + sp
    sh = sh.filter(ImageFilter.GaussianBlur(6))
    return np.asarray(Image.alpha_composite(sh, im))


@lru_cache(maxsize=48)
def caption_mono_layer(words, active, accent=(46, 196, 182)):
    """Alternate caption look 'mono': typewriter words on a dark strip, left-aligned; the active word in the accent
    colour with an underline."""
    f = ImageFont.truetype(MONO if Path(MONO).exists() else INTER, 50)
    sp = f.getlength(" ")
    ws = [f.getlength(w) for w in words]
    asc, desc = f.getmetrics()
    tw = int(sum(ws) + sp * (len(words) - 1))
    im = Image.new("RGBA", (tw + 56, asc + desc + 34), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, im.width - 1, im.height - 1], fill=(6, 10, 12, 175))
    d.rectangle([0, 0, 7, im.height - 1], fill=(*accent, 255))
    x = 30
    for k, (w, wl) in enumerate(zip(words, ws)):
        col = (*accent, 255) if k == active else (240, 240, 235, 255)
        d.text((x, 12), w, font=f, fill=col)
        if k == active:
            d.rectangle([x, asc + desc + 16, x + wl, asc + desc + 21], fill=(*accent, 255))
        x += wl + sp
    return np.asarray(im)


@lru_cache(maxsize=16)
def hud_layer(text):
    f = ImageFont.truetype(INTER_SB, 30)
    tw = int(f.getlength(text))
    im = Image.new("RGBA", (tw + 92, 58), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, im.width - 1, 57], 12, fill=(8, 10, 14, 170), outline=(255, 255, 255, 60), width=2)
    d.text((62, 11), text, font=f, fill=(240, 240, 240, 255))
    return np.asarray(im)


GRADES = {"doc": (0.97, 1.0, 1.03, -2, 0.78), "lava": (1.08, 0.98, 0.88, 0, 0.9), "warm": (1.06, 1.0, 0.9, 0), "cold": (0.9, 0.98, 1.1, -2), "night": (0.84, 0.92, 1.08, -5), "space": (1.02, 0.95, 1.07, -3, 1.08), "ice": (0.93, 1.0, 1.08, -2, 0.82), "archive": (1.08, 1.0, 0.84, 4, 0.5), "macro": (1.05, 1.03, 0.93, 2, 1.12), "abyss": (0.93, 1.0, 1.08, -4, 0.9), "storm": (0.97, 0.96, 1.07, -3, 0.82), "apollo": (1.05, 1.0, 0.93, 3, 0.86), "ember": (1.08, 0.98, 0.88, 2, 0.92), "tungsten": (1.07, 1.0, 0.89, 6, 0.86), "arena": (1.02, 1.0, 1.03, 2, 1.14), "indigo": (0.93, 0.96, 1.1, 1, 0.92), "none": (1, 1, 1, 0)}


@lru_cache(maxsize=8)
def twinkle_field(seed):
    """Soft star field (0..1, H x W) for the 'twinkle' transition: a few hundred glowing points plus cross glints."""
    rng = np.random.default_rng(seed * 7717 + 3)
    m = np.zeros((H, W), np.float32)
    g = np.zeros((H, W), np.float32)
    n = 420
    xs, ys = rng.integers(0, W, n), rng.integers(0, H, n)
    m[ys, xs] = rng.uniform(0.4, 1.0, n)
    for i in rng.choice(n, 26, replace=False):
        x0, y0 = int(xs[i]), int(ys[i])
        cv2.line(g, (x0 - 40, y0), (x0 + 40, y0), 0.5, 1)
        cv2.line(g, (x0, y0 - 40), (x0, y0 + 40), 0.5, 1)
        m[y0, x0] = 4.0
    m = cv2.GaussianBlur(m, (0, 0), 1.3) * 6 + cv2.GaussianBlur(g, (0, 0), 0.8) * 1.2 + cv2.GaussianBlur(m, (0, 0), 8) * 10
    return np.clip(m, 0, 1)


def iris_mask(p, cx=0.5, cy=0.5):
    """0..1 float mask of a circle that grows from nothing (p=0) to beyond the frame corners (p=1)."""
    r = ease_io(p) * math.hypot(W, H) * 0.62
    yy, xx = np.ogrid[:H, :W]
    dist = np.sqrt((xx - cx * W) ** 2 + (yy - cy * H) ** 2)
    return np.clip((r - dist) / 30 + 0.5, 0, 1)[..., None].astype(np.float32)


# ---------------------------------------------------------------- main
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("spec")
    ap.add_argument("--preview", action="store_true")
    ap.add_argument("--from", dest="t_from", type=float, default=0)
    ap.add_argument("--to", dest="t_to", type=float)
    ap.add_argument("--jobs", type=int, default=4, help="render this many chunks in parallel")
    ap.add_argument("--stills", action="store_true", help="QA: one frame from 70%% into every shot, as contact sheets")
    ap.add_argument("--audio-only", action="store_true", help="rebuild the soundtrack and swap it into the existing render")
    ap.add_argument("--part", help=argparse.SUPPRESS)   # internal: render one chunk, video only, into this file
    args = ap.parse_args()
    spec_path = Path(args.spec).resolve()
    base = spec_path.parent
    spec = json.loads(spec_path.read_text(encoding="utf-8"))
    shots = spec["shots"]
    for sh in shots:
        for ov in sh.get("overlays", []):
            if ov["mg"] == "clip":
                ov["_dir"] = str(base / ov["dir"])
    out = (base / spec["out"]).resolve()
    if args.preview:
        out = out.with_name(out.stem + "_preview.mp4")
    out.parent.mkdir(parents=True, exist_ok=True)
    work = out.parent / (Path(spec["out"]).stem + "_work")
    work.mkdir(exist_ok=True)

    # 1. Voice + word timing (Whisper gets a decoded array; this PyAV build can't open files itself).
    run = lambda a: subprocess.run(a, check=True, capture_output=True)  # noqa: E731
    takes = spec["audio"] if isinstance(spec["audio"], list) else [spec["audio"]]
    gap = spec.get("take_gap", 0.4)   # breath between takes (chapters)
    ins = sum((["-i", str(base / a)] for a in takes), [])
    graph = "".join(f"[{i}:a]aresample={SR},aformat=channel_layouts=stereo,apad=pad_dur={gap if i < len(takes) - 1 else 0}[a{i}];"
                    for i in range(len(takes)))
    graph += "".join(f"[a{i}]" for i in range(len(takes))) + f"concat=n={len(takes)}:v=0:a=1,atempo={spec.get('speed', 1.0)}[v]"
    run(["ffmpeg", "-y", "-v", "error", *ins, "-filter_complex", graph, "-map", "[v]", "-c:a", "pcm_s16le",
         str(work / "voice_raw.wav")])
    voice = read_audio(work / "voice_raw.wav")
    from faster_whisper import WhisperModel
    mono16 = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(work / "voice_raw.wav"), "-ac", "1", "-ar",
                                           "16000", "-f", "f32le", "-"], capture_output=True).stdout, np.float32)
    cache = work / "whisper.json"
    key = "|".join(f"{a}:{(base / a).stat().st_mtime}" for a in takes) + f"-{spec.get('speed', 1.0)}-{gap}"
    if cache.exists() and json.loads(cache.read_text()).get("key") == key:
        heard = [type("Wd", (), w) for w in json.loads(cache.read_text())["words"]]
    else:
        segs, _ = WhisperModel("small.en", device="cpu", compute_type="int8").transcribe(mono16, word_timestamps=True, language="en")
        heard = [w for s in segs for w in (s.words or [])]
        cache.write_text(json.dumps({"key": key, "words": [{"word": w.word, "start": w.start, "end": w.end} for w in heard]}))
    script, owner = [], []
    for si, sh in enumerate(shots):
        for w in sh["text"].split():
            script.append(w)
            owner.append(si)
    times = align(script, heard)
    print(f"script {len(script)} words, heard {len(heard)}")

    # 2. Cuts and pauses (as in reels: a pause is silence inserted in the voice before a shot).
    raw_starts = [0.0 if si == 0 else max(times[owner.index(si)][0] - LEAD, 0.0) for si in range(len(shots))]
    pieces, cursor, pts, gaps = [], 0, [], []
    for si, sh in enumerate(shots):
        d = sh.get("pause_before", 0)
        if d and si:
            cut = int(raw_starts[si] * SR)
            pieces += [voice[cursor:cut], np.zeros((int(d * SR), 2), np.float32)]
            pts.append(raw_starts[si])
            gaps.append(d)
            cursor = cut
    pieces += [voice[cursor:], np.zeros((int(TAIL * SR), 2), np.float32)]
    voice = np.concatenate(pieces)
    total = len(voice) / SR

    def remap(t):
        return t + sum(g for p, g in zip(pts, gaps) if p <= t + 1e-6)
    starts = [remap(t) for t in raw_starts]
    times = [(remap(s), remap(e)) for s, e in times]
    ends = starts[1:] + [total]
    ctxs = []
    for si in range(len(shots)):
        ctxs.append(Ctx([(script[i], times[i][0]) for i in range(len(script)) if owner[i] == si], starts[si]))

    def abs_at(si, x):
        return starts[si] + ctxs[si].at(x)

    # 3. Audio: voice fx, music (+ muffle), ambience, sfx, mix.
    for si, sh in enumerate(shots):
        vf = sh.get("voice_fx")
        if vf and vf.get("fx") == "echo":
            t0 = abs_at(si, vf["at"])
            wi = next(i for i in range(len(script)) if owner[i] == si and abs(times[i][0] - t0) < 0.02)
            a, b = int(times[wi][0] * SR), int(min(times[wi][1] + 0.08, total) * SR)
            word = voice[a:b].copy()
            for k, (dl, g) in enumerate([(0.16, 0.42), (0.32, 0.24), (0.48, 0.12)]):
                s = b + int((dl - 0.0) * SR) - (b - a) // 2
                e = min(s + len(word), len(voice))
                lp = sosfilt(butter(2, 3000 - k * 800, fs=SR, output="sos"), word, axis=0)
                voice[s:e] += lp[: e - s] * g
    mix = voice.copy()
    if spec.get("music_cues") or spec.get("music"):
        music = music_bed(spec, base, starts, len(voice))
        mf = np.zeros(len(music), np.float32)
        for si, sh in enumerate(shots):
            if sh.get("music_fx") == "muffle":
                a, b = int(starts[si] * SR), int(ends[si] * SR)
                mf[a:b] = 1
        if mf.any():
            ramp = int(0.15 * SR)
            mf = _movavg(mf, ramp)
            muff = sosfilt(butter(4, 450, fs=SR, output="sos"), music, axis=0)
            music = music * (1 - mf[:, None]) + muff * mf[:, None] * 1.4
        # "music_fx": "drop" — cut the music out completely for a twist/reveal shot (0.25 s ramps), it comes back after
        md = np.zeros(len(music), np.float32)
        for si, sh in enumerate(shots):
            if sh.get("music_fx") == "drop":
                md[int(starts[si] * SR): int(ends[si] * SR)] = 1
        if md.any():
            ramp = int(0.25 * SR)
            md = np.clip(_movavg(md, ramp), 0, 1)
            music = music * (1 - md[:, None])
        if not args.part:
            write_wav(work / "music.wav", music)
        env = np.abs(voice).mean(axis=1)
        hop = 441
        frames = env[: len(env) // hop * hop].reshape(-1, hop).max(axis=1)
        gain_f, level = np.empty_like(frames), 0.0
        duck = 10 ** (-spec.get("music_duck_db", 7.5) / 20)   # music under narration: -7.5 dB by default (keep 4-8 dB)
        for i, v in enumerate(frames):
            level = max(v, level * 0.93)
            gain_f[i] = duck if level > 0.02 else 1.0
        gain_f = np.convolve(gain_f, np.ones(8) / 8, "same")
        gain = np.repeat(gain_f, hop)
        gain = np.concatenate([gain, np.full(len(music) - len(gain), 1.0)])
        fo = int(2.0 * SR)
        gain[-fo:] *= np.linspace(1, 0, fo)
        mix += music * gain[:, None] * spec.get("music_volume", 0.35)
    runs = []                                       # consecutive shots with the same bed play as one continuous segment
    for si, sh in enumerate(shots):
        amb = sh.get("amb")
        if amb and runs and runs[-1][2] == amb and runs[-1][1] == si - 1:
            runs[-1][1] = si
        elif amb:
            runs.append([si, si, amb])
    for si, sj, amb in runs:
        if True:
            a, b = int(starts[si] * SR), int(ends[sj] * SR)
            need = (b - a) / SR + 0.1
            alen = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                                                  str(AMB[amb["name"]])]))
            st = (5 + si * 3.1) % max(1.0, alen - need) if alen > need + 1 else 0.0   # wrap inside short ambience files
            src = read_audio(AMB[amb["name"]], start=st, dur=need)
            while len(src) < b - a and len(src):                                     # loop a bed shorter than the shot
                src = np.concatenate([src, src])
            src = src[: b - a]
            fade = min(len(src) // 2, int(0.3 * SR))
            src[:fade] *= np.linspace(0, 1, fade)[:, None]
            src[-fade:] *= np.linspace(1, 0, fade)[:, None]
            mix[a:a + len(src)] += src * amb.get("gain", 0.12)
    cues = []
    for si, sh in enumerate(shots):
        for c in sh.get("sfx", []):
            c = {"name": c} if isinstance(c, str) else c
            cues.append((c["name"], abs_at(si, c.get("at", 0.0)), float(c.get("gain", 1.0))))
        if sh.get("pause_before") and si and not any((c if isinstance(c, str) else c["name"]) == "impact" for c in sh.get("sfx", [])):
            cues.append(("impact", starts[si], 0.8))
    for name, at, g in cues:
        f, peak, pre, post, bg = SFX[name]
        pre = min(pre, peak, max(at, 0))
        clip = read_audio(f, start=peak - pre, dur=pre + post)
        fade = min(len(clip), int(0.12 * SR))
        clip[-fade:] *= np.linspace(1, 0, fade)[:, None]
        s = int((at - pre) * SR)
        e = min(s + len(clip), len(mix))
        if e > s >= 0:
            mix[s:e] += clip[: e - s] * bg * g
    pk = np.abs(mix).max()
    if pk > 0.98:
        mix *= 0.98 / pk
    if not args.part:
        write_wav(work / "mix.wav", mix, af="loudnorm=I=-14:TP=-1.5:LRA=11")
    if args.audio_only:
        tmp = out.with_name(out.stem + "_newaudio.mp4")
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(out), "-i", str(work / "mix.wav"), "-map", "0:v", "-map", "1:a",
                        "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", str(tmp)], check=True)
        tmp.replace(out)
        print(f"{out}  (new soundtrack)")
        return

    # 4. Video, frame by frame.
    scale_out = 0.5 if args.preview else 1.0
    t_from = args.t_from
    t_to = min(args.t_to or total, total)
    n0, n1 = int(t_from * FPS), int(t_to * FPS)
    if args.jobs > 1 and not args.part and not args.stills and n1 - n0 > 300:
        # Split the frames into chunks, render them in parallel child processes, then join and add the audio.
        bounds = [n0 + (n1 - n0) * k // args.jobs for k in range(args.jobs + 1)]
        parts = [work / f"part{k}.mp4" for k in range(args.jobs)]
        kids = [subprocess.Popen([sys.executable, __file__, str(spec_path), "--from", f"{bounds[k] / FPS:.6f}",
                                  "--to", f"{bounds[k + 1] / FPS:.6f}", "--part", str(parts[k]), "--jobs", "1",
                                  *(["--preview"] if args.preview else [])]) for k in range(args.jobs)]
        if any(k.wait() for k in kids):
            sys.exit("a render chunk failed")
        (work / "parts.txt").write_text("".join(f"file '{p_}'\n" for p_ in parts))
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(work / "parts.txt"),
                        "-ss", f"{t_from:.3f}", "-t", f"{t_to - t_from:.3f}", "-i", str(work / "mix.wav"), "-map", "0:v", "-map", "1:a",
                        "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", str(out)], check=True)
        for p_ in parts:
            p_.unlink()
        for i, (s_, e_) in enumerate(zip(starts, ends)):
            print(f"  shot {i + 1:2d}  {s_:6.2f}s  +{e_ - s_:4.2f}s  {shots[i]['text'][:50]}")
        (work / "timeline.json").write_text(json.dumps([{"start": round(a, 3), "dur": round(b - a, 3), "text": sh["text"]}
                                                        for a, b, sh in zip(starts, ends, shots)], indent=1))
        print(f"{out}  ({total:.1f}s, {out.stat().st_size / 1e6:.1f} MB)")
        return
    if args.part:
        out = Path(args.part)
    enc = None if args.stills else subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                            "-i", "-", *([] if args.part else ["-ss", f"{t_from:.3f}", "-t", f"{t_to - t_from:.3f}", "-i", str(work / "mix.wav")]),
                            "-vf", f"scale={int(W * scale_out)}:{int(H * scale_out)}" if args.preview else "null",
                            "-c:v", "libx264", "-preset", "ultrafast" if args.preview else "medium",
                            "-crf", "26" if args.preview else "21", "-pix_fmt", "yuv420p",
                            *(["-an"] if args.part else ["-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest"]),
                            str(out)], stdin=subprocess.PIPE)
    # grain + vignette
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    vig = 1 - 0.38 * (((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2) ** 1.2
    vig = np.clip(vig, 0.45, 1)[..., None].astype(np.float32)
    rng = np.random.default_rng(3)
    grain = [cv2.resize(rng.normal(0, 4, (H // 2, W // 2)).astype(np.float32), (W, H))[..., None] for _ in range(6)]
    look = spec.get("look", {})
    yy2, xx2 = np.mgrid[0:H, 0:W]
    leak_ramp = np.clip(1.2 - np.hypot(xx2 / W - 0.85, yy2 / H - 0.15) * 1.6, 0, 1)[..., None].astype(np.float32)
    del yy2, xx2
    hud_of, grade_of, cur_h, cur_g = [], [], look.get("hud"), look.get("grade", "none")
    for sh_ in shots:
        cur_h = sh_.get("hud", cur_h)
        cur_g = sh_.get("grade", cur_g)
        hud_of.append(cur_h)
        grade_of.append(cur_g)
    bar_h = int(H * look.get("bars", 0))

    words_abs = [(script[i], times[i][0], times[i][1]) for i in range(len(script))]
    phr = phrases_for(words_abs, owner, shots)
    phr_span = []
    for k, ph in enumerate(phr):
        s = words_abs[ph[0]][1]
        e = words_abs[ph[-1]][2] + 0.35
        if k + 1 < len(phr):
            e = min(e, words_abs[phr[k + 1][0]][1])
        if ends[owner[ph[0]]] < e:   # don't carry a phrase over the cut
            e = ends[owner[ph[0]]]
        phr_span.append((s, e))

    sources = {}

    def src(si):
        if si not in sources:
            sh = shots[si]
            v = sh["v"]
            dur = ends[si] - starts[si]
            if "img" in v:
                sources[si] = ImageSource(base / v["img"], v, dur)
            elif "video" in v:
                sources[si] = VideoSource(base / v["video"], v, dur)
            else:
                sources[si] = MgSource(v, dur, ctxs[si])
        return sources[si]

    def shot_frame(si, T):
        """Shot si at absolute time T, with its punch, shake, fx and overlays."""
        sh = shots[si]
        t = T - starts[si]
        ez, ef = 1.0, None
        pu = sh.get("punch")
        if pu:
            if pu is True:
                pu = {"at": 0.0, "zoom": 1.15}
            tp = ctxs[si].at(pu.get("at", 0.0))
            k = ease_out((t - tp) / 0.16) if t >= tp else 0.0
            ez = 1 + (pu.get("zoom", 1.5) / max(sh["v"].get("zoom", 1.0), 1) - 1) * k
            if pu.get("focus") and k > 0:
                f0 = sh["v"].get("focus", [0.5, 0.5])
                ef = [f0[0] + (pu["focus"][0] - f0[0]) * k, f0[1] + (pu["focus"][1] - f0[1]) * k]
        shake = (0, 0)
        for s_at in sh.get("shake", []):
            ts = t - ctxs[si].at(s_at)
            if 0 <= ts < 0.35:
                amp = 18 * (1 - ts / 0.35)
                shake = (amp * math.sin(ts * 90), amp * math.cos(ts * 70))
        fr = src(si).frame(t, ez, ef, shake)
        fr = np.ascontiguousarray(fr)
        for fx in sh.get("fx", []):
            fx = {"name": fx} if isinstance(fx, str) else fx
            if fx["name"] == "vhs":
                fr = fx_vhs(fr, T)
            elif fx["name"] == "light_off":
                ta = t - ctxs[si].at(fx["at"])
                if ta > 0:
                    flick = [1, 0.25, 0.9, 0.15, 0.6, 0.08][min(int(ta * FPS / 2), 5)]
                    fr = (fr.astype(np.float32) * flick).astype(np.uint8)
        for ov in sh.get("overlays", []):
            t0 = ctxs[si].at(ov.get("at", 0.0))
            dur = ov.get("dur", (ends[si] - starts[si]) - t0)
            if t0 <= t < t0 + dur:
                OV[ov["mg"]](fr, t - t0, dur, ov, ctxs[si])
        return fr

    TR = 4   # transition half-length in frames
    todo = range(n0, n1)
    if args.stills:
        todo = [int((s_ + 0.7 * (e_ - s_)) * FPS) for s_, e_ in zip(starts, ends)]
        tiles = []
    try:
        for n in todo:
            T = n / FPS
            si = max(i for i in range(len(shots)) if starts[i] <= T + 1e-6)
            # transitions around cut si (in) and cut si+1 (out)
            fr = None
            for cut in (si, si + 1):
                if cut <= 0 or cut >= len(shots):
                    continue
                kind = shots[cut].get("in", "cut")
                dn = n - int(round(starts[cut] * FPS))   # frames relative to the cut
                if kind == "cut" or not (-TR <= dn < TR):
                    continue
                p = (dn + TR) / (2 * TR)               # 0..1 across the transition
                A = shot_frame(cut - 1, T)
                B = shot_frame(cut, T)
                if kind == "whip":
                    if p < 0.5:
                        fr = np.roll(A, -int(W * ease_io(p) * 0.6), axis=1)
                    else:
                        fr = np.roll(B, int(W * (1 - ease_io(p)) * 0.6), axis=1)
                    fr = motion_blur(fr, 160 * math.sin(math.pi * p))
                elif kind == "zoom":
                    fr = zoom_blur(warp(A, .5, .5, 1 + 0.6 * p), 0.25 * math.sin(math.pi * p)) if p < 0.5 else \
                        zoom_blur(warp(B, .5, .5, 1 + 0.6 * (1 - p)), 0.25 * math.sin(math.pi * p))
                elif kind == "flash":
                    base_fr = A if p < 0.5 else B
                    w = 1 - abs(p - 0.5) * 2
                    fr = (base_fr.astype(np.float32) * (1 - w) + 255 * w).astype(np.uint8)
                elif kind == "glitch":
                    fr = fx_glitch(A if p < 0.5 else B, T, 1 - abs(p - 0.5) * 1.6)
                elif kind == "dip":
                    base_fr = A if p < 0.5 else B
                    fr = (base_fr.astype(np.float32) * abs(p - 0.5) * 2).astype(np.uint8)
                elif kind == "push":
                    off = int(W * ease_io(p))
                    fr = np.hstack([A[:, off:], B[:, :off]]) if off > 0 else A
                elif kind == "burn":
                    # old-film burn: a hot amber bloom sweeps in from one edge while the shots cross-fade underneath
                    w = math.sin(math.pi * p)
                    mix = A.astype(np.float32) * (1 - ease_io(p)) + B.astype(np.float32) * ease_io(p)
                    xs = np.linspace(0, 1, W, dtype=np.float32)[None, :]
                    ys = np.linspace(0, 1, H, dtype=np.float32)[:, None]
                    cx = 1.15 - 1.3 * p
                    glow = np.exp(-(((xs - cx) * 1.6) ** 2 + ((ys - 0.45) * 1.1) ** 2) / (0.08 + 0.25 * w))[..., None]
                    fr = np.clip(mix * (1 - 0.25 * w) + glow * np.array([255, 170, 80], np.float32) * (1.4 * w), 0, 255).astype(np.uint8)
                elif kind == "twinkle":
                    # starburst: a field of stars swells to brightness over the frame and the shots cross-fade beneath it
                    w = math.sin(math.pi * p)
                    q = min(1.0, max(0.0, (p - 0.3) / 0.4))
                    mix = A.astype(np.float32) * (1 - q) + B.astype(np.float32) * q
                    fr = np.clip(mix * (1 - 0.3 * w) + twinkle_field(cut)[..., None] * np.array([215, 225, 255], np.float32) * (1.5 * w), 0, 255).astype(np.uint8)
                elif kind == "swipe":
                    # broadcast stinger: a diagonal neon band sweeps across, revealing the next shot behind it
                    e = ease_io(p)
                    xs = np.arange(W, dtype=np.float32)[None, :]
                    ys = np.arange(H, dtype=np.float32)[:, None]
                    edge = (W + H * 0.5) * (1.2 * e - 0.1) - ys * 0.5
                    behind = (xs < edge)[..., None]
                    fr = np.where(behind, B, A).astype(np.float32)
                    band = (np.abs(xs - edge) < 46)[..., None]
                    fr = np.where(band, np.array([80, 255, 140], np.float32) * 0.9 + fr * 0.1, fr)
                    band2 = (np.abs(xs - (edge - 110)) < 14)[..., None]
                    fr = np.where(band2, np.array([255, 255, 255], np.float32), fr)
                    fr = np.clip(fr, 0, 255).astype(np.uint8)
                elif kind == "page":
                    # paper page: the next shot slides in from the right like a sheet laid on a desk, with a soft shadow
                    e = ease_io(p)
                    off = int(W * (1 - e))
                    fr = A.astype(np.float32) * (1 - 0.35 * e)
                    if off < W:
                        fr[:, off:] = B[:, :W - off]
                        sw = min(60, off)
                        if sw > 0:
                            fr[:, off - sw:off] *= np.linspace(1.0, 0.45, sw, dtype=np.float32)[None, :, None]
                    fr = np.clip(fr, 0, 255).astype(np.uint8)
                elif kind == "heat":
                    # heat haze: the frame shimmers and bends upward through a rising ember glow; cut hidden at the peak
                    w = math.sin(math.pi * p)
                    base_fr = A if p < 0.5 else B
                    ys = np.arange(H, dtype=np.float32)[:, None]
                    xs = np.arange(W, dtype=np.float32)[None, :]
                    amp = 26 * w
                    mx = (xs + amp * np.sin(ys / 23.0 + p * 40)).astype(np.float32)
                    my = (ys + amp * 0.6 * np.sin(xs / 31.0 + p * 30) - 90 * w).astype(np.float32)
                    fr = cv2.remap(base_fr, np.broadcast_to(mx, (H, W)).copy(), np.broadcast_to(my, (H, W)).copy(), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
                    glow = np.clip((ys / H - (1.0 - 1.4 * p)) * 2.2, 0, 1) * w
                    fr = np.clip(fr.astype(np.float32) + glow[..., None] * np.array([255, 90, 30], np.float32) * 0.9, 0, 255).astype(np.uint8)
                elif kind == "flare":
                    # a warm anamorphic lens flare sweeps across; the shots cross-fade under its brightest moment
                    w = math.sin(math.pi * p)
                    q = min(1.0, max(0.0, (p - 0.35) / 0.3))
                    mix = A.astype(np.float32) * (1 - q) + B.astype(np.float32) * q
                    xs = np.linspace(0, 1, W, dtype=np.float32)[None, :]
                    ys = np.linspace(0, 1, H, dtype=np.float32)[:, None]
                    cx, cy = -0.1 + 1.2 * ease_io(p), 0.42
                    core = np.exp(-(((xs - cx) * 3.0) ** 2 + ((ys - cy) * 5.3) ** 2) / 0.02)
                    streak = np.exp(-((ys - cy) * 60) ** 2) * np.exp(-((xs - cx) * 1.1) ** 2)
                    ghost = np.exp(-(((xs - (1 - cx)) * 7) ** 2 + ((ys - (1 - cy * 0.8)) * 12) ** 2) / 0.05)
                    glow = (core[..., None] * np.array([255, 205, 140], np.float32) * 1.6 +
                            streak[..., None] * np.array([255, 170, 90], np.float32) * 1.2 +
                            ghost[..., None] * np.array([255, 140, 60], np.float32) * 0.35)
                    fr = np.clip(mix + glow * w + 40 * w * w, 0, 255).astype(np.uint8)
                elif kind == "strike":
                    # a jagged lightning bolt cracks across the frame; a white flash hides the cut at its peak
                    fr = (A if p < 0.5 else B).copy()
                    w = math.sin(math.pi * p)
                    rng = np.random.default_rng(cut * 104729)
                    x = rng.uniform(W * 0.25, W * 0.75)
                    pts, y = [], -20.0
                    while y < H + 20:
                        pts.append((x, y))
                        y += rng.uniform(40, 110)
                        x += rng.uniform(-90, 90)
                    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
                    dd = ImageDraw.Draw(ov)
                    dd.line(pts, fill=(190, 150, 255, int(255 * w)), width=26)
                    for k_ in range(2):                             # two side branches
                        j = int(rng.integers(1, max(2, len(pts) - 2)))
                        bx, by = pts[j]
                        br = [(bx, by)]
                        for _ in range(3):
                            bx += rng.uniform(-120, 120); by += rng.uniform(40, 90); br.append((bx, by))
                        dd.line(br, fill=(190, 150, 255, int(200 * w)), width=14)
                    glow = ov.filter(ImageFilter.GaussianBlur(18))
                    core = Image.new("RGBA", (W, H), (0, 0, 0, 0))
                    ImageDraw.Draw(core).line(pts, fill=(255, 255, 255, int(255 * w)), width=6)
                    img = Image.alpha_composite(Image.alpha_composite(Image.fromarray(fr).convert("RGBA"), glow), core)
                    fr = np.asarray(img.convert("RGB")).astype(np.float32)
                    flash = max(0.0, 1 - abs(p - 0.5) / 0.18) * 0.75
                    fr = np.clip(fr * (1 - flash) + np.array([235, 228, 255], np.float32) * flash, 0, 255).astype(np.uint8)
                elif kind == "sink":
                    # descent: A drifts up and away, B rises from below through a burst of rising bubbles
                    e_ = ease_io(p)
                    off = int(H * e_)
                    fr = np.vstack([A[off:], B[:off]]) if 0 < off < H else (A if off <= 0 else B)
                    w = math.sin(math.pi * p)
                    if w > 0.02:
                        img = Image.fromarray(fr).convert("RGBA")
                        ov = Image.new("RGBA", img.size, (0, 0, 0, 0))
                        dd = ImageDraw.Draw(ov)
                        rng = np.random.default_rng(cut * 7919)
                        for bx, by0, br, sp_ in zip(rng.uniform(0, W, 70), rng.uniform(0, 1, 70), rng.uniform(4, 26, 70), rng.uniform(0.6, 1.4, 70)):
                            by = H * (1.1 - ((by0 + p * sp_ * 1.6) % 1.3))
                            bx2 = bx + 14 * math.sin(by / 60 + bx)
                            dd.ellipse([bx2 - br, by - br, bx2 + br, by + br], outline=(220, 245, 255, int(170 * w)), width=2)
                            dd.ellipse([bx2 - br * 0.45, by - br * 0.6, bx2 - br * 0.1, by - br * 0.25], fill=(255, 255, 255, int(120 * w)))
                        fr = np.asarray(Image.alpha_composite(img, ov).convert("RGB"))
                elif kind == "ripple":
                    # water-drop impact: concentric ripples push out from the centre while B shows through the rings
                    w = math.sin(math.pi * p)
                    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
                    dx, dy = xx - W / 2, yy - H / 2
                    r = np.sqrt(dx * dx + dy * dy) + 1e-3
                    R = ease_io(p) * 1.25 * W * 0.6
                    amp = 26 * w * np.exp(-((r - R) / 140) ** 2)
                    off = amp * np.sin(r / 22 - 18 * p)
                    sx = np.clip(xx + dx / r * off, 0, W - 1).astype(np.int32)
                    sy = np.clip(yy + dy / r * off, 0, H - 1).astype(np.int32)
                    m = np.clip((R - r) / 90 + 0.5, 0, 1)[..., None]
                    src_a, src_b = A[sy, sx].astype(np.float32), B[sy, sx].astype(np.float32)
                    ring = np.exp(-((r - R) / 18) ** 2)[..., None] * w
                    fr = np.clip(src_a * (1 - m) + src_b * m + ring * np.array([230, 255, 200], np.float32) * 0.45,
                                 0, 255).astype(np.uint8)
                elif kind == "wave":
                    # the next shot rises from the bottom behind a wavy water line with a bright foam edge
                    e_ = ease_io(p)
                    xs = np.arange(W, dtype=np.float32)
                    edge_y = H * (1.08 - 1.16 * e_) + 28 * np.sin(xs / 95 + 9 * p) + 14 * np.sin(xs / 37 - 5 * p)
                    yy = np.arange(H, dtype=np.float32)[:, None]
                    m = np.clip((yy - edge_y[None, :]) / 6 + 0.5, 0, 1)[..., None]
                    foam = np.clip(1 - np.abs(yy - edge_y[None, :]) / 7, 0, 1)[..., None]
                    fr = A.astype(np.float32) * (1 - m) + B.astype(np.float32) * m
                    fr = np.clip(fr + foam * np.array([200, 235, 255], np.float32) * 0.8, 0, 255).astype(np.uint8)
                elif kind == "warp":
                    # hyperspace jump: A rushes forward with radial streaks and an RGB split, a violet-white flash,
                    # then B settles back from a zoom
                    w = math.sin(math.pi * p)
                    wsrc = zoom_blur(warp(A, .5, .5, 1 + 0.9 * p), 0.4 * w) if p < 0.5 else \
                        zoom_blur(warp(B, .5, .5, 1 + 0.9 * (1 - p)), 0.4 * w)
                    k = int(28 * w)
                    if k:
                        wsrc = wsrc.copy()
                        wsrc[..., 2] = np.roll(wsrc[..., 2], k, axis=1)
                        wsrc[..., 0] = np.roll(wsrc[..., 0], -k, axis=1)
                    fr = np.clip(wsrc.astype(np.float32) + np.array([255, 120, 200], np.float32) * (w ** 3) * 0.55, 0, 255).astype(np.uint8)
                elif kind == "iris":
                    m = iris_mask(p)
                    fr = (A.astype(np.float32) * (1 - m) + B.astype(np.float32) * m).astype(np.uint8)
                elif kind == "slide":
                    off = int(H * ease_io(p))
                    fr = np.vstack([A[off:], B[:off]]) if off > 0 else A
                    fr = motion_blur(fr, 90 * math.sin(math.pi * p), axis=0)
                elif kind == "leak":
                    w = math.sin(math.pi * p)
                    base_fr = (A if p < 0.5 else B).astype(np.float32)
                    leak = np.array([255, 150, 60], np.float32) * leak_ramp
                    fr = np.clip(base_fr * (1 - 0.35 * w) + leak * w, 0, 255).astype(np.uint8)
                elif kind == "blur":
                    w = math.sin(math.pi * p)
                    mix = A.astype(np.float32) * (1 - p) + B.astype(np.float32) * p
                    k = int(2 * round(18 * w) + 1)
                    fr = cv2.GaussianBlur(mix.astype(np.uint8), (k, k), 0) if k > 2 else mix.astype(np.uint8)
            if fr is None:
                fr = shot_frame(si, T)
            # look: vignette + grain (+ optional colour grade)
            f32 = fr.astype(np.float32) * vig + grain[n % 6]
            g = GRADES.get(grade_of[si] or "none", GRADES["none"])
            is_mg = "mg" in shots[si]["v"] or str(shots[si]["v"].get("video", "")).startswith("motion/")
            if g != GRADES["none"] and not is_mg:   # grade footage only, never cards / text
                if len(g) > 4:                        # optional saturation (5th value)
                    lum = f32 @ np.array([0.299, 0.587, 0.114], np.float32)
                    f32 = lum[..., None] + (f32 - lum[..., None]) * g[4]
                f32 = f32 * np.array(g[:3], np.float32) + g[3]
            # fade out
            if spec.get("fade_out") and T > total - spec["fade_out"]:
                f32 *= max(0, (total - T) / spec["fade_out"])
            fr = np.clip(f32, 0, 255).astype(np.uint8)
            # captions
            for k, (s, e) in enumerate(phr_span):
                if s - 0.05 <= T < e:
                    ph = phr[k]
                    act = max([j for j, wi in enumerate(ph) if words_abs[wi][1] <= T + 0.03] or [0])
                    wds = tuple(re.sub(r"[{}]", "", words_abs[wi][0]) for wi in ph)
                    if look.get("captions") == "mono":
                        k_in = ease_out((T - s) / 0.10)
                        lay = caption_mono_layer(wds, act, tuple(look.get("accent", (46, 196, 182))))
                        blit(fr, lay, 70 - 30 * (1 - k_in), H * 0.86 - bar_h * 0.3, anchor="l", alpha=k_in)
                    elif look.get("captions") == "ticker":
                        k_in = ease_out((T - s) / 0.10)
                        blit(fr, caption_ticker_layer(wds, act, tuple(look.get("accent", (80, 255, 140)))), W / 2 - 60 * (1 - k_in),
                             H * 0.86 - bar_h * 0.3, alpha=k_in)
                    elif look.get("captions") == "marker":
                        k_in = ease_out((T - s) / 0.10)
                        blit(fr, caption_marker_layer(wds, act, tuple(look.get("accent", (255, 226, 90)))), W / 2,
                             H * 0.86 - bar_h * 0.3 + 6 * (1 - k_in), alpha=k_in)
                    elif look.get("captions") == "slab":
                        k_in = ease_out((T - s) / 0.12)
                        blit(fr, caption_slab_layer(wds, act, tuple(look.get("accent", (255, 90, 42)))), W / 2,
                             H * 0.86 - bar_h * 0.3 + 30 * (1 - k_in), alpha=k_in)
                    elif look.get("captions") == "hud":
                        k_in = ease_out((T - s) / 0.10)
                        blit(fr, caption_hud_layer(wds, act, tuple(look.get("accent", (255, 140, 40)))), W / 2,
                             H * 0.86 - bar_h * 0.3, alpha=k_in * (0.6 + 0.4 * min(1.0, (T - s) * 20)))
                    elif look.get("captions") == "volt":
                        k_in = ease_out((T - s) / 0.10)
                        fl = (1.0, 0.35, 1.0, 0.7)[min(3, int((T - s) * FPS))] if T - s < 4 / FPS else 1.0   # electric flicker-in
                        blit(fr, caption_volt_layer(wds, act, tuple(look.get("accent", (178, 132, 255)))), W / 2,
                             H * 0.855 - bar_h * 0.3 + 8 * (1 - k_in), alpha=k_in * fl)
                    elif look.get("captions") == "sonar":
                        k_in = ease_out((T - s) / 0.14)
                        ping = int(min(9, (T - s) / 0.08))
                        blit(fr, caption_sonar_layer(wds, act, ping, tuple(look.get("accent", (60, 240, 200)))), W / 2,
                             H * 0.86 - bar_h * 0.3 + 10 * (1 - k_in), alpha=k_in)
                    elif look.get("captions") == "tape":
                        k_in = ease_out((T - s) / 0.12)
                        blit(fr, caption_tape_layer(wds, act, tuple(look.get("accent", (150, 220, 60)))), W / 2,
                             H * 0.855 - bar_h * 0.3 - 26 * (1 - k_in), scale=1 + 0.08 * (1 - k_in), alpha=k_in)
                    elif look.get("captions") == "serif":
                        k_in = ease_out((T - s) / 0.16)
                        blit(fr, caption_serif_layer(wds, act, tuple(look.get("accent", (235, 80, 95)))), W / 2,
                             H * 0.855 - bar_h * 0.3, alpha=k_in)
                    elif look.get("captions") == "line":
                        k_in = ease_out((T - s) / 0.12)
                        fq = int(round(20 * min(1.0, max(0.0, (T - s) / max(e - s, 0.05)))))
                        blit(fr, caption_line_layer(wds, act, fq, tuple(look.get("accent", (95, 200, 255)))), W / 2,
                             H * 0.86 - bar_h * 0.3 + 14 * (1 - k_in), alpha=k_in)
                    elif look.get("captions") == "chalk":
                        k_in = ease_out((T - s) / 0.14)
                        blit(fr, caption_chalk_layer(wds, act, tuple(look.get("accent", (255, 168, 200)))), W / 2,
                             H * 0.86 - bar_h * 0.3 + 6 * (1 - k_in), alpha=k_in)
                    elif look.get("captions") == "pill":
                        k_in = ease_out((T - s) / 0.12)
                        blit(fr, caption_pill_layer(wds, act, tuple(look.get("accent", (180, 108, 255)))), W / 2,
                             H * 0.855 - bar_h * 0.3 + 22 * (1 - k_in), alpha=k_in)
                    elif look.get("captions") == "box":
                        k_in = ease_out((T - s) / 0.14)
                        blit(fr, caption_box_layer(wds, act), W / 2, H * 0.80 - bar_h * 0.3 + 18 * (1 - k_in), alpha=k_in)
                    else:
                        lay = caption_layer(wds, act)
                        pop = 1 + 0.12 * (1 - ease_out((T - s) / 0.12))
                        blit(fr, lay, W / 2, H * 0.86, scale=pop)
                    break
            if bar_h:
                fr[:bar_h] = 0
                fr[H - bar_h:] = 0
            if hud_of[si]:
                lay = hud_layer(hud_of[si])
                hx = W - 48 - lay.shape[1] if look.get("hud_pos") == "right" else 48
                blit(fr, lay, hx, bar_h + 26 + lay.shape[0] / 2, anchor="l", alpha=0.95)
                if int(T * 2) % 2 == 0:
                    cv2.circle(fr, (hx + 31, bar_h + 26 + 29), 9, tuple(look.get("hud_dot", (235, 50, 50))), -1, cv2.LINE_AA)
            if spec.get("progress"):
                y1 = H - bar_h if bar_h else H
                rect(fr, 0, y1 - (4 if bar_h else 7), W * T / total, y1, look.get("accent", YELLOW), 0.9)
            if args.stills:
                tile = cv2.resize(fr, (384, 216), interpolation=cv2.INTER_AREA)
                cv2.putText(tile, str(len(tiles) + 1), (6, 30), cv2.FONT_HERSHEY_SIMPLEX, 1.0, (255, 40, 40), 2)
                tiles.append(tile)
                for k in list(sources):
                    if hasattr(sources[k], "close"):
                        sources[k].close()
                    del sources[k]
                continue
            enc.stdin.write(fr.tobytes())
            for k in [k for k in sources if ends[k] < T - 1.0]:   # free finished sources
                if hasattr(sources[k], "close"):
                    sources[k].close()
                del sources[k]
            if n % 300 == 0 and not args.part or args.part and (n - n0) % 600 == 0:
                print(f"  frame {n}/{n1}  ({T:.1f}s)", flush=True)
    finally:
        if enc:
            enc.stdin.close()
            enc.wait()
        for s in sources.values():
            if hasattr(s, "close"):
                s.close()
    if args.part:
        return
    if args.stills:
        for k in range(0, len(tiles), 30):
            grp = tiles[k:k + 30] + [np.zeros_like(tiles[0])] * (30 - len(tiles[k:k + 30]))
            sheet = np.vstack([np.hstack(grp[r * 5:(r + 1) * 5]) for r in range(6)])
            path = work / f"stills_{k // 30:02d}.jpg"
            cv2.imwrite(str(path), cv2.cvtColor(sheet, cv2.COLOR_RGB2BGR), [cv2.IMWRITE_JPEG_QUALITY, 80])
            print(path)
    for i, (s, e) in enumerate(zip(starts, ends)):
        print(f"  shot {i + 1:2d}  {s:6.2f}s  +{e - s:4.2f}s  {shots[i]['text'][:50]}")
    (work / "timeline.json").write_text(json.dumps([{"start": round(s, 3), "dur": round(e - s, 3), "text": sh["text"]}
                                                    for s, e, sh in zip(starts, ends, shots)], indent=1))
    if not args.stills:
        print(f"{out}  ({total:.1f}s, {out.stat().st_size / 1e6:.1f} MB)")


if __name__ == "__main__":
    main()
