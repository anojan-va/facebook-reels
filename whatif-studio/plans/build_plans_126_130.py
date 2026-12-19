#!/usr/bin/env python3
"""Writes story/plan.json for Reels 126-130 (science explainers, What-If 3D Studio, plan-driven shots)."""
import json, os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_plans import kin, S, P, ROOT
from build_plans_106_110 import BOX, MUSIC
from build_plans_111_120 import G, BLUESKY, CLOUD

PLANS = {}
DARK = lambda extra=(), **k: {"kind": "dark", "props": list(extra), "focus": [0, 1.4, 0], "dist": 6, "height": 0.3, **k}

# ---------------------------------------------------------------- 126 LIGHTNING
STORMCL = lambda y=16, show=None: [CLOUD(x, y + dy, z, s, sd, color="#6a7080", op=0.75, **({"show": show} if show else {})) for x, dy, z, s, sd in ((-8, 0, -30, 1.8, 1), (6, 2, -34, 2.0, 2), (0, -1, -26, 1.6, 3), (-14, 1, -40, 1.8, 4), (14, -1, -38, 1.7, 5))]
STORM = lambda extra=(), **k: {"time": "night", "rain": True, "skyCols": ["#10141e", "#1e2432", "#2e3444"], "fogColor": "#262c3a", "hills": 14, "props": STORMCL() + [P("pine", rep={"n": 14, "area": [50, 10]}, at=[0, -30], seed=4, s=1.6)] + list(extra), "focus": [0, 8, -26], "dist": 26, "height": -2, **k}
BOLT = lambda ev, x=0, z=-28, h=15, seed=5, **k: P("bolt", pos=[x, 0, z], o={"h": h, "seed": seed}, show=ev, **k)
PLANS["sci-lightning"] = {"hook": {"top": "WHAT CAUSES", "line": "THUNDER &", "hi": "LIGHTNING?"}, "style": "cosmic",
 "highlight": ["ice", "crash", "static", "negative", "positive", "lightning", "thirty", "five", "explodes", "thunder", "flash", "seconds", "three", "kilometres", "forty"],
 "music": MUSIC("tension", "mystery", "tension", "wonder"),
 "shots": [
  {"line": 0, "scene": "A night storm: a bolt cracks across the sky", "world": "land", "w": STORM([BOLT("b0", seed=3)]),
   "cam": {"type": "push", "from": 1.1, "to": 0.92, "shake": [{"at": "thunder", "amp": 0.4, "dur": 0.5}]}, "events": [{"e": "b0", "at": "thunder", "dur": 0.2}],
   "gfx": [{"t": "flash", "at": "thunder", "dur": 0.35, "color": "#dfe8ff"}], "sfx": [S(0, "rain", -14, 3), S("thunder", "thunder", -4)], "amb": {"name": "rain", "gain": -18}},
  {"line": 1, "scene": "Inside the cloud: ice crystals and water drops collide", "world": "room", "w": DARK([G("#ffffff", 0.45, 0.95, rep={"n": 14, "area": [3, 4]}, at=[-2.6, 0], y=1.4, drive=[1.2, 0], wrap=6, seed=2, twinkle=3), G("#3fa8ff", 0.4, 0.95, rep={"n": 14, "area": [3, 4]}, at=[2.6, 0], y=1.4, drive=[-1.2, 0], wrap=6, seed=3)]),
   "cam": {"type": "orbit", "d": 6, "from": -0.3, "to": 0.3}, "in": {"type": "zoom"},
   "gfx": [kin("ICE + WATER COLLIDE", ["COLLIDE"], at="crash", color="#3fe0ff"), {"t": "glitch", "at": "crash", "dur": 0.2}], "sfx": [S("ice", "glass_break", -14), S("crash", "hit", -8)]},
  {"line": 2, "scene": "Sparks of electric charge build up", "world": "room", "w": DARK([G("#ffe03f", 0.3, 0.95, rep={"n": 40, "area": [5, 4]}, at=[0, 0], y=1.4, seed=6, twinkle=10, show="spark", rnd=True), G("#ffffff", 0.45, 0.9, rep={"n": 14, "area": [4, 4]}, at=[0, 0], y=1.4, seed=2, twinkle=3)]),
   "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "cut"}, "events": [{"e": "spark", "at": "charge", "dur": 1.6}],
   "gfx": [{"t": "chip", "text": "ELECTRIC CHARGE", "at": "charge", "align": "center", "y": 0.16, "bg": "#d0a000"}, {"t": "stamp", "text": "STATIC!", "at": "static", "y": 0.26, "size": 110, "color": "#ffd23f"}], "sfx": [S("charge", "buzz", -12, 0.8), S("static", "glitch", -8)]},
  {"line": 3, "scene": "Negative cloud base above, positive ground below", "world": "land", "w": STORM([G("#3f8aff", 1.2, 0.85, rep={"n": 16, "area": [36, 4]}, at=[0, -30], y=13, seed=4, twinkle=4, show="neg", rnd=True), G("#ff4a3a", 1.0, 0.85, rep={"n": 14, "area": [36, 6]}, at=[0, -24], y=0.6, seed=5, twinkle=4, show="pos", rnd=True)]),
   "cam": {"type": "crane", "from": 1, "to": -1}, "in": {"type": "fade", "dur": 0.3}, "events": [{"e": "neg", "at": "negative", "dur": 1.0}, {"e": "pos", "at": "positive", "dur": 1.0}],
   "gfx": [{"t": "chip", "text": "CLOUD BASE: NEGATIVE −", "at": "negative", "align": "center", "y": 0.16, "bg": "#2a6aff"}, {"t": "chip", "text": "GROUND: POSITIVE +", "at": "positive", "align": "center", "y": 0.78, "bg": "#d0302a"}], "sfx": [S("negative", "blip", -8), S("positive", "blip", -8)]},
  {"line": 4, "scene": "A bolt leaps from cloud to ground", "world": "land", "w": STORM([BOLT("b1", seed=7)]),
   "cam": {"type": "push", "from": 1.0, "to": 0.88, "shake": [{"at": "leaps", "amp": 0.5, "dur": 0.5}]}, "in": {"type": "whip", "dir": 1}, "events": [{"e": "b1", "at": "leaps", "dur": 0.15}],
   "gfx": [{"t": "flash", "at": "leaps", "dur": 0.4, "color": "#e8f0ff"}, kin("LIGHTNING!", ["LIGHTNING!"], at="lightning", color="#bfe0ff")], "sfx": [S("big", "riser", -12, 0.8), S("leaps", "thunder", -4)]},
  {"line": 5, "scene": "Close on the white-hot bolt", "world": "land", "w": STORM([BOLT("b2", z=-20, h=14, seed=9)], focus=[0, 7, -20], dist=14),
   "cam": {"type": "orbit", "d": 14, "from": -0.2, "to": 0.2}, "in": {"type": "flash", "dur": 0.3}, "events": [{"e": "b2", "at": "bolt", "dur": 0.1}],
   "gfx": [{"t": "ct", "from": 0, "to": 30000, "suffix": "°C", "label": "TEMPERATURE OF A BOLT", "at": "thirty", "dur": 1.2, "y": 0.16}, {"t": "chip", "text": "5× HOTTER THAN THE SUN'S SURFACE", "at": "five", "align": "center", "y": 0.27, "bg": "#e0602a"}], "sfx": [S("thirty", "counter", -10), S("five", "impact", -6)]},
  {"line": 6, "scene": "The air blasts outward in a shock wave", "world": "land", "w": STORM([BOLT("b3", seed=11), G("#bfe0ff", 6, 0.4, pos=[0, 7, -28], show="boom", grow=["boom", 4])]),
   "cam": {"type": "pull", "from": 0.9, "to": 1.1, "shake": [{"at": "thunder", "amp": 0.7, "dur": 0.9}]}, "in": {"type": "cut"}, "events": [{"e": "b3", "at": "air", "dur": 0.1}, {"e": "boom", "at": "explodes", "dur": 1.2}],
   "gfx": [kin("AIR EXPLODES OUTWARD", ["EXPLODES"], at="explodes", color="#ff8a1a"), {"t": "stamp", "text": "BOOM!", "at": "thunder", "y": 0.3, "size": 130, "color": "#ffd23f"}], "sfx": [S("explodes", "whoosh", -6), S("thunder", "thunder", -3)]},
  {"line": 7, "scene": "Someone counts the seconds between flash and rumble", "world": "land", "w": STORM([BOLT("b4", x=-6, z=-50, h=18, seed=13), P("person", at=[1.4, 2], ry=3.14, anim={"point": 1}, seed=3)], focus=[0, 4, -16], dist=22, height=0),
   "cam": {"type": "push", "from": 1.05, "to": 0.92}, "in": {"type": "whip", "dir": -1}, "events": [{"e": "b4", "at": "flash", "dur": 0.1}],
   "gfx": [{"t": "flash", "at": "flash", "dur": 0.25, "color": "#e8f0ff"}, {"t": "steps", "items": [{"label": "1", "text": "SEE THE FLASH"}, {"label": "2", "text": "COUNT THE SECONDS"}, {"label": "3", "text": "÷ 3 = KILOMETRES"}], "at": "flash", "every": 1.4, "y": 0.13}], "sfx": [S("flash", "flash", -8), S("count", "clock", -10, 1.6), S("kilometres", "ding", -8)]},
  {"line": 8, "scene": "Planet Earth flickering with storms everywhere", "world": "space", "w": {"earth": False, "props": [P("earth", pos=[0, 2, 0], o={"r": 2.4, "sunDir": [-1, 0.3, 0.5]}), *[G("#dfe8ff", 0.45, 0.95, pos=[round(2.0 * math.cos(i * 2.4) * math.sqrt((i % 7 + 1) / 8), 2), round(2 + 2.0 * math.sin(i * 2.4) * math.sqrt((i % 7 + 1) / 8), 2), 2.3], twinkle=6 + i % 9) for i in range(28)]], "focus": [0, 2, 0], "dist": 12, "height": 0},
   "cam": {"type": "orbit", "d": 12, "from": -0.4, "to": 0.4}, "in": {"type": "zoom"},
   "gfx": [{"t": "ct", "from": 0, "to": 45, "suffix": " / SECOND", "label": "LIGHTNING STRIKES WORLDWIDE", "at": "forty", "dur": 1.0, "y": 0.16}], "sfx": [S("world", "riser", -12, 1), S("second", "stinger", -6)]},
 ]}

