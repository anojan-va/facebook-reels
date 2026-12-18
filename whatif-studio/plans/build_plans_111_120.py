#!/usr/bin/env python3
"""Writes story/plan.json for Reels 111-120 (science explainers, What-If 3D Studio, plan-driven shots)."""
import json, os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_plans import kin, S, P, crowd, ROOT
from build_plans_106_110 import FACE, LANDSNOW, BOX, MUSIC, EARTH

PLANS = {}
G = lambda color, size, opacity=0.9, **k: P("glow", o={"color": color, "size": size, "opacity": opacity}, **k)
MOONP = lambda pos, r, color="#ffffff", em="#d8d8d8", ei=1.0, **k: P("moon", pos=list(pos), o={"r": r, "color": color, "emissive": em, "ei": ei}, **k)
BLUESKY = {"skyCols": ["#0a3a9a", "#2a6ae0", "#8ab8f0"], "fogColor": "#8ab8f0"}
NIGHT = lambda extra=(), **k: {"time": "night", "hills": 16, "props": [P("pine", rep={"n": 16, "area": [50, 12]}, at=[0, -30], seed=4, s=1.6)] + list(extra), "focus": [0, 4, -20], "dist": 20, "height": -1, **k}
RAINBOW = ["#ff3b3b", "#ff8a1a", "#ffd23f", "#3fe07a", "#3f8aff", "#8a4aff"]
def ARC(c, R, full=False, n=50, size=3.6, band=None, show=None):
    band = band or R * 0.05; out = []
    for j, col in enumerate(RAINBOW):
        r = R - j * band
        for i in range(n * (2 if full else 1)):
            a = math.pi * i / (n - 1) if not full else 2 * math.pi * i / (2 * n)
            out.append(G(col, size, 0.55, pos=[round(c[0] + r * math.cos(a), 2), round(c[1] + r * math.sin(a), 2), c[2]], **({"show": show, "rnd": True} if show else {})))
    return out
def CLOUD(x, y, z, s=1.0, seed=1, color="#ffffff", op=0.6, **k):
    return P("glow", rep={"n": 10, "area": [7 * s, 2.5 * s]}, at=[x, z], y=y, o={"color": color, "size": 5 * s, "opacity": op}, seed=seed, **k)

# ---------------------------------------------------------------- 111 HICCUPS
DIAPH = lambda extra=(), ev=None: {"kind": "dark", "props": [P("hemi", at=[0, 0], o={"r": 1.7}, name="diaph", **({"bob": 0.08} if not ev else {})), G("#ff9ab0", 2.6, 0.55, pos=[-1.0, 2.4, 0], name="lungL"), G("#ff9ab0", 2.6, 0.55, pos=[1.0, 2.4, 0])] + list(extra), "focus": [0, 1.4, 0], "dist": 7, "height": 1.2}
TABLEFOOD = lambda: [P("table", at=[0, 0.9], o={"r": 1.3, "color": "#8a6a4a"}), P("burger", pos=[-0.35, 1.06, 0.9], s=0.9), P("cup", pos=[0.45, 1.06, 0.9], s=0.9, o={"color": "#d62828"}), P("fries", pos=[0.05, 1.06, 1.3], s=0.8)]
PLANS["sci-hiccups"] = {"hook": {"top": "WHY DO", "line": "WE GET", "hi": "HICCUPS?"}, "style": "cosmic",
 "highlight": ["diaphragm", "dome", "smoothly", "fast", "fizzy", "excitement", "spasms", "gulp", "snap", "hic", "babies", "sixty", "years", "minutes"],
 "music": MUSIC("playful", "mystery", "playful", "hopeful"),
 "shots": [
  {"line": 0, "scene": "Someone at the table jolts with a hiccup", "world": "room", "w": {"kind": "kitchen", "props": TABLEFOOD() + [P("person", at=[0, 0], ry=0, jumpEv="hic", jumpH=0.25, seed=5)], "focus": [0, 1.5, 0], "dist": 5, "height": 0.6},
   "cam": {"type": "push", "from": 1.1, "to": 0.9, "shake": [{"at": "hiccups", "amp": 0.3, "dur": 0.4}]}, "events": [{"e": "hic", "at": "hiccups", "dur": 0.4}],
   "gfx": [{"t": "stamp", "text": "HIC!", "at": "hiccups", "y": 0.2, "size": 120, "color": "#ff3b3b"}], "sfx": [S(0, "riser", -12, 1.0), S("hiccups", "boing", -6)], "amb": {"name": "roomtone", "gain": -24}},
  {"line": 1, "scene": "Inside the chest: a red dome-shaped muscle beneath pink lungs", "world": "room", "w": DIAPH(),
   "cam": {"type": "orbit", "d": 7, "from": -0.4, "to": 0.3}, "in": {"type": "zoom"},
   "gfx": [{"t": "call", "anchor": "diaph", "text": "DIAPHRAGM", "at": "diaphragm", "dx": 130, "dy": -280}, kin("DOME-SHAPED MUSCLE", ["MUSCLE"], at="dome", color="#ff5a5a")], "sfx": [S("diaphragm", "whoosh", -8), S("dome", "pop", -8)]},
  {"line": 2, "scene": "The diaphragm rises and falls gently with each breath", "world": "room", "w": DIAPH(),
   "cam": {"type": "push", "from": 1.0, "to": 0.9}, "in": {"type": "fade", "dur": 0.3},
   "gfx": [kin("SMOOTH BREATHS", ["SMOOTH"], at="smoothly", color="#3fe0ff")], "sfx": [S("smoothly", "swish", -10), S("breathe", "slide_up", -12)]},
  {"line": 3, "scene": "Burger, fries and a fizzy drink on the table", "world": "room", "w": {"kind": "kitchen", "props": TABLEFOOD(), "focus": [0, 1.3, 0.9], "dist": 3.6, "height": 1.2},
   "cam": {"type": "orbit", "d": 3.6, "from": -0.4, "to": 0.4}, "in": {"type": "whip", "dir": 1},
   "gfx": [{"t": "steps", "items": [{"label": "1", "text": "EATING TOO FAST"}, {"label": "2", "text": "FIZZY DRINKS"}, {"label": "3", "text": "EXCITEMENT"}], "at": "eating", "every": 0.8, "y": 0.14}], "sfx": [S("eating", "blip", -8), S("fizzy", "blip", -8), S("excitement", "blip", -8)]},
  {"line": 4, "scene": "The diaphragm suddenly spasms; air rushes into the lungs", "world": "room", "w": DIAPH([G("#bfe8ff", 0.4, 0.95, rep={"n": 20, "area": [1.4, 0.6]}, at=[0, 1], y=4.4, move=["gulp", [0, -2.0, -1]], show="gulp", seed=3)], ev=True),
   "cam": {"type": "push", "from": 1.05, "to": 0.85, "shake": [{"at": "spasms", "amp": 0.6, "dur": 0.6}]}, "in": {"type": "cut"}, "events": [{"e": "gulp", "at": "gulp", "dur": 0.8}],
   "gfx": [{"t": "flash", "at": "spasms", "dur": 0.2, "color": "#ff5a5a"}, {"t": "stamp", "text": "SPASM!", "at": "spasms", "y": 0.2, "size": 110, "color": "#ff3b3b"}, kin("GULP!", ["GULP!"], at="gulp", color="#3fe0ff", y=0.3)], "sfx": [S("spasms", "punch", -6), S("gulp", "gulp", -6)]},
  {"line": 5, "scene": "Close on the face: the vocal cords snap shut, HIC", "world": "room", "w": FACE(kind="kitchen", seed=5),
   "cam": {"type": "push", "from": 1.0, "to": 0.88, "shake": [{"at": "hic", "amp": 0.4, "dur": 0.4}]}, "in": {"type": "whip", "dir": -1},
   "gfx": [kin("VOCAL CORDS SNAP SHUT", ["SNAP"], at="vocal", color="#ffd23f"), {"t": "stamp", "text": "HIC!", "at": "hic", "y": 0.74, "size": 130, "color": "#ff3b3b"}], "sfx": [S("snap", "swish", -8), S("hic", "boing", -4)]},
  {"line": 6, "scene": "A baby's bedroom: a leftover reflex from feeding time", "world": "room", "w": {"kind": "bedroom", "props": [P("bed", at=[1.8, -1.5], ry=-0.3), P("person", at=[0, 0], ry=0.2, kid=True, anim={"blink": 0.4}, seed=8), P("cup", pos=[0.55, 0, 0.3], s=0.6, o={"color": "#ffffff"})], "focus": [0, 1.0, 0], "dist": 4.2, "height": 0.4},
   "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "fade", "dur": 0.3},
   "gfx": [{"t": "chip", "text": "LEFTOVER REFLEX", "at": "leftover", "align": "center", "y": 0.16, "bg": "#7a4aff"}, kin("CLEARING AIR FROM BABIES' TUMMIES", ["AIR"], at="babies", color="#3fe0ff", y=0.26)], "sfx": [S("leftover", "thinking", -12), S("babies", "pop", -8)]},
  {"line": 7, "scene": "One man hiccupping through the decades", "world": "room", "w": {"kind": "home", "props": [P("person", at=[0, 0], ry=0.2, jumpEv="h2", jumpH=0.2, seed=11), P("calendar", at=[0, -2.5], s=0.45, y=1.2)], "focus": [0, 1.5, 0], "dist": 5.5, "height": 0.6},
   "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "flash", "dur": 0.3}, "events": [{"e": "h2", "at": "hiccupped", "dur": 0.4}],
   "gfx": [{"t": "chip", "text": "CHARLES OSBORNE", "at": "charles", "align": "center", "y": 0.16, "bg": "#e0602a"}, {"t": "ct", "from": 0, "to": 68, "suffix": " YEARS", "label": "OF NONSTOP HICCUPS", "at": "sixty", "dur": 1.2, "y": 0.26}], "sfx": [S("charles", "pop", -8), S("hiccupped", "boing", -8), S("years", "stinger", -6)]},
  {"line": 8, "scene": "Relief: the hiccups stop and the person relaxes", "world": "room", "w": {"kind": "kitchen", "props": TABLEFOOD() + [P("person", at=[0, 0], ry=0, anim={"cheer": 0.3}, seed=5)], "focus": [0, 1.5, 0], "dist": 5, "height": 0.6},
   "cam": {"type": "pull", "from": 0.9, "to": 1.1}, "in": {"type": "fade", "dur": 0.3},
   "gfx": [{"t": "check", "at": "stop", "y": 0.3, "r": 60}, kin("GONE IN MINUTES", ["MINUTES"], at="few", color="#3fe07a", y=0.72)], "sfx": [S("stop", "ding", -8), S("minutes", "pop", -8)]},
 ]}