# ---------------------------------------------------------------- 127 WRINKLY FINGERS
HAND = lambda wr=False, extra=(), **k: {"kind": "home", "props": [P("hand", at=[0, 0], y=0.2, o={"wrinkle": wr}, name="hand")] + list(extra), "focus": [0, 1.5, 0], "dist": 4.6, "height": 0.2, **k}
WATER = lambda n=24, **k: G("#3fa8ff", 0.35, 0.85, rep={"n": n, "area": [2.4, 0.6]}, at=[0, 0.4], y=0.4, twinkle=3, seed=6, **k)
PLANS["sci-wrinkly-fingers"] = {"hook": {"top": "WHY DO OUR", "line": "FINGERS", "hi": "WRINKLE?"}, "style": "cosmic",
 "highlight": ["sponge", "nervous", "purpose", "five", "shrink", "wrinkles", "damaged", "grip", "tread", "tyre", "faster"],
 "music": MUSIC("playful", "mystery", "wonder", "playful"),
 "shots": [
  {"line": 0, "scene": "A wrinkly, pruney hand rises from the bath", "world": "room", "w": HAND(True, [WATER()]),
   "cam": {"type": "push", "from": 1.1, "to": 0.9}, "gfx": [{"t": "stamp", "text": "PRUNE FINGERS?", "at": "wrinkle", "y": 0.16, "size": 90, "color": "#b07aff"}], "sfx": [S(0, "riser", -12, 1.0), S("wrinkle", "boing", -8)], "amb": {"name": "roomtone", "gain": -24}},
  {"line": 1, "scene": "The myth: water soaking into skin like a sponge", "world": "room", "w": HAND(False, [G("#3fa8ff", 0.35, 0.9, rep={"n": 20, "area": [2.4, 2.4]}, at=[0, 1.6], y=1.4, move=["soak", [0, 0, -1.4]], seed=4)]),
   "cam": {"type": "orbit", "d": 4.6, "from": -0.3, "to": 0.3}, "in": {"type": "whip", "dir": 1}, "events": [{"e": "soak", "at": "soaks", "dur": 1.6}],
   "gfx": [{"t": "chip", "text": "MYTH", "at": "think", "align": "center", "y": 0.16, "bg": "#d0302a"}, kin("SOAKS UP WATER LIKE A SPONGE", ["SPONGE"], at="soaks", color="#3fa8ff", y=0.26)], "sfx": [S("think", "buzz", -12, 0.4), S("sponge", "gulp", -8)]},
  {"line": 2, "scene": "Signals fire along the nerves", "world": "body", "w": {"kind": "neuron", "focus": [3, 0, -1], "dist": 11},
   "cam": {"type": "orbit", "from": -0.3, "to": 0.3, "h": 1.0}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [kin("YOUR NERVOUS SYSTEM", ["NERVOUS"], at="nervous", color="#ffd23f"), {"t": "chip", "text": "ON PURPOSE", "at": "purpose", "align": "center", "y": 0.32, "bg": "#7a4aff"}], "sfx": [S("nervous", "powerup", -8), S("purpose", "ding", -8)]},
  {"line": 3, "scene": "Blood vessels in the fingertips squeeze tight", "world": "room", "w": HAND(False, [WATER()] + [G("#ff3a3a", 0.35, 0.9, pos=[x, y, 0.16], grow=["shrink", 0.35]) for x, y in ((-0.33, 1.65), (-0.11, 1.78), (0.11, 1.74), (0.33, 1.58))], dist=3.6),
   "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "zoom"}, "events": [{"e": "shrink", "at": "shrink", "dur": 1.2}],
   "gfx": [{"t": "ct", "from": 0, "to": 5, "suffix": " MIN", "label": "IN THE WATER", "at": "five", "dur": 0.8, "y": 0.14}, {"t": "chip", "text": "BLOOD VESSELS SHRINK", "at": "shrink", "align": "center", "y": 0.26, "bg": "#d0302a"}], "sfx": [S("five", "clock", -10, 1.0), S("shrink", "slide_down", -6)]},
  {"line": 4, "scene": "The fingertip skin folds into wrinkles", "world": "room", "w": {"kind": "home", "props": [P("hand", at=[0, 0], y=0.2, o={"wrinkle": False}, hide="fold"), P("hand", at=[0, 0], y=0.2, o={"wrinkle": True}, show="fold")], "focus": [0, 1.6, 0], "dist": 3.4, "height": 0.2},
   "cam": {"type": "push", "from": 1.0, "to": 0.88}, "in": {"type": "cut"}, "events": [{"e": "fold", "at": "folds", "dur": 0.4}],
   "gfx": [kin("SKIN FOLDS INTO WRINKLES", ["WRINKLES"], at="folds", color="#b07aff")], "sfx": [S("volume", "slide_down", -10), S("folds", "pop", -6)]},
  {"line": 5, "scene": "Healthy nerves versus damaged nerves", "world": "room", "w": {"kind": "home", "props": [P("hand", at=[-0.85, 0], y=0.2, o={"wrinkle": True}), P("hand", at=[0.85, 0], y=0.2, o={"wrinkle": False}, show="dmg"), G("#ff3a3a", 0.5, 0.9, pos=[0.85, 1.2, 0.3], show="dmg", twinkle=4)], "focus": [0, 1.4, 0], "dist": 7, "height": 0.2},
   "cam": {"type": "orbit", "d": 7, "from": -0.2, "to": 0.2}, "in": {"type": "whip", "dir": -1}, "events": [{"e": "dmg", "at": "damaged", "dur": 0.4}],
   "gfx": [{"t": "chip", "text": "DAMAGED NERVES = NO WRINKLES", "at": "damaged", "align": "center", "y": 0.16, "bg": "#d0302a"}], "sfx": [S("damaged", "dun_dun", -8)]},
  {"line": 6, "scene": "A puzzled person wonders why", "world": "room", "w": {"kind": "home", "props": [P("person", at=[0, 0], ry=0, anim={"think": 1}, seed=6)], "focus": [0, 1.4, 0], "dist": 5, "height": 0.5},
   "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "fade", "dur": 0.3},
   "gfx": [kin("WHY?", ["WHY?"], at="why", color="#ffd23f"), {"t": "stamp", "text": "GRIP!", "at": "grip", "y": 0.3, "size": 130, "color": "#3fe07a"}], "sfx": [S("why", "thinking", -12), S("grip", "impact", -6)]},
  {"line": 7, "scene": "A car's tyres grip a rainy road", "world": "land", "w": {"time": "day", "rain": True, "skyCols": ["#5a6470", "#7a8490", "#9aa4b0"], "fogColor": "#8a94a0", "terrain": False, "ground": "#4a4a52", "props": [P("car", at=[0, 0], ry=1.57, o={"color": "#2a6aff"}), P("tree", rep={"n": 8, "area": [40, 6]}, at=[0, -14], seed=3, s=1.4)], "focus": [0, 0.8, 0], "dist": 8, "height": 0.6},
   "cam": {"type": "slide"}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [kin("LIKE TYRE TREAD", ["TREAD"], at="tread", color="#ffd23f"), {"t": "chip", "text": "CHANNELS WATER AWAY", "at": "channelling", "align": "center", "y": 0.32, "bg": "#2a6aff"}], "sfx": [S("tread", "car_drive", -10), S("channelling", "swish", -8)], "amb": {"name": "rain", "gain": -20}},
  {"line": 8, "scene": "Wet marbles moved by a wrinkly hand", "world": "room", "w": {"kind": "home", "props": [P("table", at=[0, 0.4], o={"r": 1.4, "color": "#8a6a4a"}), G("#3fa8ff", 0.28, 0.95, rep={"n": 8, "area": [1.4, 0.6]}, at=[-0.4, 0.8], y=1.18, seed=3, move=["move", [0.9, 0, 0]]), P("hand", at=[0, 0], y=1.1, s=0.5, o={"wrinkle": True}, rx=-0.4)], "focus": [0, 1.3, 0], "dist": 4, "height": 1.2},
   "cam": {"type": "orbit", "d": 4, "h": 1.2, "from": -0.3, "to": 0.3}, "in": {"type": "zoom"}, "events": [{"e": "move", "at": "moved", "dur": 2.0}],
   "gfx": [{"t": "chip", "text": "WRINKLY FINGERS WON", "at": "faster", "align": "center", "y": 0.16, "bg": "#2a9a4a"}, {"t": "check", "at": "faster", "y": 0.26, "r": 56}], "sfx": [S("marbles", "tick", -10), S("faster", "ding", -6)]},
 ]}