# ---------------------------------------------------------------- 112 BLOOD MOON
ALIGN = lambda moon_col="#ffffff", em="#6a6a6a", extra=(), **k: {"earth": False, "sun": True, "sunR": 2.6, "sunAt": [0, 17, -4], "props": [P("earth", pos=[0, 2, 0], o={"r": 2.4, "sunDir": [0, 1, 0.25]}, name="earth"), MOONP([0, -9, 0], 0.9, moon_col, em, name="moon")] + list(extra), "focus": [0, 3, 0], "dist": 36, "height": 0, **k}
REDMOON = dict(color="#ff6a4a", em="#8a1a08", ei=1.2)
PLANS["sci-blood-moon"] = {"hook": {"top": "WHY DOES THE", "line": "MOON TURN", "hi": "RED?"}, "style": "cosmic",
 "highlight": ["total", "eclipse", "directly", "blocks", "shadow", "dark", "bends", "atmosphere", "blue", "red", "sunrise", "sunset", "blood"],
 "music": MUSIC("mystery", "wonder", "tension", "wonder"),
 "shots": [
  {"line": 0, "scene": "A huge red moon hangs over a dark forest", "world": "land", "w": NIGHT([MOONP([0, 16, -90], 7, **REDMOON)]),
   "cam": {"type": "crane", "from": 0.5, "to": 3}, "gfx": [{"t": "tint", "color": "#ff3010", "at": "red", "a": 0.15}], "sfx": [S(0, "riser", -12, 1.4), S("red", "dun_dun", -6)], "amb": {"name": "crickets", "gain": -22}},
  {"line": 1, "scene": "Sun, Earth and Moon in space", "world": "space", "w": ALIGN(),
   "cam": {"type": "push", "from": 1.1, "to": 0.95}, "in": {"type": "whip", "dir": 1},
   "gfx": [{"t": "stamp", "text": "TOTAL LUNAR ECLIPSE", "at": "total", "y": 0.12, "size": 64, "color": "#ff6a3a"}], "sfx": [S("total", "whoosh", -8), S("eclipse", "stinger", -8)]},
  {"line": 2, "scene": "Sun, Earth and Moon line up perfectly", "world": "space", "w": ALIGN(extra=[BOX([0.06, 26, 0.06], "#ffd23f", "#ffd23f", 1.0, pos=[0, 4, 0], show="line")]),
   "cam": {"type": "orbit", "d": 36, "from": -0.3, "to": 0.3}, "in": {"type": "cut"}, "events": [{"e": "line", "at": "directly", "dur": 0.4}],
   "gfx": [{"t": "call", "anchor": "earth", "text": "EARTH", "at": "earth", "dx": 150, "dy": -60}, kin("PERFECTLY LINED UP", ["LINED"], at="directly", color="#ffd23f", y=0.86)], "sfx": [S("passes", "whoosh", -8), S("directly", "ding", -8)]},
  {"line": 3, "scene": "Earth's shadow sweeps across the Moon", "world": "space", "w": {"earth": False, "sunDir": [0, 0, 1], "props": [MOONP([0, 0, 0], 2.2, name="moon", hide="shadow"), MOONP([0, 0, 0], 2.2, "#4a3a3a", "#000000", 0, show="shadow")], "focus": [0, 0, 0], "dist": 9, "height": 0},
   "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "zoom"}, "events": [{"e": "shadow", "at": "shadow", "dur": 0.6}],
   "gfx": [kin("EARTH BLOCKS THE SUNLIGHT", ["BLOCKS"], at="blocks", color="#ff8a1a"), {"t": "tint", "color": "#000000", "at": "shadow", "a": 0.3}], "sfx": [S("blocks", "slide_down", -8), S("shadow", "dun_dun", -8)]},
  {"line": 4, "scene": "The darkened Moon still faintly glows", "world": "space", "w": {"earth": False, "sunDir": [0, 0, 1], "props": [MOONP([0, 0, 0], 2.2, "#6a3a30", "#3a0a04", 0.8, name="moon")], "focus": [0, 0, 0], "dist": 8.5, "height": 0},
   "cam": {"type": "orbit", "d": 8.5, "from": -0.2, "to": 0.2}, "in": {"type": "fade", "dur": 0.3},
   "gfx": [{"t": "stamp", "text": "NOT COMPLETELY DARK", "at": "completely", "y": 0.18, "size": 64, "color": "#ffd23f"}], "sfx": [S("doesn't", "record_scratch", -10), S("dark", "pop", -8)]},
  {"line": 5, "scene": "Backlit Earth with a glowing ring of atmosphere bending sunlight", "world": "space", "w": {"earth": False, "props": [P("earth", pos=[0, 0, 0], o={"r": 2.2, "sunDir": [0, 0.1, -1], "atmoStrength": 3.2}), G("#ff8a3a", 0.6, 0.95, rep={"n": 16, "area": [0.4, 4.4]}, at=[-8, 0], y=0, move=["bend", [14, 0, 0]], seed=3)], "focus": [0, 0, 0], "dist": 8, "height": 0},
   "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "whip", "dir": -1}, "events": [{"e": "bend", "at": "bends", "dur": 2.0}],
   "gfx": [kin("LIGHT BENDS THROUGH OUR AIR", ["BENDS"], at="bends", color="#ff8a1a")], "sfx": [S("bends", "whoosh", -8), S("atmosphere", "shimmer", -6)]},
  {"line": 6, "scene": "Blue light scatters away; red light passes through", "world": "space", "w": {"earth": False, "props": [P("earth", pos=[0, 0, 0], o={"r": 2.2, "sunDir": [0, 0.1, -1], "atmoStrength": 3.2}), G("#3f8aff", 0.5, 0.95, rep={"n": 30, "area": [7, 7]}, at=[0, 0], y=0, show="blue", rnd=True, seed=5), G("#ff3b3b", 0.6, 0.95, rep={"n": 12, "area": [0.4, 3]}, at=[-7, 0], y=1.5, move=["red", [14, 0, 0]], seed=6)], "focus": [0, 0, 0], "dist": 9, "height": 0},
   "cam": {"type": "slide"}, "in": {"type": "cut"}, "events": [{"e": "blue", "at": "scatters", "dur": 1.2}, {"e": "red", "at": "red", "dur": 1.6}],
   "gfx": [{"t": "chip", "text": "BLUE: SCATTERED", "at": "blue", "align": "center", "y": 0.16, "bg": "#2a6aff"}, {"t": "chip", "text": "RED: PASSES THROUGH", "at": "red", "align": "center", "y": 0.22, "bg": "#d0302a"}], "sfx": [S("scatters", "swish", -8), S("red", "whoosh", -8)]},
  {"line": 7, "scene": "Close on the glowing red Moon", "world": "space", "w": {"earth": False, "sunDir": [0, 0, 1], "props": [MOONP([0, 0, 0], 2.2, name="moon", **REDMOON), G("#ff5a2a", 7, 0.25, pos=[0, 0, -1])], "focus": [0, 0, 0], "dist": 8, "height": 0},
   "cam": {"type": "orbit", "d": 8, "from": 0.3, "to": -0.3}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [kin("EVERY SUNRISE AND SUNSET", ["SUNRISE", "SUNSET"], at="every", color="#ff8a1a")], "sfx": [S("glows", "shimmer", -6), S("once", "angelic", -10)]},
  {"line": 8, "scene": "A person watches the blood moon above the hills", "world": "land", "w": NIGHT([MOONP([4, 14, -90], 6, **REDMOON), P("person", at=[0, -14], ry=3.14, anim={"look": 0.4})], focus=[0, 6, -26], dist=20),
   "cam": {"type": "pull", "from": 0.9, "to": 1.1}, "in": {"type": "fade", "dur": 0.3},
   "gfx": [{"t": "stamp", "text": "BLOOD MOON", "at": "blood", "y": 0.2, "size": 110, "color": "#ff3b3b"}], "sfx": [S("blood", "stinger", -6)], "amb": {"name": "crickets", "gain": -22}},
 ]}