# ---------------------------------------------------------------- 128 FIREFLIES
FF = lambda n=36, area=(24, 10), at=(0, -6), seed=1, ys=(0.6, 3.0), **k: [P("firefly", pos=[round(at[0] + (math.sin(i * 12.9898 + seed) * 43758.5453 % 1 - 0.5) * area[0], 2), round(ys[0] + (math.sin(i * 7.31 + seed) * 9871.3 % 1) * (ys[1] - ys[0]), 2), round(at[1] + (math.sin(i * 3.7 + seed) * 5123.1 % 1 - 0.5) * area[1], 2)], ry=1.57, o={"rate": 0.5 + (i % 5) * 0.12, "phase": (i * 0.37) % 1, "glow": 2.4}, bob=0.15, **k) for i in range(n)]
MEADOW = lambda extra=(), **k: {"time": "night", "skyCols": ["#060a1a", "#0e1830", "#1a2a40"], "fogColor": "#0e1830", "hills": 12, "props": [P("pine", rep={"n": 14, "area": [50, 10]}, at=[0, -26], seed=4, s=1.6), P("tree", rep={"n": 6, "area": [30, 6]}, at=[0, -16], seed=2, s=1.3)] + FF(n=40, area=(14, 8), at=(0, -2)) + list(extra), "focus": [0, 1.6, 0], "dist": 12, "height": 0.4, **k}
BUG = lambda extra=(), s=4, **k: {"kind": "dark", "props": [P("firefly", pos=[0, 1.4, 0], ry=1.57, s=s, o={"steady": k.pop("steady", False), "rate": 0.6, "glow": 1.6}, name="bug")] + list(extra), "focus": [0, 1.4, 0], "dist": 8, "height": 0.4, **k}
PLANS["sci-fireflies"] = {"hook": {"top": "HOW DO", "line": "FIREFLIES", "hi": "GLOW?"}, "style": "cosmic",
 "highlight": ["beetles", "luciferin", "oxygen", "luciferase", "light", "bioluminescence", "efficient", "cold", "pattern", "code", "eat", "love", "traps"],
 "music": MUSIC("wonder", "playful", "mystery", "wonder"),
 "shots": [
  {"line": 0, "scene": "A summer meadow at night, alive with blinking lights", "world": "land", "w": MEADOW(),
   "cam": {"type": "push", "from": 1.1, "to": 0.92}, "sfx": [S(0, "shimmer", -8), S("glow", "angelic", -12)], "amb": {"name": "crickets", "gain": -18}},
  {"line": 1, "scene": "Close-up: it's a beetle!", "world": "room", "w": BUG(steady=False),
   "cam": {"type": "orbit", "d": 8, "from": -0.5, "to": 0.5}, "in": {"type": "zoom"},
   "gfx": [{"t": "chip", "text": "NOT A FLY", "at": "aren't", "align": "center", "y": 0.16, "bg": "#d0302a"}, {"t": "stamp", "text": "A BEETLE!", "at": "beetles", "y": 0.26, "size": 110, "color": "#b8ff3a"}], "sfx": [S("aren't", "record_scratch", -10), S("beetles", "impact", -6)]},
  {"line": 2, "scene": "The glowing tail holds a special chemical", "world": "room", "w": BUG(steady=True, s=3.4, focus=[-0.4, 1.4, 0], dist=8),
   "cam": {"type": "push", "from": 1.05, "to": 0.88}, "in": {"type": "cut"},
   "gfx": [kin("LUCIFERIN", ["LUCIFERIN"], at="luciferin", color="#b8ff3a")], "sfx": [S("tail", "blip", -8), S("luciferin", "shimmer", -6)]},
  {"line": 3, "scene": "Chemicals meet and burst into light", "world": "room", "w": DARK([G("#b8ff3a", 0.9, 0.95, pos=[-2, 1.4, 0], move=["mix", [2, 0, 0]]), G("#3fa8ff", 0.9, 0.95, pos=[2, 1.4, 0], move=["mix", [-2, 0, 0]]), G("#b07aff", 0.9, 0.95, pos=[0, 3.2, 0], move=["mix", [0, -1.8, 0]]), G("#f0ffb0", 2.6, 0.95, pos=[0, 1.4, 0.2], show="burst", pop=True)]),
   "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "fade", "dur": 0.3}, "events": [{"e": "mix", "at": "mixes", "dur": 1.6}, {"e": "burst", "at": "light", "dur": 0.3}],
   "gfx": [{"t": "steps", "items": [{"label": "+", "text": "OXYGEN"}, {"label": "+", "text": "LUCIFERASE"}], "at": "oxygen", "every": 0.9, "y": 0.13}, {"t": "flash", "at": "light", "dur": 0.3, "color": "#e0ffb0"}], "sfx": [S("oxygen", "pop", -8), S("luciferase", "pop", -8), S("light", "powerup", -6)]},
  {"line": 4, "scene": "Glowing jellyfish: nature's living lights", "world": "sea", "w": {"fish": False, "props": [P("jelly", rep={"n": 7, "area": [10, 6]}, at=[0, -2], y=2, seed=3, bob=0.3)], "focus": [0, 2, 0], "dist": 10, "height": 0},
   "cam": {"type": "orbit", "d": 10, "from": -0.3, "to": 0.3}, "in": {"type": "whip", "dir": 1},
   "gfx": [{"t": "stamp", "text": "BIOLUMINESCENCE", "at": "bioluminescence", "y": 0.16, "size": 62, "color": "#3fe0ff"}, {"t": "chip", "text": "LIVING LIGHT", "at": "efficient", "align": "center", "y": 0.25, "bg": "#2a6aff"}], "sfx": [S("bioluminescence", "shimmer", -6), S("efficient", "ding", -8)]},
  {"line": 5, "scene": "A cool, steady glow with almost no heat", "world": "room", "w": BUG(steady=True),
   "cam": {"type": "orbit", "d": 8, "from": 0.3, "to": -0.3}, "in": {"type": "cut"},
   "gfx": [{"t": "bar", "label": "LIGHT", "value": 0.95, "vt": "≈ ALL", "at": "energy", "color": "#b8ff3a", "y": 0.14}, {"t": "bar", "label": "HEAT", "value": 0.04, "vt": "≈ NONE", "at": "cold", "color": "#ff5a3a", "y": 0.22}, {"t": "tint", "color": "#3a9aff", "at": "cold", "a": 0.12}], "sfx": [S("energy", "blip", -8), S("cold", "freeze", -8)]},
  {"line": 6, "scene": "Three species flash three different codes", "world": "room", "w": DARK([P("firefly", pos=[x, 1.4 + dy, 0], ry=1.57, s=2.2, o={"rate": 0.45, "pattern": pat, "glow": 1.4, "color": c}) for x, dy, pat, c in ((-1.8, 0.6, 1, "#b8ff3a"), (0, -0.4, 2, "#ffd23f"), (1.8, 0.4, 3, "#6affc8"))], dist=10),
   "cam": {"type": "push", "from": 1.05, "to": 0.92}, "in": {"type": "zoom"},
   "gfx": [kin("EACH SPECIES HAS A CODE", ["CODE"], at="pattern", color="#ffd23f"), {"t": "chip", "text": "TO FIND A MATE", "at": "mate", "align": "center", "y": 0.34, "bg": "#d04a9a"}], "sfx": [S("pattern", "blip", -8), S("mate", "kiss", -10)]},
  {"line": 7, "scene": "A male flies toward a copycat female's signal", "world": "room", "w": DARK([P("firefly", pos=[0.9, 1.0, 0], ry=-1.57, s=2.6, o={"rate": 0.6, "glow": 1.8, "color": "#ff8a3a"}), P("firefly", pos=[-2.6, 2.4, 0], ry=1.57, s=2, o={"rate": 0.6, "glow": 1.2}, move=["lure", [2.0, -1.0, 0]])], dist=10),
   "cam": {"type": "push", "from": 1.0, "to": 0.88, "shake": [{"at": "eat", "amp": 0.4, "dur": 0.4}]}, "in": {"type": "whip", "dir": -1}, "events": [{"e": "lure", "at": "lure", "dur": 2.0}],
   "gfx": [{"t": "chip", "text": "COPYCAT FLASHES", "at": "copy", "align": "center", "y": 0.16, "bg": "#e0602a"}, {"t": "stamp", "text": "TRAP!", "at": "eat", "y": 0.27, "size": 130, "color": "#ff3b3b"}, {"t": "tint", "color": "#ff1a1a", "at": "eat", "a": 0.16}], "sfx": [S("copy", "sneak", -10), S("eat", "dun_dun", -6)]},
  {"line": 8, "scene": "Pull back over the twinkling summer meadow", "world": "land", "w": MEADOW(),
   "cam": {"type": "pull", "from": 0.85, "to": 1.15}, "in": {"type": "fade", "dur": 0.4},
   "gfx": [kin("LOVE LETTERS... AND TRAPS", ["LOVE", "TRAPS"], at="love", color="#ff7ad0")], "sfx": [S("love", "shimmer", -8), S("traps", "stinger", -6)], "amb": {"name": "crickets", "gain": -18}},
 ]}