# ---------------------------------------------------------------- 113 CLOUDS
SKYLAND = lambda extra=(), **k: {"time": "day", **BLUESKY, "hills": 14, "props": [P("tree", rep={"n": 10, "area": [50, 10]}, at=[0, -26], seed=2, s=1.5)] + list(extra), "focus": [0, 10, -30], "dist": 30, "height": -4, **k}
CLOUDS = lambda **k: [CLOUD(-10, 18, -60, 1.6, 1, drive=[0.6, 0], wrap=90, **k), CLOUD(14, 24, -80, 2.0, 2, drive=[0.6, 0], wrap=90, **k), CLOUD(0, 14, -45, 1.2, 3, drive=[0.6, 0], wrap=90, **k)]
PLANS["sci-clouds"] = {"hook": {"top": "HOW DO", "line": "CLOUDS", "hi": "FLOAT?"}, "style": "cosmic",
 "highlight": ["billions", "droplets", "warms", "vapour", "colder", "condenses", "dust", "tiny", "five", "tonnes", "spread", "lighter", "heavy", "rain", "floating"],
 "music": MUSIC("calm", "wonder", "playful", "hopeful"),
 "shots": [
  {"line": 0, "scene": "Fluffy white clouds drift across a blue sky", "world": "land", "w": SKYLAND(CLOUDS()),
   "cam": {"type": "crane", "from": 0, "to": 3}, "sfx": [S(0, "riser", -12, 1.4), S("float", "shimmer", -6)], "amb": {"name": "wind", "gain": -24}},
  {"line": 1, "scene": "Inside a cloud: countless tiny droplets", "world": "land", "w": SKYLAND([G("#ffffff", 0.25, 0.9, rep={"n": 160, "area": [8, 8]}, at=[0, -2], y=0, twinkle=1, seed=s) for s in (1,)] + [G("#cfe6ff", 0.25, 0.9, rep={"n": 120, "area": [8, 8]}, at=[0, -2], y=3, twinkle=1, seed=9)], focus=[0, 1.5, -2], dist=6, height=0.3),
   "cam": {"type": "push", "from": 1.1, "to": 0.85}, "in": {"type": "zoom"},
   "gfx": [{"t": "ct", "from": 0, "to": 1000000000, "suffix": "+", "label": "TINY WATER DROPLETS", "at": "billions", "dur": 1.2, "y": 0.18}], "sfx": [S("billions", "counter", -10), S("droplets", "pop", -8)]},
  {"line": 2, "scene": "The Sun warms a lake; vapour rises off the water", "world": "land", "w": {"time": "day", **BLUESKY, "hills": 12, "water": True, "waterY": 0.1, "props": [P("sun", pos=[10, 26, -80], o={"r": 6}), G("#ffffff", 0.8, 0.45, rep={"n": 40, "area": [16, 8]}, at=[0, -8], y=0.4, move=["rise", [0, 10, 0]], seed=4, twinkle=1)], "focus": [0, 4, -10], "dist": 14, "height": 1},
   "cam": {"type": "crane", "from": 0, "to": 4}, "in": {"type": "whip", "dir": 1}, "events": [{"e": "rise", "at": "rises", "dur": 3.0}],
   "gfx": [{"t": "chip", "text": "SUN WARMS WATER", "at": "warms", "align": "center", "y": 0.16, "bg": "#e0a02a"}, kin("INVISIBLE VAPOUR", ["VAPOUR"], at="invisible", color="#3fe0ff", y=0.26)], "sfx": [S("warms", "shimmer", -8), S("rises", "slide_up", -8)], "amb": {"name": "wind", "gain": -26}},
  {"line": 3, "scene": "High and cold: droplets form around dust specks", "world": "land", "w": SKYLAND([G("#bfe0ff", 0.5, 0.95, rep={"n": 70, "area": [20, 10]}, at=[0, -30], y=12, show="cond", rnd=True, seed=7), G("#a08060", 0.18, 0.9, rep={"n": 70, "area": [20, 10]}, at=[0, -30], y=12, seed=7)], focus=[0, 12, -30], dist=16, height=0),
   "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "cut"}, "events": [{"e": "cond", "at": "condenses", "dur": 1.6}],
   "gfx": [{"t": "tint", "color": "#3a7aff", "at": "colder", "a": 0.18}, {"t": "chip", "text": "COLDER UP HIGH", "at": "colder", "align": "center", "y": 0.16, "bg": "#2a6aff"}, kin("CONDENSES ON DUST", ["DUST"], at="condenses", color="#ffd23f", y=0.26)], "sfx": [S("colder", "freeze", -8), S("condenses", "shimmer", -6)]},
  {"line": 4, "scene": "Rising air holds the little droplets aloft", "world": "land", "w": SKYLAND([CLOUD(0, 14, -40, 1.4, 4), G("#ffffff", 0.35, 0.7, rep={"n": 40, "area": [14, 6]}, at=[0, -40], y=4, move=["up", [0, 8, 0]], seed=5)], focus=[0, 11, -40], dist=24, height=-1),
   "cam": {"type": "crane", "from": -1, "to": 2}, "in": {"type": "fade", "dur": 0.3}, "events": [{"e": "up", "at": "rising", "dur": 2.4}],
   "gfx": [kin("RISING AIR HOLDS THEM UP", ["RISING"], at="rising", color="#3fe0ff")], "sfx": [S("rising", "slide_up", -8), S("holds", "pop", -8)], "amb": {"name": "wind", "gain": -24}},
  {"line": 5, "scene": "A giant cloud looms; its weight counts up", "world": "land", "w": SKYLAND([CLOUD(0, 16, -40, 2.4, 6, op=0.7)], focus=[0, 13, -40], dist=26, height=-3),
   "cam": {"type": "low", "h": 1, "up": 12, "shake": [{"at": "tonnes", "amp": 0.6, "dur": 0.8}]}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "ct", "from": 0, "to": 500, "suffix": " TONNES", "label": "ONE FLUFFY CLOUD", "at": "weigh", "dur": 1.2, "y": 0.2}], "sfx": [S("weigh", "counter", -10), S("tonnes", "impact", -6)]},
  {"line": 6, "scene": "A wide sky of spread-out clouds", "world": "land", "w": SKYLAND(CLOUDS() + [CLOUD(-20, 20, -100, 2.4, 7, drive=[0.6, 0], wrap=90), CLOUD(22, 16, -70, 1.6, 8, drive=[0.6, 0], wrap=90)], focus=[0, 12, -40], dist=34, height=-4),
   "cam": {"type": "slide"}, "in": {"type": "whip", "dir": -1},
   "gfx": [{"t": "chip", "text": "SPREAD ACROSS A HUGE SPACE", "at": "spread", "align": "center", "y": 0.16, "bg": "#7a4aff"}, kin("LIGHTER THAN THE AIR AROUND IT", ["LIGHTER"], at="lighter", color="#ffd23f", y=0.26)], "sfx": [S("spread", "whoosh", -8), S("lighter", "ding", -8)]},
  {"line": 7, "scene": "Grey clouds gather and rain pours down", "world": "land", "w": {"time": "day", "skyCols": ["#3a4450", "#5a6470", "#8a949e"], "fogColor": "#7a848e", "hills": 14, "rain": True, "props": [CLOUD(0, 14, -30, 2.0, 2, color="#9aa4b0", op=0.7), CLOUD(-12, 16, -50, 2.0, 3, color="#9aa4b0", op=0.7), P("tree", rep={"n": 10, "area": [40, 10]}, at=[0, -22], seed=3, s=1.4)], "focus": [0, 8, -24], "dist": 22, "height": -1},
   "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "cut"},
   "gfx": [kin("TOO HEAVY TO FLOAT", ["HEAVY"], at="heavy", color="#3fe0ff"), {"t": "stamp", "text": "RAIN", "at": "rain", "y": 0.3, "size": 110, "color": "#3f8aff"}], "sfx": [S("bump", "pop", -8), S("rain", "thunder", -10)], "amb": {"name": "rain", "gain": -14}},
  {"line": 8, "scene": "A person looks up into the falling rain", "world": "land", "w": {"time": "day", "skyCols": ["#3a4450", "#5a6470", "#8a949e"], "fogColor": "#7a848e", "hills": 14, "rain": True, "props": [P("person", at=[0, 0], ry=0, anim={"look": 0.0}, seed=7), P("tree", rep={"n": 10, "area": [40, 10]}, at=[0, -20], seed=3, s=1.4)], "focus": [0, 1.6, 0], "dist": 6, "height": 0.4},
   "cam": {"type": "crane", "from": 0, "to": 2}, "in": {"type": "fade", "dur": 0.3},
   "gfx": [kin("IT WAS FLOATING ABOVE YOU", ["FLOATING"], at="water", color="#3fe0ff")], "sfx": [S("remember", "ding", -10), S("floating", "angelic", -10)], "amb": {"name": "rain", "gain": -14}},
 ]}