# ---------------------------------------------------------------- 129 CATS PURR
CATROOM = lambda extra=(), purr=True, **k: {"kind": "home", "props": [P("cat", at=[0, 0], ry=0.25, o={"purr": purr, "sleepy": k.pop("sleepy", True)}, name="cat")] + list(extra), "focus": [0, 0.7, 0], "dist": 3.2, "height": 0.6, **k}
LARYNX = lambda extra=(), **k: DARK([G("#ff7a9a", 5, 0.2, pos=[0, 1.6, -1.5]), BOX([0.9, 0.12, 0.3], "#ff7a9a", "#7a2030", 0.9, pos=[-0.5, 1.5, 0], rz=0.12, bob=0.03), BOX([0.9, 0.12, 0.3], "#ff7a9a", "#7a2030", 0.9, pos=[0.5, 1.5, 0], rz=-0.12, bob=0.03), BOX([0.25, 3, 0.25], "#d0607a", "#5a1a2a", 0.5, pos=[-1.15, 0, 0]), BOX([0.25, 3, 0.25], "#d0607a", "#5a1a2a", 0.5, pos=[1.15, 0, 0])] + list(extra), focus=[0, 1.6, 0], dist=5, **k)
PLANS["sci-cats-purr"] = {"hook": {"top": "HOW DO", "line": "CATS", "hi": "PURR?"}, "style": "cosmic",
 "highlight": ["nobody", "voice", "hundred", "fifty", "vibrate", "in", "out", "kittens", "okay", "happy", "stressed", "heal", "bones", "itself"],
 "music": MUSIC("playful", "mystery", "wonder", "calm"),
 "shots": [
  {"line": 0, "scene": "A content cat curled on the rug, purring", "world": "room", "w": CATROOM(),
   "cam": {"type": "push", "from": 1.1, "to": 0.9}, "gfx": [{"t": "stamp", "text": "PURRR...", "at": "purr", "y": 0.18, "size": 110, "color": "#ffb04a"}], "sfx": [S(0, "riser", -12, 1.0), S("purr", "snore", -10)], "amb": {"name": "roomtone", "gain": -24}},
  {"line": 1, "scene": "A big question mark over the cat", "world": "room", "w": CATROOM([P("bubble", at=[0.2, 0], y=1.9, o={"text": "?", "w": 0.9}, show="q", pop=True)], purr=False, sleepy=False, dist=3.6),
   "cam": {"type": "orbit", "d": 3.6, "from": -0.3, "to": 0.3}, "in": {"type": "whip", "dir": 1}, "events": [{"e": "q", "at": "nobody", "dur": 0.4}],
   "gfx": [kin("A LONG MYSTERY", ["MYSTERY"], at="nobody", color="#b07aff")], "sfx": [S("nobody", "thinking", -10), S("sound", "pop", -8)]},
  {"line": 2, "scene": "Inside the voice box: muscles twitching fast", "world": "room", "w": LARYNX(),
   "cam": {"type": "push", "from": 1.05, "to": 0.9, "shake": [{"at": "twitch", "amp": 0.15, "dur": 1.5}]}, "in": {"type": "zoom"},
   "gfx": [{"t": "chip", "text": "THE VOICE BOX", "at": "voice", "align": "center", "y": 0.14, "bg": "#d04a7a"}, {"t": "ct", "from": 0, "to": 150, "suffix": "× / SEC", "label": "MUSCLE TWITCHES", "at": "hundred", "dur": 1.0, "y": 0.22}], "sfx": [S("voice", "blip", -8), S("twitch", "buzz", -12, 1.0), S("second", "ding", -8)]},
  {"line": 3, "scene": "The vocal folds flutter and the air vibrates", "world": "room", "w": LARYNX([G("#ffffff", 0.35, 0.8, rep={"n": 10, "area": [0.4, 0.2]}, at=[0, 0], y=0.2, move=["air", [0, 3.4, 0]], seed=3, twinkle=14)]),
   "cam": {"type": "orbit", "d": 5, "from": -0.3, "to": 0.3}, "in": {"type": "cut"}, "events": [{"e": "air", "at": "air", "dur": 1.8}],
   "gfx": [kin("THE AIR VIBRATES", ["VIBRATES"], at="vibrate", color="#ff9ab0")], "sfx": [S("opens", "swish", -10), S("vibrate", "hum", -10, 0.8)]},
  {"line": 4, "scene": "The cat breathes in and out, purring all the while", "world": "room", "w": CATROOM(dist=2.8),
   "cam": {"type": "push", "from": 1.0, "to": 0.9}, "in": {"type": "fade", "dur": 0.3},
   "gfx": [{"t": "steps", "items": [{"label": "↓", "text": "BREATHE IN: PURR"}, {"label": "↑", "text": "BREATHE OUT: PURR"}], "at": "in", "every": 0.8, "y": 0.13}, {"t": "chip", "text": "NON-STOP", "at": "stops", "align": "center", "y": 0.3, "bg": "#2a9a4a"}], "sfx": [S("in", "slide_up", -10), S("out", "slide_down", -10), S("stops", "ding", -8)]},
  {"line": 5, "scene": "A mother cat with her tiny kittens", "world": "room", "w": CATROOM([P("cat", pos=[x, 0, 0.9 + z], ry=ry, s=0.45, o={"purr": True, "color": c, "sleepy": False}) for x, z, ry, c in ((-0.6, 0.1, 0.6, "#e08a3a"), (0.1, 0.35, 0.1, "#5a5a60"), (0.7, 0.05, -0.5, "#f0e0c8"))], dist=3.8),
   "cam": {"type": "orbit", "d": 3.8, "from": -0.3, "to": 0.3}, "in": {"type": "zoom"},
   "gfx": [{"t": "chip", "text": "JUST DAYS OLD", "at": "days", "align": "center", "y": 0.16, "bg": "#d04a9a"}, kin("\"I'M OKAY, MUM!\"", ["OKAY,"], at="okay", color="#ffd23f", y=0.26)], "sfx": [S("kittens", "pop", -8), S("okay", "angelic", -12)]},
  {"line": 6, "scene": "A worried cat purrs in a dim, cold room", "world": "room", "w": CATROOM(kind="dark", purr=True, sleepy=False),
   "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "whip", "dir": -1},
   "gfx": [{"t": "stamp", "text": "NOT ALWAYS HAPPY", "at": "happy", "y": 0.14, "size": 70, "color": "#ff8a1a"}, {"t": "steps", "items": [{"label": "!", "text": "STRESSED"}, {"label": "!", "text": "SICK"}, {"label": "!", "text": "HURT"}], "at": "stressed", "every": 0.45, "y": 0.22}, {"t": "tint", "color": "#2a4aff", "at": "stressed", "a": 0.14}], "sfx": [S("happy", "record_scratch", -10), S("stressed", "heartbeat", -10, 1.6)]},
  {"line": 7, "scene": "Low hum waves ripple through a glowing bone", "world": "room", "w": DARK([BOX([0.35, 2.6, 0.35], "#f4f0e8", "#8a8a80", 0.6, pos=[0, 0.1, 0], name="bone"), G("#ffffff", 0.9, 0.9, pos=[0, 2.75, 0]), G("#ffffff", 0.9, 0.9, pos=[0, 0.1, 0])] + [G("#ffb04a", 1.0 + i * 0.9, 0.25, pos=[0, 1.4, -0.2], twinkle=2 + i) for i in range(4)], dist=6),
   "cam": {"type": "orbit", "d": 6, "from": -0.3, "to": 0.3}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "chip", "text": "SOME SCIENTISTS THINK", "at": "scientists", "align": "center", "y": 0.14, "bg": "#7a4aff"}, kin("IT MAY HELP HEAL BONES", ["HEAL"], at="heal", color="#ffb04a", y=0.24)], "sfx": [S("hum", "hum", -10, 1.0), S("heal", "powerup", -8)]},
  {"line": 8, "scene": "The cat snoozes cosily on a soft bed", "world": "room", "w": {"kind": "bedroom", "props": [P("bed", at=[0, 0], ry=0), P("cat", pos=[0, 0.55, 0.3], ry=0.4, s=0.8, o={"purr": True, "sleepy": True})], "focus": [0, 1.0, 0.3], "dist": 3.6, "height": 1.2},
   "cam": {"type": "pull", "from": 0.9, "to": 1.1}, "in": {"type": "fade", "dur": 0.3},
   "gfx": [kin("A CAT LOOKING AFTER ITSELF", ["ITSELF"], at="looking", color="#ff7ad0"), {"t": "check", "at": "itself", "y": 0.74, "r": 56}], "sfx": [S("cosy", "snore", -12), S("itself", "ding", -8)]},
 ]}