# ---------------------------------------------------------------- 114 DREAMS
BEDNIGHT = lambda extra=(), dist=5, **k: {"kind": "bedroom", "night": True, "props": [P("bed", at=[0, 0], ry=0), P("person", pos=[0, 0.55, 0.1], ry=0, anim={"sleep": 1}, seed=3)] + list(extra), "focus": [0, 0.8, 0], "dist": dist, "height": 2, **k}
DREAMGLOW = lambda n=18, show=None, **k: G("#b07aff", 0.5, 0.9, rep={"n": n, "area": [2.4, 1.6]}, at=[0, 0], y=2.4, twinkle=2, seed=4, **({"show": show, "rnd": True} if show else {}), **k)
PLANS["sci-dreams"] = {"hook": {"top": "WHY DO", "line": "WE", "hi": "DREAM?"}, "style": "cosmic",
 "highlight": ["rem", "rapid", "eye", "movement", "active", "awake", "paralysed", "memories", "emotions", "threats", "several", "forget"],
 "music": MUSIC("mystery", "calm", "tension", "calm"),
 "shots": [
  {"line": 0, "scene": "A sleeper in a moonlit bedroom, dream lights floating above", "world": "room", "w": BEDNIGHT([DREAMGLOW()]),
   "cam": {"type": "push", "from": 1.1, "to": 0.9}, "sfx": [S(0, "riser", -12, 1.4), S("dream", "shimmer", -6)], "amb": {"name": "snore", "gain": -22}},
  {"line": 1, "scene": "Close on the sleeper as REM sleep begins", "world": "room", "w": BEDNIGHT([DREAMGLOW(24)], dist=3.4),
   "cam": {"type": "orbit", "d": 3.4, "from": -0.3, "to": 0.3}, "in": {"type": "zoom"},
   "gfx": [{"t": "stamp", "text": "REM", "at": "rem", "y": 0.2, "size": 140, "color": "#b07aff"}], "sfx": [S("stage", "whoosh", -10), S("rem", "stinger", -6)]},
  {"line": 2, "scene": "Closed eyes darting under the eyelids", "world": "room", "w": FACE(kind="bedroom", anim={"shut": 0.9, "look": 0.0}, seed=3, extra=[G("#b07aff", 0.18, 0.9, pos=[x, 2.25, 0.42], move=["dart", [0.05, 0, 0]], twinkle=8) for x in (-0.11, 0.11)], night=True),
   "cam": {"type": "push", "from": 1.0, "to": 0.85}, "in": {"type": "cut"}, "events": [{"e": "dart", "at": "dart", "dur": 0.3}],
   "gfx": [{"t": "steps", "items": [{"label": "R", "text": "RAPID"}, {"label": "E", "text": "EYE"}, {"label": "M", "text": "MOVEMENT"}], "at": "rapid", "every": 0.4, "y": 0.14}], "sfx": [S("rapid", "blip", -8), S("eye", "blip", -8), S("movement", "blip", -8)]},
  {"line": 3, "scene": "The dreaming brain lights up", "world": "body", "w": {"kind": "neuron", "focus": [3, 0, -1], "dist": 11},
   "cam": {"type": "orbit", "from": -0.3, "to": 0.3, "h": 1.0}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "glitch", "at": "active", "dur": 0.3}, kin("AS ACTIVE AS WHEN AWAKE", ["AWAKE"], at="active", color="#ffd23f")], "sfx": [S("brain", "buzz", -10), S("awake", "powerup", -8)]},
  {"line": 4, "scene": "The body lies perfectly still, paralysed in sleep", "world": "room", "w": BEDNIGHT(dist=4.2),
   "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "fade", "dur": 0.3},
   "gfx": [{"t": "tint", "color": "#3a6aff", "at": "paralysed", "a": 0.2}, {"t": "stamp", "text": "PARALYSED", "at": "paralysed", "y": 0.2, "size": 96, "color": "#3fe0ff"}, {"t": "chip", "text": "SO YOU DON'T ACT THEM OUT", "at": "act", "align": "center", "y": 0.3, "bg": "#7a4aff"}], "sfx": [S("body", "freeze", -8), S("act", "pop", -8)]},
  {"line": 5, "scene": "Memories and feelings flow through neurons", "world": "body", "w": {"kind": "neuron", "focus": [0, 0, -1], "dist": 12},
   "cam": {"type": "push", "from": 1.1, "to": 0.9}, "in": {"type": "zoom"},
   "gfx": [{"t": "steps", "items": [{"label": "1", "text": "SORT MEMORIES"}, {"label": "2", "text": "PROCESS EMOTIONS"}], "at": "sort", "every": 1.0, "y": 0.14}], "sfx": [S("sort", "blip", -8), S("emotions", "shimmer", -8)]},
  {"line": 6, "scene": "A dream threat: a shadowy beast approaches in the dark", "world": "room", "w": {"kind": "dark", "props": [P("person", at=[-0.6, 0], ry=0.8, anim={"shiver": 1}, seed=3), P("bear", at=[2.6, -1.0], ry=-1.2, s=0.55, o={"color": "#7a6a8a"}, move=["come", [-1.4, 0, 0.6]])], "focus": [0.4, 1.2, 0], "dist": 6, "height": 0.6},
   "cam": {"type": "push", "from": 1.05, "to": 0.85, "shake": [{"at": "threats", "amp": 0.4, "dur": 0.6}]}, "in": {"type": "whip", "dir": 1}, "events": [{"e": "come", "at": "practises", "dur": 2.0}],
   "gfx": [{"t": "tint", "color": "#ff2010", "at": "threats", "a": 0.2}, kin("PRACTICE FOR THREATS", ["THREATS"], at="practises", color="#ff3b3b")], "sfx": [S("others", "sneak", -10), S("threats", "dun_dun", -6)]},
  {"line": 7, "scene": "Night after night, dreams bloom above the sleeper", "world": "room", "w": BEDNIGHT([DREAMGLOW(30, show="many")], dist=5.5),
   "cam": {"type": "crane", "from": 0, "to": 1.5}, "in": {"type": "fade", "dur": 0.3}, "events": [{"e": "many", "at": "several", "dur": 2.0}],
   "gfx": [{"t": "stamp", "text": "EVERY NIGHT", "at": "every", "y": 0.2, "size": 96, "color": "#b07aff"}], "sfx": [S("several", "shimmer", -8), S("night", "pop", -8)]},
  {"line": 8, "scene": "Morning: the dream lights fade as the sleeper wakes", "world": "room", "w": {"kind": "bedroom", "props": [P("bed", at=[0, 0], ry=0), P("person", at=[1.6, 1.4], ry=-0.3, anim={"look": -0.2, "blink": 0.5}, seed=3), DREAMGLOW(24, hide="gone")], "focus": [0.8, 1.4, 0.6], "dist": 6, "height": 1.0},
   "cam": {"type": "pull", "from": 0.9, "to": 1.1}, "in": {"type": "flash", "dur": 0.3}, "events": [{"e": "gone", "at": "forget", "dur": 1.6}],
   "gfx": [kin("FORGOTTEN IN MINUTES", ["FORGOTTEN"], at="forget", color="#b07aff")], "sfx": [S("forget", "slide_down", -8), S("waking", "ding", -8)]},
 ]}

# ---------------------------------------------------------------- 115 ICE FLOATS
LAKE = lambda extra=(), time="day", **k: {"time": time, **(BLUESKY if time == "day" else {}), "hills": 12, "water": True, "waterY": 0, "props": [P("pine", rep={"n": 14, "area": [50, 10]}, at=[0, -26], seed=3, s=1.5)] + list(extra), "focus": [0, 1, -4], "dist": 11, "height": 2.5, **k}
ICE = lambda n=8, area=(10, 6), at=(0, -4), seed=3, **k: BOX([1.2, 0.5, 1.0], "#eef6ff", "#8ab0d0", 0.5, rep={"n": n, "area": list(area)}, at=list(at), y=0.1, ry=0, rj=3, seed=seed, bob=0.05, **k)
HEX = lambda r=1.6, cy=1.4, col="#9fd8ff", **k: [G(col, 0.8, 0.95, pos=[round(r * math.cos(i * math.pi / 3), 2), round(cy + r * math.sin(i * math.pi / 3), 2), 0], **k) for i in range(6)] + [G("#ff5a5a", 0.4, 0.95, pos=[round(r * 0.55 * math.cos(i * math.pi / 3 + 0.5), 2), round(cy + r * 0.55 * math.sin(i * math.pi / 3 + 0.5), 2), 0.2], **k) for i in range(6)]
PLANS["sci-ice-floats"] = {"hook": {"top": "WHY DOES", "line": "ICE", "hi": "FLOAT?"}, "style": "cosmic",
 "highlight": ["denser", "opposite", "hexagon", "gaps", "nine", "lighter", "tenth", "lucky", "lid", "fish", "winter"],
 "music": MUSIC("wonder", "playful", "mystery", "hopeful"),
 "shots": [
  {"line": 0, "scene": "Ice chunks float on a calm lake", "world": "land", "w": LAKE([ICE()]),
   "cam": {"type": "push", "from": 1.1, "to": 0.9}, "sfx": [S(0, "riser", -12, 1.2), S("float", "shimmer", -6)], "amb": {"name": "wind", "gain": -26}},
  {"line": 1, "scene": "A grey block sinks below the water's surface", "world": "land", "w": LAKE([BOX([1.2, 1.2, 1.2], "#6a6a72", pos=[0, 1.2, -2], move=["sink", [0, -3, 0]], name="block")], dist=8, height=1.5),
   "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "whip", "dir": 1}, "events": [{"e": "sink", "at": "denser", "dur": 1.4}],
   "gfx": [kin("SOLIDS USUALLY SINK", ["SINK"], at="substance", color="#ff8a1a")], "sfx": [S("denser", "slide_down", -6), S("solid", "hit", -10)]},
  {"line": 2, "scene": "An ice block pops up and bobs on the surface", "world": "land", "w": LAKE([BOX([1.4, 0.6, 1.2], "#eef6ff", "#8ab0d0", 0.5, pos=[0, 0.1, -2], bob=0.06, show="pop", pop=True)], dist=8, height=1.5),
   "cam": {"type": "push", "from": 1.0, "to": 0.88}, "in": {"type": "cut"}, "events": [{"e": "pop", "at": "water", "dur": 0.5}],
   "gfx": [{"t": "stamp", "text": "THE OPPOSITE", "at": "opposite", "y": 0.2, "size": 96, "color": "#3fe0ff"}], "sfx": [S("water", "boing", -8), S("opposite", "record_scratch", -8)]},
  {"line": 3, "scene": "Water molecules lock into a hexagon with a gap in the middle", "world": "room", "w": {"kind": "dark", "props": HEX(show="lock", pop=True) + [G("#ffffff", 0.2, 0.9, pos=[0, 1.4, 0], twinkle=3, name="gap")], "focus": [0, 1.4, 0], "dist": 9, "height": 0},
   "cam": {"type": "orbit", "d": 9, "from": -0.4, "to": 0.4}, "in": {"type": "zoom"}, "events": [{"e": "lock", "at": "lock", "dur": 0.8}],
   "gfx": [kin("HEXAGON PATTERN", ["HEXAGON"], at="hexagon", color="#3fe0ff"), {"t": "call", "anchor": "gap", "text": "GAPS INSIDE", "at": "gaps", "dx": 120, "dy": 220}], "sfx": [S("lock", "pop", -6), S("hexagon", "ding", -8), S("gaps", "blip", -8)]},
  {"line": 4, "scene": "Ice floats higher than the water around it", "world": "land", "w": LAKE([ICE(6, (8, 4))], dist=9, height=2),
   "cam": {"type": "orbit", "d": 9, "h": 2, "from": -0.3, "to": 0.3}, "in": {"type": "fade", "dur": 0.3},
   "gfx": [{"t": "ct", "from": 0, "to": 9, "suffix": "% LIGHTER", "label": "THAN LIQUID WATER", "at": "nine", "dur": 1.0, "y": 0.2}], "sfx": [S("nine", "counter", -10), S("lighter", "ding", -8)]},
  {"line": 5, "scene": "A huge iceberg: only its tip pokes above the sea", "world": "land", "w": {"time": "day", "palette": "snow", "hills": 6, "water": "#1a5a8a", "waterY": 0, "props": [BOX([8, 3.2, 7], "#f4faff", "#9ac0e0", 0.4, pos=[0, 1.0, -12], ry=0.4, name="berg"), BOX([5, 2, 4], "#f4faff", "#9ac0e0", 0.4, pos=[1.5, 3.0, -12], ry=0.9)], "focus": [0, 2, -12], "dist": 18, "height": 0.5},
   "cam": {"type": "low", "h": 0.3, "up": 3}, "in": {"type": "whip", "dir": -1},
   "gfx": [kin("ONLY A TENTH SHOWS", ["TENTH"], at="tenth", color="#3fe0ff"), {"t": "chip", "text": "90% HIDDEN BELOW", "at": "iceberg", "align": "center", "y": 0.3, "bg": "#2a6aff"}], "sfx": [S("floats", "whoosh", -8), S("iceberg", "dun_dun", -8)], "amb": {"name": "wind", "gain": -22}},
  {"line": 6, "scene": "A frozen lake under a snowy forest", "world": "land", "w": LANDSNOW(focus=[0, 2, -8], dist=12, height=2),
   "cam": {"type": "crane", "from": 0.5, "to": 3}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [kin("LUCKY FOR LIFE", ["LUCKY"], at="lucky", color="#3fe07a")], "sfx": [S("lucky", "ding", -8)], "amb": {"name": "wind", "gain": -22}},
  {"line": 7, "scene": "A sheet of ice spreads across the lake like a lid", "world": "land", "w": LAKE([BOX([30, 0.3, 20], "#e8f2fa", "#9ab8d0", 0.4, pos=[0, 0.1, -8], show="lid", pop=True)], time="day", dist=14, height=5),
   "cam": {"type": "crane", "from": 0, "to": 3}, "in": {"type": "cut"}, "events": [{"e": "lid", "at": "lid", "dur": 0.8}],
   "gfx": [kin("AN ICE LID", ["LID"], at="lid", color="#3fe0ff"), {"t": "chip", "text": "LAKES DON'T FREEZE SOLID", "at": "freezing", "align": "center", "y": 0.3, "bg": "#2a6aff"}], "sfx": [S("lid", "freeze", -6), S("freezing", "pop", -8)]},
  {"line": 8, "scene": "Under the ice, fish swim in the cold water", "world": "sea", "w": {"fish": True, "fishCount": 40, "coral": False, "focus": [0, 0, 0], "dist": 12, "height": 0},
   "cam": {"type": "orbit", "from": -0.3, "to": 0.3}, "in": {"type": "fade", "dur": 0.3},
   "gfx": [{"t": "tint", "color": "#2a7aff", "at": 0.1, "a": 0.15}, kin("FISH SURVIVE BELOW", ["FISH"], at="fish", color="#3fe0ff")], "sfx": [S("fish", "angelic", -10), S("below", "pop", -8)]},
 ]}