# ---------------------------------------------------------------- 130 BEES HONEY
FLOWERS = lambda n=24, area=(14, 6), at=(0, -3), seed=4: [P("flower", pos=[round(at[0] + ((i * 0.618) % 1 - 0.5) * area[0], 2), 0, round(at[1] + ((i * 0.377) % 1 - 0.5) * area[1], 2)], o={"color": ["#ff6aa8", "#ffd23f", "#b07aff", "#ff8a3a", "#ffffff"][i % 5], "h": 0.8 + (i % 3) * 0.25, "seed": i}) for i in range(n)]
GARDEN = lambda extra=(), **k: {"time": "day", **BLUESKY, "hills": 12, "props": FLOWERS() + [P("tree", rep={"n": 8, "area": [40, 8]}, at=[0, -20], seed=3, s=1.5)] + list(extra), "focus": [0, 1.2, 0], "dist": 6, "height": 0.4, **k}
BEE = lambda pos, s=1.0, ry=1.57, **k: P("bee", pos=list(pos), ry=ry, s=s, bob=0.08, **k)
PLANS["sci-bees-honey"] = {"hook": {"top": "HOW DO", "line": "BEES MAKE", "hi": "HONEY?"}, "style": "cosmic",
 "highlight": ["flower", "nectar", "tongues", "honey", "stomach", "mouth", "enzymes", "germs", "fan", "dry", "seal", "wax", "twelfth", "teaspoon", "spoils", "edible"],
 "music": MUSIC("playful", "wonder", "playful", "wonder"),
 "shots": [
  {"line": 0, "scene": "A bee buzzes over a flower garden", "world": "land", "w": GARDEN([BEE([-2, 1.6, 0], s=1.4, drive=[1.0, 0], wrap=6)]),
   "cam": {"type": "push", "from": 1.1, "to": 0.92}, "sfx": [S(0, "buzz", -12, 2.0), S("honey", "shimmer", -8)], "amb": {"name": "wind", "gain": -26}},
  {"line": 1, "scene": "The bee lands on a flower and sips nectar", "world": "land", "w": GARDEN([P("flower", pos=[0, 0, 1], s=2.0, o={"color": "#ff6aa8", "h": 0.9}), BEE([0, 2.35, 1.2], s=1.0)], focus=[0, 2.0, 1], dist=3.4),
   "cam": {"type": "orbit", "d": 3.4, "from": -0.4, "to": 0.4}, "in": {"type": "zoom"},
   "gfx": [kin("SWEET NECTAR", ["NECTAR"], at="nectar", color="#ffd23f"), {"t": "chip", "text": "LONG TONGUE", "at": "tongues", "align": "center", "y": 0.32, "bg": "#d0a000"}], "sfx": [S("flower", "pop", -8), S("nectar", "gulp", -8)]},
  {"line": 2, "scene": "Inside the bee: a glowing honey stomach", "world": "room", "w": DARK([BEE([0, 1.4, 0], s=4, name="bee"), G("#ffb020", 1.6, 0.8, pos=[0, 1.4, 0.8], twinkle=2, name="crop")], dist=6),
   "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "cut"},
   "gfx": [{"t": "call", "anchor": "crop", "text": "HONEY STOMACH", "at": "honey", "dx": 120, "dy": -300}, {"t": "chip", "text": "SEPARATE FROM ITS FOOD STOMACH", "at": "separate", "align": "center", "y": 0.78, "bg": "#d0a000"}], "sfx": [S("honey", "ding", -8), S("separate", "blip", -8)]},
  {"line": 3, "scene": "Bees pass nectar mouth to mouth in the hive", "world": "room", "w": DARK([P("comb", pos=[0, 1.6, -1.6], o={"fill": 0.3}), BEE([-1.3, 1.4, 0.6], s=1.4, ry=1.57), BEE([1.3, 1.4, 0.6], s=1.4, ry=-1.57), G("#ffb020", 0.5, 0.95, pos=[-0.5, 1.45, 0.6], move=["pass", [1.0, 0, 0]])], dist=7),
   "cam": {"type": "orbit", "d": 7, "from": -0.3, "to": 0.3}, "in": {"type": "whip", "dir": 1}, "events": [{"e": "pass", "at": "pass", "dur": 1.4}],
   "gfx": [{"t": "chip", "text": "BACK AT THE HIVE", "at": "hive", "align": "center", "y": 0.14, "bg": "#d0a000"}, kin("MOUTH TO MOUTH", ["MOUTH"], at="mouth", color="#ffd23f", y=0.24)], "sfx": [S("hive", "buzz", -12, 1.4), S("mouth", "kiss", -10)]},
  {"line": 4, "scene": "Enzymes snip big sugars into small ones", "world": "room", "w": DARK([G("#ffd23f", 1.4, 0.95, pos=[x, 1.4 + y, 0], hide="split") for x, y in ((-1.2, 0.6), (1.0, 0.2), (0, -0.7))] + [G("#ffb020", 0.6, 0.95, rep={"n": 14, "area": [3.6, 2.6]}, at=[0, 0], y=1.4, seed=5, show="split", rnd=True, twinkle=3), G("#7affb0", 0.35, 0.95, rep={"n": 8, "area": [4, 3]}, at=[0, 0], y=1.4, seed=8, twinkle=6)]),
   "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "zoom"}, "events": [{"e": "split", "at": "break", "dur": 0.8}],
   "gfx": [{"t": "chip", "text": "ENZYMES", "at": "enzymes", "align": "center", "y": 0.14, "bg": "#2a9a4a"}, kin("NO GERMS ALLOWED", ["GERMS"], at="germs", color="#3fe07a", y=0.24)], "sfx": [S("enzymes", "powerup", -8), S("break", "glass_break", -14), S("germs", "ding", -8)]},
  {"line": 5, "scene": "Bees fan the honeycomb with their wings", "world": "room", "w": DARK([P("comb", pos=[0, 1.0, -0.6], o={"fill": 0.8}), BEE([-0.9, 2.6, 0.6], s=1.3, ry=0, o={"flap": 90}), BEE([0.9, 2.0, 0.6], s=1.3, ry=0), BEE([0, 0.4, 0.6], s=1.3, ry=0)], focus=[0, 1.3, 0], dist=6.5),
   "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "cut"},
   "gfx": [{"t": "chip", "text": "INTO WAX CELLS", "at": "wax", "align": "center", "y": 0.14, "bg": "#d0a000"}, kin("FAN IT DRY", ["DRY"], at="fan", color="#ffd23f", y=0.24)], "sfx": [S("wax", "pop", -8), S("fan", "wind", -10, 1.6)]},
  {"line": 6, "scene": "Finished cells sealed with wax caps", "world": "room", "w": DARK([P("comb", pos=[0, 1.4, 0], o={"fill": 0.8}, hide="cap"), P("comb", pos=[0, 1.4, 0], o={"fill": 0.8, "capped": True}, show="cap")], focus=[0, 1.4, 0], dist=5.5),
   "cam": {"type": "orbit", "d": 5.5, "from": -0.3, "to": 0.3}, "in": {"type": "fade", "dur": 0.3}, "events": [{"e": "cap", "at": "seal", "dur": 0.4}],
   "gfx": [{"t": "stamp", "text": "SEALED!", "at": "seal", "y": 0.16, "size": 120, "color": "#ffd23f"}], "sfx": [S("thick", "slide_down", -10), S("seal", "impact", -6)]},
  {"line": 7, "scene": "One tiny worker bee and her lifetime's work", "world": "room", "w": DARK([BEE([0, 1.6, 0], s=2.5), G("#ffb020", 0.5, 0.95, pos=[0, 0.4, 0.6], show="drop", pop=True)], dist=5),
   "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "whip", "dir": -1}, "events": [{"e": "drop", "at": "twelfth", "dur": 0.4}],
   "gfx": [{"t": "stamp", "text": "1/12 TEASPOON", "at": "twelfth", "y": 0.16, "size": 90, "color": "#ffd23f"}, {"t": "chip", "text": "IN HER WHOLE LIFE", "at": "whole", "align": "center", "y": 0.26, "bg": "#d04a9a"}], "sfx": [S("single", "blip", -8), S("twelfth", "pop", -6), S("life", "sad_trombone", -14)]},
  {"line": 8, "scene": "Ancient pyramids in the golden desert", "world": "land", "w": {"time": "golden", "terrain": False, "ground": "#d8b46a", "skyCols": ["#e08a3a", "#f0b060", "#f8d8a0"], "fogColor": "#f0c890", "props": [P("tent", pos=[0, 0, -30], o={"r": 14, "h": 13, "color": "#d8a85a"}), P("tent", pos=[-22, 0, -50], o={"r": 10, "h": 9, "color": "#c8984a"}), P("tent", pos=[20, 0, -44], o={"r": 8, "h": 7, "color": "#c8984a"}), G("#ffb020", 1.6, 0.9, pos=[0, 1.2, -8], show="pot", pop=True)], "focus": [0, 5, -30], "dist": 42, "height": 0.2},
   "cam": {"type": "push", "from": 1.1, "to": 0.9}, "in": {"type": "flash", "dur": 0.3}, "events": [{"e": "pot", "at": "pots", "dur": 0.4}],
   "gfx": [{"t": "chip", "text": "ANCIENT EGYPT", "at": "egyptian", "align": "center", "y": 0.14, "bg": "#d0a000"}, kin("STILL EDIBLE!", ["EDIBLE!"], at="edible", color="#ffd23f", y=0.24)], "sfx": [S("spoils", "stinger", -10), S("edible", "angelic", -8)], "amb": {"name": "wind", "gain": -22}},
 ]}

if __name__ == "__main__":
    only = sys.argv[1:] or list(PLANS)
    for name in only:
        out = os.path.join(ROOT, "projects", name, "story", "plan.json"); os.makedirs(os.path.dirname(out), exist_ok=True)
        json.dump(PLANS[name], open(out, "w"), indent=1); print("wrote", out)