# ---------------------------------------------------------------- 116 TIDES
SHORE = lambda extra=(), time="golden", rise=None, by=1.6, **k: {"time": time, "hills": 10, "water": True, "waterY": -0.4, **({"riseEv": rise, "riseBy": by} if rise else {}), "props": [P("house", rep={"n": 5, "area": [24, 4]}, at=[0, -6], seed=3, ry=0), P("boat", pos=[3, 0, 8], s=0.8)] + list(extra), "focus": [0, 1.5, 4], "dist": 16, "height": 2.5, **k}
EM = lambda extra=(), moon=(0, 7, 0), **k: {"earth": False, "sunDir": [-0.4, 0.4, 1], "props": [P("earth", pos=[0, 0, 0], o={"r": 2.2, "sunDir": [-0.4, 0.4, 1]}, name="earth"), MOONP(list(moon), 0.8, name="moon")] + list(extra), "focus": [0, 2.8, 0], "dist": 17, "height": 0, **k}
BULGE = lambda side=1, show="b1": G("#3fa8ff", 1.6, 0.7, rep={"n": 6, "area": [1.6, 0.3]}, at=[0, 0], y=2.5 * side, show=show, pop=True, seed=2 if side > 0 else 5)
PLANS["sci-tides"] = {"hook": {"top": "WHAT CAUSES", "line": "THE", "hi": "TIDES?"}, "style": "cosmic",
 "highlight": ["moon", "gravity", "bulge", "opposite", "second", "two", "sun", "half", "spring", "fundy", "fifteen", "four", "away"],
 "music": MUSIC("wonder", "mystery", "playful", "wonder"),
 "shots": [
  {"line": 0, "scene": "Golden coast: the tide creeps in toward the houses", "world": "land", "w": SHORE([MOONP([-10, 18, -90], 4)], rise="tide", by=0.8),
   "cam": {"type": "crane", "from": 0.5, "to": 3}, "events": [{"e": "tide", "at": "causes", "dur": 2.4}], "sfx": [S(0, "riser", -12, 1.2), S("tides", "whoosh", -8)], "amb": {"name": "wind", "gain": -22}},
  {"line": 1, "scene": "The Moon glides past Earth in space", "world": "space", "w": EM(),
   "cam": {"type": "push", "from": 1.1, "to": 0.92}, "in": {"type": "whip", "dir": 1},
   "gfx": [{"t": "stamp", "text": "THE MOON", "at": "moon", "y": 0.18, "size": 110, "color": "#ffd23f"}], "sfx": [S("moon", "stinger", -6)]},
  {"line": 2, "scene": "The ocean bulges toward the Moon", "world": "space", "w": EM([BULGE(1, "b1")]),
   "cam": {"type": "push", "from": 1.0, "to": 0.88}, "in": {"type": "cut"}, "events": [{"e": "b1", "at": "bulge", "dur": 0.8}],
   "gfx": [{"t": "chip", "text": "GRAVITY", "at": "gravity", "align": "center", "y": 0.16, "bg": "#7a4aff"}, kin("WATER BULGES", ["BULGES"], at="bulge", color="#3fa8ff", y=0.26)], "sfx": [S("gravity", "whoosh", -8), S("bulge", "slide_up", -6)]},
  {"line": 3, "scene": "A second bulge rises on Earth's far side", "world": "space", "w": EM([BULGE(1, "b0"), BULGE(-1, "b2")]),
   "cam": {"type": "orbit", "d": 17, "from": -0.2, "to": 0.2}, "in": {"type": "fade", "dur": 0.3}, "events": [{"e": "b0", "at": 0.05, "dur": 0.2}, {"e": "b2", "at": "second", "dur": 0.8}],
   "gfx": [{"t": "stamp", "text": "AND A SECOND ONE", "at": "second", "y": 0.18, "size": 76, "color": "#3fe0ff"}], "sfx": [S("opposite", "blip", -8), S("second", "slide_up", -6)]},
  {"line": 4, "scene": "Earth spins through both bulges", "world": "space", "w": {**EM([BULGE(1, "b0"), BULGE(-1, "b0")]), "dist": 17},
   "cam": {"type": "orbit", "d": 17, "from": -0.6, "to": 0.6}, "in": {"type": "zoom"}, "events": [{"e": "b0", "at": 0.05, "dur": 0.2}],
   "gfx": [{"t": "stamp", "text": "2 HIGH TIDES A DAY", "at": "two", "y": 0.18, "size": 76, "color": "#ffd23f"}], "sfx": [S("spins", "whoosh", -8), S("two", "ding", -8)]},
  {"line": 5, "scene": "The distant Sun pulls too, but more weakly", "world": "space", "w": {"earth": False, "sun": True, "sunR": 2.4, "sunAt": [0, 16, -4], "props": [P("earth", pos=[0, 2, 0], o={"r": 2.2, "sunDir": [0, 1, 0.25]}), MOONP([5, -4, 0], 0.7)], "focus": [0, 4, 0], "dist": 34, "height": 0},
   "cam": {"type": "push", "from": 1.05, "to": 0.95}, "in": {"type": "whip", "dir": -1},
   "gfx": [{"t": "bar", "label": "SUN'S PULL ON TIDES", "value": 0.46, "vt": "LESS THAN HALF", "at": "half", "color": "#ffb03a", "y": 0.8}], "sfx": [S("sun", "shimmer", -8), S("half", "pop", -8)]},
  {"line": 6, "scene": "Sun, Earth and Moon line up: a spring tide floods the shore", "world": "space", "w": {"earth": False, "sun": True, "sunR": 2.4, "sunAt": [0, 16, -4], "props": [P("earth", pos=[0, 2, 0], o={"r": 2.2, "sunDir": [0, 1, 0.25]}), MOONP([0, -8, 0], 0.8), BOX([0.06, 24, 0.06], "#ffd23f", "#ffd23f", 1.0, pos=[0, 4, 0], show="line")], "focus": [0, 4, 0], "dist": 34, "height": 0},
   "cam": {"type": "orbit", "d": 34, "from": -0.2, "to": 0.2}, "in": {"type": "cut"}, "events": [{"e": "line", "at": "line", "dur": 0.4}],
   "gfx": [{"t": "stamp", "text": "SPRING TIDES", "at": "spring", "y": 0.86, "size": 96, "color": "#3fe0ff"}], "sfx": [S("line", "ding", -8), S("spring", "impact", -6)]},
  {"line": 7, "scene": "Bay of Fundy: the water surges up the coast", "world": "land", "w": SHORE(rise="fundy", by=2.6, time="day"),
   "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "flash", "dur": 0.3}, "events": [{"e": "fundy", "at": "rise", "dur": 2.0}],
   "gfx": [{"t": "chip", "text": "BAY OF FUNDY, CANADA", "at": "canada", "align": "center", "y": 0.16, "bg": "#d0302a"}, {"t": "ct", "from": 0, "to": 15, "suffix": "+ METRES", "label": "TIDAL RISE", "at": "fifteen", "dur": 1.0, "y": 0.26}], "sfx": [S("canada", "pop", -8), S("rise", "slide_up", -6), S("metres", "impact", -6)], "amb": {"name": "wind", "gain": -22}},
  {"line": 8, "scene": "The Moon slowly drifts away from Earth", "world": "space", "w": EM() | {"props": [P("earth", pos=[0, 0, 0], o={"r": 2.2, "sunDir": [-0.4, 0.4, 1]}), MOONP([0, 6, 0], 0.8, move=["away", [0, 2.5, -1]])]},
   "cam": {"type": "pull", "from": 0.9, "to": 1.15}, "in": {"type": "fade", "dur": 0.3}, "events": [{"e": "away", "at": "pushing", "dur": 3.0}],
   "gfx": [{"t": "ct", "from": 0, "to": 4, "suffix": " CM / YEAR", "label": "MOON DRIFTING AWAY", "at": "four", "dur": 1.0, "y": 0.2}], "sfx": [S("pushing", "whoosh", -8), S("year", "stinger", -6)]},
 ]}

# ---------------------------------------------------------------- 117 BLINK
EYEGLOW = lambda col, show=None, dy=0.0, **k: [G(col, 0.22, 0.9, pos=[x, 2.25 + dy, 0.42], **({"show": show} if show else {}), **k) for x in (-0.11, 0.11)]
PLANS["sci-blink"] = {"hook": {"top": "WHY DO", "line": "WE", "hi": "BLINK?"}, "style": "cosmic",
 "highlight": ["fifteen", "twenty", "minute", "tears", "wet", "clean", "dust", "tenth", "two", "hour", "never", "brain", "screens", "half", "dry"],
 "music": MUSIC("playful", "wonder", "mystery", "playful"),
 "shots": [
  {"line": 0, "scene": "Close on a face blinking", "world": "room", "w": FACE(kind="home", anim={"blink": 1.2}, seed=6),
   "cam": {"type": "push", "from": 1.1, "to": 0.88}, "sfx": [S(0, "riser", -12, 1.0), S("blink", "blip", -6)], "amb": {"name": "roomtone", "gain": -24}},
  {"line": 1, "scene": "Blink after blink, counted every minute", "world": "room", "w": FACE(kind="home", anim={"blink": 1.5}, seed=6),
   "cam": {"type": "orbit", "d": 3.2, "from": -0.3, "to": 0.3}, "in": {"type": "whip", "dir": 1},
   "gfx": [{"t": "stamp", "text": "15–20", "at": "fifteen", "y": 0.16, "size": 120, "color": "#ffd23f"}, {"t": "chip", "text": "BLINKS EVERY MINUTE", "at": "minute", "align": "center", "y": 0.26, "bg": "#7a4aff"}], "sfx": [S("fifteen", "counter", -10), S("minute", "ding", -8)]},
  {"line": 2, "scene": "A shimmering film of tears spreads across the eyes", "world": "room", "w": FACE(kind="home", anim={"blink": 0.6}, seed=6, extra=EYEGLOW("#6ac8ff", show="tear")),
   "cam": {"type": "push", "from": 0.95, "to": 0.82}, "in": {"type": "zoom"}, "events": [{"e": "tear", "at": "spreads", "dur": 0.4}],
   "gfx": [kin("A LAYER OF TEARS", ["TEARS"], at="layer", color="#3fe0ff")], "sfx": [S("spreads", "shimmer", -6), S("tears", "swish", -8)]},
  {"line": 3, "scene": "Dust drifts toward the eyes; a blink sweeps it away", "world": "room", "w": FACE(kind="home", anim={"blink": 0.8}, seed=6, extra=[G("#c8a878", 0.12, 0.9, rep={"n": 30, "area": [1.4, 0.6]}, at=[0, 1.2], y=2.3, drive=[0.25, 0], wrap=1.6, seed=4)]),
   "cam": {"type": "push", "from": 1.0, "to": 0.9}, "in": {"type": "cut"},
   "gfx": [{"t": "steps", "items": [{"label": "1", "text": "WET"}, {"label": "2", "text": "CLEAN"}, {"label": "3", "text": "PROTECTED"}], "at": "wet", "every": 0.5, "y": 0.14}], "sfx": [S("wet", "blip", -8), S("clean", "blip", -8), S("dust", "blip", -8)]},
  {"line": 4, "scene": "One blink in slow motion", "world": "room", "w": FACE(kind="home", ev={"shut": "close"}, seed=6),
   "cam": {"type": "push", "from": 0.9, "to": 0.8}, "in": {"type": "flash", "dur": 0.3}, "events": [{"e": "close", "at": "tenth", "dur": 0.5}],
   "gfx": [{"t": "stamp", "text": "0.1 SEC", "at": "tenth", "y": 0.18, "size": 120, "color": "#ffd23f"}], "sfx": [S("single", "slowmo", -10), S("tenth", "tick", -6)]},
  {"line": 5, "scene": "A clock-like tally: minutes spent with eyes closed", "world": "room", "w": {"kind": "office", "props": [P("desk", at=[0, 0.6], ry=3.14), P("person", at=[0, 0], ry=0, anim={"sit": 1, "blink": 1.4}, seed=6), P("chair", at=[0, -0.1], ry=0)], "focus": [0, 1.4, 0], "dist": 4.5, "height": 0.6},
   "cam": {"type": "orbit", "d": 4.5, "from": 0.9, "to": 1.15}, "in": {"type": "fade", "dur": 0.3},
   "gfx": [{"t": "ct", "from": 0, "to": 2, "suffix": " MINUTES", "label": "EYES CLOSED EVERY HOUR", "at": "two", "dur": 0.8, "y": 0.18}], "sfx": [S("add", "clock", -12), S("hour", "ding", -8)]},
  {"line": 6, "scene": "The brain stitches the gaps together", "world": "body", "w": {"kind": "neuron", "focus": [3, 0, -1], "dist": 11},
   "cam": {"type": "orbit", "from": -0.3, "to": 0.3, "h": 1.0}, "in": {"type": "zoom"},
   "gfx": [kin("YOUR BRAIN FILLS THE GAPS", ["BRAIN"], at="brain", color="#ffd23f")], "sfx": [S("never", "thinking", -12), S("gaps", "powerup", -8)]},
  {"line": 7, "scene": "Staring at a glowing screen, the blinks slow down", "world": "room", "w": {"kind": "office", "props": [P("desk", at=[0, -0.6], ry=0, o={"screen": "#5a9aff"}), P("person", at=[0, 0.3], ry=3.14, anim={"sit": 1}, seed=6), P("chair", at=[0, 0.4], ry=3.14)], "focus": [0, 1.4, -0.4], "dist": 3.6, "height": 0.4, "night": True},
   "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "whip", "dir": -1},
   "gfx": [{"t": "bar", "label": "BLINKS", "value": 0.5, "vt": "CUT IN HALF", "at": "half", "color": "#ff3b3b", "y": 0.2}], "sfx": [S("screens", "notification", -10), S("half", "slide_down", -6)]},
  {"line": 8, "scene": "Late at night on the phone: dry, tired eyes", "world": "room", "w": FACE(kind="bedroom", anim={"blink": 0.2}, seed=6, night=True, extra=EYEGLOW("#ff5a3a", twinkle=4)),
   "cam": {"type": "push", "from": 1.0, "to": 0.86}, "in": {"type": "fade", "dur": 0.3},
   "gfx": [{"t": "tint", "color": "#ff3010", "at": "dry", "a": 0.16}, kin("DRY EYES", ["DRY"], at="dry", color="#ff5a3a")], "sfx": [S("dry", "dun_dun", -8), S("phone", "phonebuzz", -10)]},
 ]}

# ---------------------------------------------------------------- 118 RAINBOWS
RBLAND = lambda extra=(), arc=True, full=False, time="day", **k: {"time": time, **(BLUESKY if time == "day" else {}), "hills": 16, "props": ([*ARC([0, 0, -80], 34, full=full)] if arc else []) + [P("tree", rep={"n": 12, "area": [50, 12]}, at=[0, -30], seed=2, s=1.5)] + list(extra), "focus": [0, 10, -40], "dist": 36, "height": -2, **k}
DROP = lambda extra=(): {"earth": False, "props": [G("#4aa8ff", 6.5, 0.35, pos=[0, 1.6, 0], name="drop"), G("#bfe8ff", 3.0, 0.25, pos=[0, 1.6, 0.2])] + list(extra), "focus": [0, 1.6, 0], "dist": 8, "height": 0}
PLANS["sci-rainbows"] = {"hook": {"top": "HOW DO", "line": "RAINBOWS", "hi": "FORM?"}, "style": "cosmic",
 "highlight": ["sunlight", "raindrops", "white", "colours", "bends", "splits", "bounces", "slightly", "fan", "behind", "low", "circle", "horizon", "aeroplane", "ring"],
 "music": MUSIC("wonder", "playful", "calm", "wonder"),
 "shots": [
  {"line": 0, "scene": "A rainbow arcs across a fresh blue sky", "world": "land", "w": RBLAND(),
   "cam": {"type": "crane", "from": 0, "to": 3}, "sfx": [S(0, "riser", -12, 1.4), S("rainbows", "shimmer", -6)], "amb": {"name": "wind", "gain": -26}},
  {"line": 1, "scene": "Sunshine breaks through falling rain", "world": "land", "w": {"time": "golden", "hills": 14, "rain": True, "props": [P("sun", pos=[-14, 16, -80], o={"r": 6}), P("tree", rep={"n": 10, "area": [40, 10]}, at=[0, -22], seed=3, s=1.4)], "focus": [0, 6, -24], "dist": 22, "height": -1},
   "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "whip", "dir": 1},
   "gfx": [{"t": "steps", "items": [{"label": "1", "text": "SUNLIGHT"}, {"label": "2", "text": "RAINDROPS"}], "at": "sunlight", "every": 0.8, "y": 0.14}], "sfx": [S("sunlight", "shimmer", -8), S("raindrops", "pop", -8)], "amb": {"name": "rain", "gain": -18}},
  {"line": 2, "scene": "White sunlight splits into colours", "world": "space", "w": {"earth": False, "sun": True, "sunR": 1.6, "sunAt": [0, 7, -10], "props": [G(c, 1.8, 0.95, pos=[round((k - 2.5) * 1.1, 2), -2.2, 0], show="split", pop=True) for k, c in enumerate(RAINBOW)], "focus": [0, 0.5, 0], "dist": 14, "height": 0.5},
   "cam": {"type": "push", "from": 1.1, "to": 0.95}, "in": {"type": "flash", "dur": 0.3}, "events": [{"e": "split", "at": "mix", "dur": 1.2}],
   "gfx": [kin("A MIX OF COLOURS", ["COLOURS"], at="really", color="#ffd23f")], "sfx": [S("white", "whoosh", -10), S("colours", "shimmer", -6)]},
  {"line": 3, "scene": "A beam of light enters a giant raindrop and bends", "world": "space", "w": DROP([G("#ffffff", 0.5, 0.95, rep={"n": 10, "area": [0.2, 0.2]}, at=[-6, 0], y=2.4, move=["in", [5.2, -0.6, 0]], seed=2)]),
   "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "zoom"}, "events": [{"e": "in", "at": "enters", "dur": 1.4}],
   "gfx": [kin("LIGHT BENDS AND SPLITS", ["SPLITS"], at="bends", color="#ffd23f")], "sfx": [S("enters", "whoosh", -8), S("splits", "shimmer", -6)]},
  {"line": 4, "scene": "Inside the drop, light bounces off the back", "world": "space", "w": DROP([G(c, 0.45, 0.95, pos=[0.8, 2.0 - k * 0.12, 0.3], move=["bounce", [-1.8, -1.0 - k * 0.15, 0]]) for k, c in enumerate(RAINBOW)]),
   "cam": {"type": "orbit", "d": 8, "from": -0.3, "to": 0.3}, "in": {"type": "cut"}, "events": [{"e": "bounce", "at": "bounces", "dur": 1.6}],
   "gfx": [kin("BOUNCES OFF THE BACK", ["BOUNCES"], at="bounces", color="#3fe0ff")], "sfx": [S("bounces", "boing", -8), S("out", "whoosh", -8)]},
  {"line": 5, "scene": "The colours fan out into separate bands", "world": "space", "w": DROP([G(c, 0.6, 0.95, rep={"n": 5, "area": [0.1, 0.1]}, at=[0.9, 0], y=1.4, move=["fan", [-2.1, -1.4 + k * 0.55, 0]], seed=k + 1) for k, c in enumerate(RAINBOW)]),
   "cam": {"type": "push", "from": 1.0, "to": 0.9}, "in": {"type": "fade", "dur": 0.3}, "events": [{"e": "fan", "at": "slightly", "dur": 1.6}],
   "gfx": [kin("FANNING INTO BANDS", ["BANDS"], at="fan", color="#ffd23f")], "sfx": [S("slightly", "blip", -8), S("fan", "swish", -6)]},
  {"line": 6, "scene": "A person faces the rainbow, the low Sun behind them", "world": "land", "w": RBLAND([P("person", at=[0, -6], ry=3.14, anim={"look": 0.4})], time="golden", focus=[0, 8, -40], dist=40, height=-1),
   "cam": {"type": "crane", "from": 0, "to": 2}, "in": {"type": "whip", "dir": -1},
   "gfx": [{"t": "chip", "text": "SUN BEHIND YOU", "at": "behind", "align": "center", "y": 0.16, "bg": "#e0a02a"}, kin("LOW IN THE SKY", ["LOW"], at="low", color="#ff8a1a", y=0.26)], "sfx": [S("behind", "pop", -8), S("low", "ding", -8)]},
  {"line": 7, "scene": "The rainbow is really a full circle; the ground hides the bottom", "world": "land", "w": RBLAND(full=True, focus=[0, 4, -40], dist=44, height=-2),
   "cam": {"type": "pull", "from": 0.9, "to": 1.1}, "in": {"type": "cut"},
   "gfx": [{"t": "stamp", "text": "A FULL CIRCLE", "at": "circle", "y": 0.16, "size": 96, "color": "#ffd23f"}, {"t": "chip", "text": "HORIZON HIDES THE BOTTOM", "at": "horizon", "align": "center", "y": 0.26, "bg": "#7a4aff"}], "sfx": [S("circle", "shimmer", -6), S("horizon", "slide_down", -8)]},
  {"line": 8, "scene": "From high in the sky: a complete rainbow ring over clouds", "world": "space", "w": {"earth": False, "props": ARC([0, 0, 0], 8, full=True, size=1.0, n=40) + [CLOUD(0, -6, 0, 1.6, 2, op=0.5), CLOUD(4, -9, -4, 1.4, 3, op=0.45)], "focus": [0, 0, 0], "dist": 26, "height": 0},
   "cam": {"type": "orbit", "d": 26, "from": -0.3, "to": 0.3}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "chip", "text": "FROM AN AEROPLANE", "at": "aeroplane", "align": "center", "y": 0.12, "bg": "#2a6aff"}, kin("THE WHOLE RING", ["RING"], at="whole", color="#ffd23f", y=0.86)], "sfx": [S("aeroplane", "whoosh", -8), S("ring", "angelic", -8)]},
 ]}

# ---------------------------------------------------------------- 119 STOMACH GROWL
GUT = lambda extra=(), food=True, fast=False, **k: {"kind": "dark", "props": [G("#ff5a7a", 14, 0.18, pos=[0, 1.6, -3]), BOX([6, 0.9, 0.9], "#d0607a", "#7a2030", 0.6, pos=[0, 2.4, 0]), BOX([6, 0.9, 0.9], "#d0607a", "#7a2030", 0.6, pos=[0, 0.8, 0]), BOX([0.9, 2.5, 0.9], "#d0607a", "#7a2030", 0.6, pos=[2.6, 1.6, 0])] + ([G("#ffd23f", 0.5, 0.95, rep={"n": 6, "area": [5, 0.2]}, at=[0, 0.6], y=2.4, drive=[2.4 if fast else 0.8, 0], wrap=6, seed=2), G("#ffd23f", 0.5, 0.95, rep={"n": 6, "area": [5, 0.2]}, at=[0, 0.6], y=0.8, drive=[-(2.4 if fast else 0.8), 0], wrap=6, seed=3)] if food else []) + list(extra), "focus": [0, 1.6, 0], "dist": 11, "height": 0.4, **k}
BUBBLES = lambda show="gurgle": G("#9fe0ff", 0.4, 0.9, rep={"n": 24, "area": [5, 0.3]}, at=[0, 0.6], y=1.6, twinkle=6, show=show, rnd=True, seed=7)
PLANS["sci-stomach-growl"] = {"hook": {"top": "WHY DOES YOUR", "line": "STOMACH", "hi": "GROWL?"}, "style": "cosmic",
 "highlight": ["borborygmi", "squeezing", "food", "liquid", "gas", "hungry", "ninety", "muffle", "gurgle", "ghrelin", "brain", "meals", "next"],
 "music": MUSIC("playful", "mystery", "playful", "hopeful"),
 "shots": [
  {"line": 0, "scene": "At the office, someone's stomach rumbles loudly", "world": "room", "w": {"kind": "office", "props": [P("desk", at=[0, 0.6], ry=3.14), P("person", at=[0, 0], ry=0, anim={"sit": 1}, seed=9), P("chair", at=[0, -0.1], ry=0)], "focus": [0, 1.4, 0], "dist": 4.5, "height": 0.6},
   "cam": {"type": "orbit", "d": 4.5, "from": 0.9, "to": 1.15, "shake": [{"at": "growl", "amp": 0.4, "dur": 0.8}]},
   "gfx": [{"t": "stamp", "text": "GRRRR!", "at": "growl", "y": 0.2, "size": 120, "color": "#ff8a1a"}], "sfx": [S(0, "riser", -12, 1.0), S("growl", "hum", -4, 1.0)], "amb": {"name": "roomtone", "gain": -24}},
  {"line": 1, "scene": "The scientific name of the rumble", "world": "room", "w": GUT(),
   "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "zoom"},
   "gfx": [{"t": "stamp", "text": "BORBORYGMI", "at": "borborygmi", "y": 0.2, "size": 96, "color": "#ffd23f"}], "sfx": [S("name", "thinking", -12), S("borborygmi", "boing", -6)]},
  {"line": 2, "scene": "Inside: the stomach and intestines squeeze", "world": "room", "w": GUT(),
   "cam": {"type": "orbit", "d": 11, "from": -0.3, "to": 0.3, "shake": [{"at": "squeezing", "amp": 0.2, "dur": 0.8}]}, "in": {"type": "cut"},
   "gfx": [kin("STOMACH + INTESTINES", ["INTESTINES"], at="stomach", color="#ff7a9a"), {"t": "chip", "text": "SQUEEZING", "at": "squeezing", "align": "center", "y": 0.3, "bg": "#d0302a"}], "sfx": [S("squeezing", "slide_up", -8)]},
  {"line": 3, "scene": "Food, liquid and gas pushed along the gut", "world": "room", "w": GUT(extra=[G("#9fe0ff", 0.4, 0.9, rep={"n": 6, "area": [5, 0.2]}, at=[0, 0.6], y=2.5, drive=[1.0, 0], wrap=6, seed=9)]),
   "cam": {"type": "slide"}, "in": {"type": "fade", "dur": 0.3},
   "gfx": [{"t": "steps", "items": [{"label": "1", "text": "FOOD"}, {"label": "2", "text": "LIQUID"}, {"label": "3", "text": "GAS"}], "at": "food", "every": 0.4, "y": 0.14}], "sfx": [S("food", "blip", -8), S("liquid", "blip", -8), S("gas", "blip", -8)]},
  {"line": 4, "scene": "An empty gut sweeps clean in a fast wave", "world": "room", "w": GUT(food=False, extra=[G("#ffffff", 0.9, 0.9, pos=[-3, 2.4, 0.3], move=["sweep", [6, 0, 0]])]),
   "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "whip", "dir": 1}, "events": [{"e": "sweep", "at": "sweep", "dur": 1.2}],
   "gfx": [kin("A CLEANING SWEEP", ["SWEEP"], at="cleaning", color="#3fe0ff"), {"t": "ct", "from": 0, "to": 90, "suffix": " MIN", "label": "ROUGHLY EVERY", "at": "ninety", "dur": 0.8, "y": 0.75}], "sfx": [S("sweep", "whoosh", -6), S("ninety", "clock", -10)]},
  {"line": 5, "scene": "Bubbles of gas and liquid gurgle in the empty gut", "world": "room", "w": GUT(food=False, extra=[BUBBLES()]),
   "cam": {"type": "push", "from": 1.0, "to": 0.85, "shake": [{"at": "gurgle", "amp": 0.4, "dur": 0.8}]}, "in": {"type": "cut"}, "events": [{"e": "gurgle", "at": "gas", "dur": 1.2}],
   "gfx": [{"t": "chip", "text": "NOTHING TO MUFFLE IT", "at": "little", "align": "center", "y": 0.16, "bg": "#7a4aff"}, {"t": "stamp", "text": "GURGLE!", "at": "gurgle", "y": 0.28, "size": 110, "color": "#3fe0ff"}], "sfx": [S("gas", "hum", -8, 0.8), S("gurgle", "boing", -6)]},
  {"line": 6, "scene": "Hunger hormone ghrelin travels to the brain", "world": "body", "w": {"kind": "neuron", "focus": [3, 0, -1], "dist": 11},
   "cam": {"type": "orbit", "from": -0.3, "to": 0.3, "h": 1.0}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "stamp", "text": "GHRELIN", "at": "ghrelin", "y": 0.2, "size": 110, "color": "#3fe07a"}, kin("TIME TO EAT", ["EAT"], at="time", color="#ffd23f", y=0.3)], "sfx": [S("hormone", "powerup", -8), S("eat", "ding", -8)]},
  {"line": 7, "scene": "After a big meal, the gut still rumbles under the food", "world": "room", "w": {"kind": "kitchen", "props": TABLEFOOD() + [P("person", at=[0, 0], ry=0, seed=9)], "focus": [0, 1.5, 0], "dist": 5, "height": 0.6},
   "cam": {"type": "orbit", "d": 5, "from": -0.3, "to": 0.3}, "in": {"type": "fade", "dur": 0.3},
   "gfx": [{"t": "chip", "text": "AFTER MEALS TOO", "at": "after", "align": "center", "y": 0.16, "bg": "#e0602a"}, kin("FOOD MUFFLES THE NOISE", ["MUFFLES"], at="muffles", color="#ffd23f", y=0.26)], "sfx": [S("rumbles", "hum", -12, 0.6), S("muffles", "pop", -8)]},
  {"line": 8, "scene": "Dinner time: a happy, hungry person", "world": "room", "w": {"kind": "kitchen", "props": TABLEFOOD() + [P("person", at=[0, 0], ry=0, anim={"cheer": 0.5}, seed=9)], "focus": [0, 1.5, 0], "dist": 4.6, "height": 0.6},
   "cam": {"type": "pull", "from": 0.9, "to": 1.1}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "check", "at": "ready", "y": 0.3, "r": 60}, kin("READY FOR THE NEXT MEAL", ["MEAL"], at="ready", color="#3fe07a", y=0.72)], "sfx": [S("ready", "ding", -8), S("meal", "cheer", -14)]},
 ]}

# ---------------------------------------------------------------- 120 MOON ILLUSION
DUSKMOON = lambda moon_y=6, r=9, z=-110, extra=(), time="dusk", **k: {"time": time, "hills": 16, "props": [MOONP([0, moon_y, z], r, "#fff4dc", "#f0e0b8", 1.0, name="moon"), P("pine", rep={"n": 18, "area": [60, 12]}, at=[0, -34], seed=4, s=1.7), P("house", rep={"n": 4, "area": [30, 4]}, at=[0, -24], seed=5, ry=0)] + list(extra), "focus": [0, 6, -40], "dist": 30, "height": -2, **k}
PLANS["sci-moon-illusion"] = {"hook": {"top": "WHY DOES THE MOON", "line": "LOOK BIGGER ON", "hi": "THE HORIZON?"}, "style": "cosmic",
 "highlight": ["enormous", "smaller", "same", "further", "tiny", "illusion", "brain", "trees", "hills", "buildings", "thumb", "two", "argue"],
 "music": MUSIC("wonder", "mystery", "playful", "wonder"),
 "shots": [
  {"line": 0, "scene": "A giant Moon rises over the hills and rooftops", "world": "land", "w": DUSKMOON(),
   "cam": {"type": "crane", "from": 0, "to": 2}, "sfx": [S(0, "riser", -12, 1.4), S("bigger", "shimmer", -6)], "amb": {"name": "crickets", "gain": -22}},
  {"line": 1, "scene": "The rising Moon looks enormous behind the trees", "world": "land", "w": DUSKMOON(moon_y=8, r=11),
   "cam": {"type": "push", "from": 1.05, "to": 0.88}, "in": {"type": "whip", "dir": 1},
   "gfx": [{"t": "stamp", "text": "ENORMOUS", "at": "enormous", "y": 0.2, "size": 110, "color": "#ffd23f"}], "sfx": [S("rising", "whoosh", -8), S("enormous", "impact", -6)]},
  {"line": 2, "scene": "Hours later the Moon rides high and small", "world": "land", "w": DUSKMOON(moon_y=42, r=6, time="night", focus=[0, 22, -50], dist=30, height=-8),
   "cam": {"type": "push", "from": 1.05, "to": 0.92}, "in": {"type": "fade", "dur": 0.3},
   "gfx": [kin("MUCH SMALLER?", ["SMALLER?"], at="smaller", color="#3fe0ff")], "sfx": [S("hours", "tick", -10), S("smaller", "slide_down", -8)]},
  {"line": 3, "scene": "Two Moons side by side: identical size", "world": "space", "w": {"earth": False, "sunDir": [0, 0, 1], "props": [MOONP([0, 2.6, 0], 2, name="m1"), MOONP([0, -2.6, 0], 2, name="m2")], "focus": [0, 0, 0], "dist": 16, "height": 0},
   "cam": {"type": "push", "from": 1.05, "to": 0.92}, "in": {"type": "cut"},
   "gfx": [{"t": "stamp", "text": "SAME SIZE", "at": "same", "y": 0.5, "size": 110, "color": "#ffd23f"}], "sfx": [S("thing", "record_scratch", -8), S("same", "ding", -6)]},
  {"line": 4, "scene": "Earth and Moon: the horizon viewer is slightly further away", "world": "space", "w": EM(),
   "cam": {"type": "orbit", "d": 14, "from": -0.3, "to": 0.3}, "in": {"type": "zoom"},
   "gfx": [kin("SLIGHTLY FURTHER AWAY", ["FURTHER"], at="further", color="#3fe0ff"), {"t": "chip", "text": "A TINY BIT SMALLER", "at": "tiny", "align": "center", "y": 0.32, "bg": "#7a4aff"}], "sfx": [S("further", "whoosh", -8), S("tiny", "pop", -8)]},
  {"line": 5, "scene": "The brain plays tricks", "world": "body", "w": {"kind": "neuron", "focus": [3, 0, -1], "dist": 11},
   "cam": {"type": "orbit", "from": -0.3, "to": 0.3, "h": 1.0}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "glitch", "at": "illusion", "dur": 0.3}, {"t": "stamp", "text": "ILLUSION", "at": "illusion", "y": 0.2, "size": 110, "color": "#b07aff"}], "sfx": [S("illusion", "glitch", -8), S("brain", "thinking", -12)]},
  {"line": 6, "scene": "Low Moon framed by trees, hills and buildings", "world": "land", "w": {**DUSKMOON(moon_y=7, r=10), "city": {"blocks": 5, "spacing": 9, "height": 26, "lit": 0.6}, "cityAt": [0, 0, -70]},
   "cam": {"type": "slide"}, "in": {"type": "whip", "dir": -1},
   "gfx": [{"t": "steps", "items": [{"label": "1", "text": "TREES"}, {"label": "2", "text": "HILLS"}, {"label": "3", "text": "BUILDINGS"}], "at": "trees", "every": 0.4, "y": 0.14}], "sfx": [S("trees", "blip", -8), S("hills", "blip", -8), S("buildings", "blip", -8)]},
  {"line": 7, "scene": "A person holds out a thumb toward the Moon", "world": "land", "w": DUSKMOON(moon_y=8, r=8, extra=[P("person", at=[0.4, -5], ry=3.14, anim={"point": 1, "look": 0.2}, seed=6)], focus=[0, 3, -16], dist=16, height=0.5),
   "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "fade", "dur": 0.3},
   "gfx": [kin("THE THUMB TEST", ["THUMB"], at="thumb", color="#ffd23f"), {"t": "chip", "text": "SAME LOW OR HIGH", "at": "covers", "align": "center", "y": 0.3, "bg": "#2a9a4a"}], "sfx": [S("thumb", "pop", -8), S("covers", "ding", -8)]},
  {"line": 8, "scene": "The Moon rises over a quiet town at dusk", "world": "land", "w": DUSKMOON(moon_y=10, r=10),
   "cam": {"type": "pull", "from": 0.9, "to": 1.1}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "ct", "from": 0, "to": 2000, "suffix": "+ YEARS", "label": "STILL DEBATED", "at": "two", "dur": 1.0, "y": 0.2}], "sfx": [S("studied", "thinking", -12), S("argue", "stinger", -6)], "amb": {"name": "crickets", "gain": -22}},
 ]}

if __name__ == "__main__":
    only = sys.argv[1:] or list(PLANS)
    for name in only:
        out = os.path.join(ROOT, "projects", name, "story", "plan.json"); os.makedirs(os.path.dirname(out), exist_ok=True)
        json.dump(PLANS[name], open(out, "w"), indent=1); print("wrote", out)
