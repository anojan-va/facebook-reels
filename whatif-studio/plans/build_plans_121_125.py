#!/usr/bin/env python3
"""Writes story/plan.json for Reels 121-125 (science explainers, What-If 3D Studio, plan-driven shots)."""
import json, os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_plans import kin, S, P, crowd, ROOT
from build_plans_106_110 import FACE, BOX, MUSIC
from build_plans_111_120 import G, MOONP, BLUESKY, CLOUD

PLANS = {}
HOT = lambda extra=(), **k: {"time": "golden", "hills": 12, "props": [P("sun", pos=[8, 22, -80], o={"r": 7}), P("tree", rep={"n": 8, "area": [50, 10]}, at=[0, -28], seed=4, s=1.5)] + list(extra), "focus": [0, 1.6, 0], "dist": 6, "height": 0.5, **k}
SKINW = lambda extra=(), **k: {"time": "day", "terrain": False, "ground": "#eab496", "skyCols": ["#f0c0a0", "#e8b090", "#e8b090"], "fogColor": "#e8b090", "props": [BOX([0.3, 0.06, 0.3], "#c88a70", rep={"n": 40, "area": [9, 9]}, at=[0, 0], y=0.02, seed=8)] + list(extra), "focus": [0, 0.3, 0], "dist": 5.5, "height": 5.5, **k}
DROPS = lambda show="sweat", **k: G("#8ad0ff", 0.45, 0.95, rep={"n": 40, "area": [9, 9]}, at=[0, 0], y=0.25, seed=8, show=show, rnd=True, **k)

# ---------------------------------------------------------------- 121 SWEAT
PLANS["sci-sweat"] = {"hook": {"top": "WHY DO", "line": "WE", "hi": "SWEAT?"}, "style": "cosmic",
 "highlight": ["thirty", "hot", "glands", "million", "salty", "evaporates", "cools", "humid", "sticky", "litre", "smell", "bacteria"],
 "music": MUSIC("playful", "wonder", "tension", "playful"),
 "shots": [
  {"line": 0, "scene": "A runner under the blazing sun, glowing with heat", "world": "land", "w": HOT([P("person", at=[0, 0], ry=0.3, anim={"run": 1, "walk": 1}, seed=7)]),
   "cam": {"type": "push", "from": 1.1, "to": 0.9}, "gfx": [{"t": "tint", "color": "#ff7a1a", "at": 0.1, "a": 0.16}], "sfx": [S(0, "riser", -12, 1.2), S("sweat", "shimmer", -6)], "amb": {"name": "wind", "gain": -26}},
  {"line": 1, "scene": "Body temperature gauge holds at thirty-seven", "world": "land", "w": HOT([P("person", at=[0, 0], ry=0, seed=7)], dist=5),
   "cam": {"type": "orbit", "d": 5, "from": -0.3, "to": 0.3}, "in": {"type": "whip", "dir": 1},
   "gfx": [{"t": "ct", "from": 0, "to": 37, "suffix": "°C", "label": "YOUR IDEAL BODY TEMPERATURE", "at": "thirty", "dur": 1.0, "y": 0.18}], "sfx": [S("thirty", "counter", -10), S("celsius", "ding", -8)]},
  {"line": 2, "scene": "The brain fires a signal: cool down!", "world": "body", "w": {"kind": "neuron", "focus": [3, 0, -1], "dist": 11},
   "cam": {"type": "orbit", "from": -0.3, "to": 0.3, "h": 1.0}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "tint", "color": "#ff3010", "at": "hot", "a": 0.18}, kin("SWEAT GLANDS ON", ["ON"], at="switches", color="#ffd23f")], "sfx": [S("hot", "dun_dun", -10), S("switches", "powerup", -6)]},
  {"line": 3, "scene": "Skin close-up dotted with countless pores", "world": "land", "w": SKINW([G("#ffb08a", 0.45, 0.9, rep={"n": 40, "area": [9, 9]}, at=[0, 0], y=0.1, seed=8, twinkle=2)]),
   "cam": {"type": "push", "from": 1.1, "to": 0.9}, "in": {"type": "zoom"},
   "gfx": [{"t": "stamp", "text": "2–4 MILLION", "at": "two", "y": 0.18, "size": 110, "color": "#ffd23f"}, {"t": "chip", "text": "SWEAT GLANDS", "at": "million", "align": "center", "y": 0.28, "bg": "#e0602a"}], "sfx": [S("two", "counter", -10), S("million", "impact", -8)]},
  {"line": 4, "scene": "Beads of sweat well up from every pore", "world": "land", "w": SKINW([DROPS("sweat")]),
   "cam": {"type": "push", "from": 1.0, "to": 0.88}, "in": {"type": "cut"}, "events": [{"e": "sweat", "at": "push", "dur": 1.6}],
   "gfx": [kin("SALTY WATER", ["SALTY"], at="salty", color="#3fe0ff")], "sfx": [S("push", "pop", -8), S("salty", "blip", -8)]},
  {"line": 5, "scene": "Sweat drops lift off as steam, carrying heat away", "world": "land", "w": SKINW([G("#8ad0ff", 0.45, 0.95, rep={"n": 40, "area": [9, 9]}, at=[0, 0], y=0.25, seed=8, hide="evap", rnd=True), G("#ffffff", 1.1, 0.6, rep={"n": 40, "area": [9, 9]}, at=[0, 0], y=0.3, seed=8, show="evap", rnd=True, move=["evap", [0, 4, 0]])]),
   "cam": {"type": "pull", "from": 0.95, "to": 1.1}, "in": {"type": "fade", "dur": 0.3}, "events": [{"e": "evap", "at": "evaporates", "dur": 2.4}],
   "gfx": [kin("EVAPORATES = COOLS YOU", ["COOLS"], at="evaporates", color="#3fe0ff"), {"t": "tint", "color": "#3a9aff", "at": "cools", "a": 0.14}], "sfx": [S("evaporates", "swish", -6), S("cools", "freeze", -8)]},
  {"line": 6, "scene": "A muggy, hazy day: sweat just sits on the skin", "world": "land", "w": {"time": "day", "skyCols": ["#9aa4a0", "#b8c0b0", "#d0d4c0"], "fogColor": "#c8ccb8", "fog": [10, 120], "hills": 12, "props": [P("person", at=[0, 0], ry=0, anim={"shiver": 0.3}, seed=7), P("tree", rep={"n": 8, "area": [40, 10]}, at=[0, -20], seed=4, s=1.4)], "focus": [0, 1.6, 0], "dist": 6, "height": 0.4},
   "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "whip", "dir": -1},
   "gfx": [{"t": "chip", "text": "HUMID AIR", "at": "humid", "align": "center", "y": 0.16, "bg": "#2a9a8a"}, {"t": "stamp", "text": "STICKY!", "at": "sticky", "y": 0.27, "size": 100, "color": "#ff8a1a"}], "sfx": [S("humid", "hum", -12, 0.8), S("sticky", "boing", -8)]},
  {"line": 7, "scene": "Hard training in the heat", "world": "land", "w": HOT([P("person", at=[0, 0], ry=1.57, anim={"run": 1, "walk": 1}, seed=7)], dist=6),
   "cam": {"type": "slide"}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "ct", "from": 0, "to": 1, "suffix": "+ LITRE / HOUR", "label": "SWEAT LOST", "at": "litre", "dur": 0.6, "y": 0.18}], "sfx": [S("exercise", "footstep", -10), S("litre", "impact", -6)]},
  {"line": 8, "scene": "Tiny green bacteria swarm on the skin", "world": "land", "w": SKINW([G("#7aff6a", 0.3, 0.9, rep={"n": 60, "area": [9, 9]}, at=[0, 0], y=0.2, seed=3, twinkle=4, show="bac", rnd=True)]),
   "cam": {"type": "orbit", "d": 5.5, "h": 5.5, "from": -0.3, "to": 0.3}, "in": {"type": "zoom"}, "events": [{"e": "bac", "at": "odour", "dur": 1.4}],
   "gfx": [{"t": "chip", "text": "FRESH SWEAT: NO SMELL", "at": "smell", "align": "center", "y": 0.16, "bg": "#2a9a4a"}, kin("IT'S THE BACTERIA", ["BACTERIA"], at="bacteria", color="#7aff6a", y=0.26)], "sfx": [S("smell", "pop", -8), S("bacteria", "dun_dun", -8)]},
 ]}

# ---------------------------------------------------------------- 122 TREES DRINK
BIG = lambda extra=(), **k: {"time": "day", **BLUESKY, "hills": 12, "props": [P("tree", at=[0, 0], s=2.4, o={"color": "#4ac04a"}, name="tree"), P("tree", rep={"n": 10, "area": [50, 10]}, at=[0, -26], seed=3, s=1.5)] + list(extra), "focus": [0, 3.5, 0], "dist": 14, "height": 0.5, **k}
UP = lambda ev="up", n=10, y0=0.2, dy=3.0, col="#3fa8ff", **k: [G(col, 0.5, 0.95, pos=[0, round(y0 + i * 0.35, 2), 1.05], move=[ev, [0, dy, 0]], **k) for i in range(n)]
PLANS["sci-trees-drink"] = {"hook": {"top": "HOW DO", "line": "TREES DRINK", "hi": "WATER?"}, "style": "cosmic",
 "highlight": ["heart", "pump", "roots", "soil", "xylem", "pores", "evaporates", "pulls", "cling", "chain", "hundreds", "litres", "hundred", "metres"],
 "music": MUSIC("wonder", "calm", "playful", "wonder"),
 "shots": [
  {"line": 0, "scene": "A huge green tree under a blue sky", "world": "land", "w": BIG(),
   "cam": {"type": "crane", "from": 0, "to": 3}, "sfx": [S(0, "riser", -12, 1.4), S("water", "shimmer", -6)], "amb": {"name": "wind", "gain": -24}},
  {"line": 1, "scene": "Water rises mysteriously up to the highest leaves", "world": "land", "w": BIG([*UP("up")]),
   "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "whip", "dir": 1}, "events": [{"e": "up", "at": "lift", "dur": 2.4}],
   "gfx": [{"t": "steps", "items": [{"label": "✕", "text": "NO HEART"}, {"label": "✕", "text": "NO PUMP"}], "at": "heart", "every": 0.6, "y": 0.14}], "sfx": [S("heart", "blip", -8), S("pump", "blip", -8), S("lift", "slide_up", -8)]},
  {"line": 2, "scene": "Roots soak water from the dark soil", "world": "room", "w": {"kind": "dark", "props": [BOX([10, 4, 0.5], "#4a2e1a", pos=[0, 0.8, -2.5]), BOX([0.12, 1.6, 0.12], "#c8a070", rep={"n": 10, "area": [5, 0.4]}, at=[0, 0.4], y=0.4, rz=0.3, seed=2), G("#3fa8ff", 0.35, 0.95, rep={"n": 30, "area": [6, 0.5]}, at=[0, 1.2], y=0.2, move=["soak", [0, 1.0, 0]], seed=5, twinkle=2)], "focus": [0, 0.8, 0], "dist": 6, "height": 0.4},
   "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "zoom"}, "events": [{"e": "soak", "at": "soak", "dur": 1.6}],
   "gfx": [{"t": "chip", "text": "UNDERGROUND", "at": "underground", "align": "center", "y": 0.16, "bg": "#7a4a2a"}, kin("ROOTS SOAK IT UP", ["ROOTS"], at="roots", color="#3fa8ff", y=0.26)], "sfx": [S("underground", "slide_down", -8), S("soak", "swish", -8)]},
  {"line": 3, "scene": "Inside the trunk, water climbs thin tubes", "world": "room", "w": {"kind": "dark", "props": [BOX([0.18, 6, 0.18], "#8a5a3a", "#3a2010", 0.4, rep={"n": 6, "area": [1.6, 0.4]}, at=[0, 0], y=2.0, seed=3)] + [G("#3fa8ff", 0.3, 0.95, rep={"n": 8, "area": [1.6, 0.4]}, at=[0, 0.2], y=-0.8, move=["climb", [0, 5.5, 0]], seed=3 + k) for k in range(3)], "focus": [0, 2, 0], "dist": 6.5, "height": 0},
   "cam": {"type": "crane", "from": -1, "to": 1}, "in": {"type": "cut"}, "events": [{"e": "climb", "at": "travels", "dur": 3.0}],
   "gfx": [{"t": "stamp", "text": "XYLEM", "at": "xylem", "y": 0.2, "size": 110, "color": "#3fe07a"}], "sfx": [S("travels", "slide_up", -8), S("xylem", "ding", -8)]},
  {"line": 4, "scene": "A giant leaf covered in tiny pores", "world": "room", "w": {"kind": "dark", "props": [BOX([3.6, 0.06, 2.2], "#3aa83a", "#0a3a0a", 0.6, pos=[0, 1.6, 0], rx=1.3), G("#bfffc0", 0.18, 0.9, rep={"n": 36, "area": [3.2, 1.0]}, at=[0, 0.2], y=1.7, seed=6, twinkle=3)], "focus": [0, 1.6, 0], "dist": 5, "height": 0},
   "cam": {"type": "push", "from": 1.05, "to": 0.88}, "in": {"type": "fade", "dur": 0.3},
   "gfx": [kin("TINY PORES", ["PORES"], at="pores", color="#3fe07a")], "sfx": [S("leaves", "whoosh", -10), S("pores", "pop", -8)]},
  {"line": 5, "scene": "Vapour escapes the leaf, pulling water up behind it", "world": "room", "w": {"kind": "dark", "props": [BOX([3.6, 0.06, 2.2], "#3aa83a", "#0a3a0a", 0.6, pos=[0, 1.6, 0], rx=0.9), G("#ffffff", 0.4, 0.5, rep={"n": 30, "area": [3.2, 1.0]}, at=[0, 0.2], y=1.9, move=["vap", [0, 1.4, 0.4]], seed=6), G("#3fa8ff", 0.3, 0.95, rep={"n": 10, "area": [0.2, 0.2]}, at=[0, 0], y=-1.6, move=["vap", [0, 3.0, 0]], seed=2)], "focus": [0, 2.2, 0], "dist": 8, "height": 0},
   "cam": {"type": "pull", "from": 0.9, "to": 1.1}, "in": {"type": "cut"}, "events": [{"e": "vap", "at": "evaporates", "dur": 2.4}],
   "gfx": [kin("IT PULLS THE WATER UP", ["PULLS"], at="pulls", color="#3fa8ff")], "sfx": [S("evaporates", "swish", -8), S("pulls", "slide_up", -6)]},
  {"line": 6, "scene": "Water molecules linked in a rising chain", "world": "room", "w": {"kind": "dark", "props": [G("#3fa8ff", 0.5, 0.95, pos=[round(0.25 * math.sin(i * 0.9), 2), -1 + i * 0.4, 0], move=["chain", [0, 1.6, 0]]) for i in range(12)], "focus": [0, 1.4, 0], "dist": 7, "height": 0},
   "cam": {"type": "orbit", "d": 7, "from": -0.4, "to": 0.4}, "in": {"type": "zoom"}, "events": [{"e": "chain", "at": "rise", "dur": 2.0}],
   "gfx": [kin("AN UNBROKEN CHAIN", ["CHAIN"], at="unbroken", color="#ffd23f"), {"t": "chip", "text": "MOLECULES CLING TOGETHER", "at": "cling", "align": "center", "y": 0.16, "bg": "#2a6aff"}], "sfx": [S("cling", "blip", -8), S("chain", "ding", -8)]},
  {"line": 7, "scene": "The big tree drinks all day long", "world": "land", "w": BIG([*UP("up2")], time="golden"),
   "cam": {"type": "orbit", "d": 14, "from": -0.3, "to": 0.3}, "in": {"type": "fade", "dur": 0.3}, "events": [{"e": "up2", "at": "large", "dur": 3.0}],
   "gfx": [{"t": "stamp", "text": "HUNDREDS OF LITRES", "at": "hundreds", "y": 0.18, "size": 76, "color": "#3fe0ff"}, {"t": "chip", "text": "IN A SINGLE DAY", "at": "single", "align": "center", "y": 0.27, "bg": "#2a6aff"}], "sfx": [S("hundreds", "impact", -8), S("day", "ding", -8)]},
  {"line": 8, "scene": "Looking up the towering trunks of giant pines", "world": "land", "w": {"time": "day", **BLUESKY, "hills": 10, "props": [P("pine", rep={"n": 7, "area": [22, 8]}, at=[0, -24], seed=5, s=5.5), P("person", at=[0, -6], ry=3.14, anim={"look": 0.6}, seed=4, s=1.4)], "focus": [0, 9, -20], "dist": 30, "height": -3},
   "cam": {"type": "crane", "from": -1, "to": 3}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "ct", "from": 0, "to": 100, "suffix": "+ METRES", "label": "TALLEST TREES ON EARTH", "at": "hundred", "dur": 1.0, "y": 0.18}], "sfx": [S("tallest", "whoosh", -8), S("metres", "stinger", -6)]},
 ]}

# ---------------------------------------------------------------- 123 DIZZY
def RING(axis, r=1.0, n=22, col="#7ad8ff", c=(0, 1.6, 0), **k):
    out = []
    for i in range(n):
        a = 2 * math.pi * i / n; u, v = r * math.cos(a), r * math.sin(a)
        p = {"xy": (u, v, 0), "xz": (u, 0, v), "yz": (0, u, v)}[axis]
        out.append(G(col, 0.35, 0.9, pos=[round(c[0] + p[0], 2), round(c[1] + p[1], 2), round(c[2] + p[2], 2)], twinkle=k.get("tw", 2)))
    return out
LOOPS = lambda extra=(), **k: {"kind": "dark", "props": RING("xy", c=(-0.6, 1.8, 0)) + RING("xz", c=(0.6, 1.4, 0), col="#a07aff") + RING("yz", c=(0, 2.4, -0.4), col="#7affb0") + list(extra), "focus": [0, 1.8, 0], "dist": 7, "height": 0.5, **k}
SPIN = lambda spin=1, extra=(), **k: {"kind": "home", "props": [P("person", at=[0, 0], ry=0, anim={"spin": spin} if spin else {"shiver": 1}, seed=2)] + list(extra), "focus": [0, 1.2, 0], "dist": 5.6, "height": 0.6, **k}
PLANS["sci-dizzy"] = {"hook": {"top": "WHY DO WE", "line": "GET", "hi": "DIZZY?"}, "style": "cosmic",
 "highlight": ["three", "loops", "fluid", "balance", "vestibular", "swirls", "hairs", "stop", "keeps", "eyes", "mismatch", "spin", "ballet", "spot", "settles"],
 "music": MUSIC("playful", "mystery", "tension", "calm"),
 "shots": [
  {"line": 0, "scene": "Someone spins round and round in the living room", "world": "room", "w": SPIN(),
   "cam": {"type": "orbit", "d": 5, "from": -0.8, "to": 0.8}, "gfx": [{"t": "glitch", "at": "dizzy", "dur": 0.3}], "sfx": [S(0, "riser", -12, 1.2), S("dizzy", "boing", -6)], "amb": {"name": "roomtone", "gain": -24}},
  {"line": 1, "scene": "Inside the ear: three glowing fluid loops", "world": "room", "w": LOOPS(),
   "cam": {"type": "orbit", "d": 7, "from": -0.5, "to": 0.5}, "in": {"type": "zoom"},
   "gfx": [{"t": "stamp", "text": "3 TINY LOOPS", "at": "three", "y": 0.18, "size": 100, "color": "#3fe0ff"}, {"t": "chip", "text": "FILLED WITH FLUID", "at": "fluid", "align": "center", "y": 0.28, "bg": "#2a6aff"}], "sfx": [S("three", "pop", -8), S("fluid", "swish", -8)]},
  {"line": 2, "scene": "The loops shimmer: your balance system", "world": "room", "w": LOOPS(),
   "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "fade", "dur": 0.3},
   "gfx": [kin("YOUR BALANCE SYSTEM", ["BALANCE"], at="balance", color="#ffd23f"), {"t": "chip", "text": "VESTIBULAR SYSTEM", "at": "vestibular", "align": "center", "y": 0.32, "bg": "#7a4aff"}], "sfx": [S("balance", "ding", -8), S("vestibular", "thinking", -12)]},
  {"line": 3, "scene": "Spinning: the fluid swirls and bends tiny hairs", "world": "room", "w": LOOPS([G("#ffffff", 0.5, 0.95, pos=[-0.6 + math.cos(i) * 1.0, 1.8 + math.sin(i) * 1.0, 0.1], twinkle=8) for i in range(6)]),
   "cam": {"type": "orbit", "d": 7, "from": -1.2, "to": 1.2, "shake": [{"at": "swirls", "amp": 0.3, "dur": 1.0}]}, "in": {"type": "whip", "dir": 1},
   "gfx": [kin("FLUID SWIRLS", ["SWIRLS"], at="swirls", color="#3fe0ff"), {"t": "chip", "text": "\"YOU'RE TURNING!\"", "at": "telling", "align": "center", "y": 0.32, "bg": "#e0602a"}], "sfx": [S("spin", "whoosh", -8), S("swirls", "swish", -6), S("turning", "blip", -8)]},
  {"line": 4, "scene": "The spinner stops, but the fluid keeps going", "world": "room", "w": SPIN(spin=0),
   "cam": {"type": "push", "from": 1.0, "to": 0.88}, "in": {"type": "cut"},
   "gfx": [{"t": "stamp", "text": "STOP!", "at": "stop", "y": 0.18, "size": 110, "color": "#ff3b3b"}, kin("FLUID KEEPS SWIRLING", ["SWIRLING"], at="keeps", color="#3fe0ff", y=0.28)], "sfx": [S("stop", "car_brake", -10), S("swirling", "swish", -8)]},
  {"line": 5, "scene": "Ears versus eyes: conflicting signals", "world": "room", "w": FACE(kind="home", anim={"shiver": 1}, seed=2),
   "cam": {"type": "orbit", "d": 3.2, "from": -0.4, "to": 0.4}, "in": {"type": "whip", "dir": -1},
   "gfx": [{"t": "chip", "text": "EARS: STILL SPINNING", "at": "ears", "align": "center", "y": 0.14, "bg": "#d0302a"}, {"t": "chip", "text": "EYES: STOPPED", "at": "eyes", "align": "center", "y": 0.2, "bg": "#2a9a4a"}], "sfx": [S("ears", "blip", -8), S("eyes", "blip", -8)]},
  {"line": 6, "scene": "The whole room whirls around the confused person", "world": "room", "w": SPIN(spin=0),
   "cam": {"type": "orbit", "d": 5, "from": -2.5, "to": 2.5, "shake": [{"at": "mismatch", "amp": 0.5, "dur": 1.2}]}, "in": {"type": "zoom"},
   "gfx": [{"t": "glitch", "at": "mismatch", "dur": 0.4}, {"t": "stamp", "text": "MISMATCH", "at": "mismatch", "y": 0.18, "size": 100, "color": "#ff8a1a"}, kin("THE ROOM SPINS", ["SPINS"], at="room", color="#ffd23f", y=0.28)], "sfx": [S("mismatch", "glitch", -8), S("spin", "slowmo", -10)]},
  {"line": 7, "scene": "A dancer twirls, eyes locked on a glowing spot", "world": "room", "w": SPIN(extra=[G("#ffd23f", 0.6, 0.95, pos=[1.4, 1.9, -2.0], twinkle=2, name="spot")], seed=5),
   "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "chip", "text": "BALLET TRICK", "at": "ballet", "align": "center", "y": 0.16, "bg": "#d04a9a"}, kin("FIX ON ONE SPOT", ["SPOT"], at="snapping", color="#ffd23f", y=0.26)], "sfx": [S("ballet", "shimmer", -8), S("spot", "ding", -8)]},
  {"line": 8, "scene": "Calm returns: the person stands steady", "world": "room", "w": SPIN(spin=0) | {"props": [P("person", at=[0, 0], ry=0, anim={"cheer": 0.3}, seed=2)]},
   "cam": {"type": "pull", "from": 0.9, "to": 1.1}, "in": {"type": "fade", "dur": 0.3},
   "gfx": [{"t": "check", "at": "settles", "y": 0.14, "r": 60}, kin("THE WORLD STOPS SPINNING", ["STOPS"], at="world", color="#3fe07a", y=0.72)], "sfx": [S("settles", "ding", -8), S("spinning", "angelic", -10)]},
 ]}

# ---------------------------------------------------------------- 124 SPACE DARK
STARS = lambda n=220, show=None, col="#f4f8ff", seed=3, size=0.25, **k: G(col, size, 0.95, rep={"n": n, "area": [60, 40]}, at=[0, -20], y=0, twinkle=2, seed=seed, **({"show": show, "rnd": True} if show else {}), **k)
STARFIELD = lambda extra=(), **k: {"earth": False, "props": [G("#f4f8ff", 0.3, 0.95, rep={"n": 160, "area": [40, 10]}, at=[0, -20], y=y, twinkle=2, seed=s) for s, y in ((3, -10), (4, -5), (5, 0), (6, 5), (7, 10), (8, 15), (9, 20))] + list(extra), "focus": [0, 4, 0], "dist": 20, "height": 0, **k}
PLANS["sci-space-dark"] = {"hook": {"top": "WHY IS", "line": "SPACE", "hi": "DARK?"}, "style": "cosmic",
 "highlight": ["billions", "trillions", "blazing", "olbers", "paradox", "infinitely", "thirteen", "billion", "reached", "expands", "stretched", "air", "black", "beginning"],
 "music": MUSIC("mystery", "wonder", "mystery", "wonder"),
 "shots": [
  {"line": 0, "scene": "The pitch-black depths of space, scattered with stars", "world": "space", "w": STARFIELD(),
   "cam": {"type": "push", "from": 1.1, "to": 0.9}, "sfx": [S(0, "riser", -12, 1.4), S("dark", "dun_dun", -6)]},
  {"line": 1, "scene": "Stars upon stars upon stars", "world": "space", "w": STARFIELD([G("#ffe0b0", 0.35, 0.95, rep={"n": 200, "area": [40, 10]}, at=[0, -20], y=y, twinkle=3, seed=s, show="more", rnd=True) for s, y in ((7, -4), (8, 4), (9, 12))]),
   "cam": {"type": "pull", "from": 0.85, "to": 1.15}, "in": {"type": "zoom"}, "events": [{"e": "more", "at": "billions", "dur": 2.0}],
   "gfx": [kin("BILLIONS OF TRILLIONS OF STARS", ["TRILLIONS"], at="billions", color="#ffd23f")], "sfx": [S("billions", "shimmer", -6), S("stars", "counter", -12)]},
  {"line": 2, "scene": "Imagine a sky blazing white with starlight", "world": "space", "w": STARFIELD([G("#ffffff", 30, 0.0, pos=[0, 4, -20], show="blaze")]),
   "cam": {"type": "push", "from": 1.0, "to": 0.9}, "in": {"type": "cut"}, "events": [{"e": "blaze", "at": "blazing", "dur": 0.6}],
   "gfx": [{"t": "flash", "at": "blazing", "dur": 0.6, "color": "#ffffff"}, kin("WHY ISN'T THE SKY BLAZING?", ["BLAZING?"], at="isn't", color="#ffd23f")], "sfx": [S("blazing", "impact", -6), S("light", "shimmer", -8)]},
  {"line": 3, "scene": "A famous cosmic puzzle", "world": "space", "w": {"phase": 2.0, "dist": 10, "height": 0.5},
   "cam": {"type": "orbit", "from": -0.3, "to": 0.3}, "in": {"type": "whip", "dir": 1},
   "gfx": [{"t": "stamp", "text": "OLBERS' PARADOX", "at": "olbers", "y": 0.18, "size": 90, "color": "#b07aff"}], "sfx": [S("scientists", "thinking", -12), S("olbers", "stinger", -6)]},
  {"line": 4, "scene": "The universe was born: not infinitely old", "world": "space", "w": STARFIELD([G("#ffffff", 4, 0.9, pos=[0, 4, 0], grow=["born", 4], show="born", pop=True)]),
   "cam": {"type": "push", "from": 1.1, "to": 0.9}, "in": {"type": "flash", "dur": 0.3}, "events": [{"e": "born", "at": "answer", "dur": 2.0}],
   "gfx": [kin("NOT INFINITELY OLD", ["OLD"], at="infinitely", color="#ffd23f")], "sfx": [S("answer", "impact", -6), S("old", "ding", -8)]},
  {"line": 5, "scene": "Light from distant stars still racing toward us", "world": "space", "w": STARFIELD([G("#ffe0a0", 0.5, 0.95, rep={"n": 14, "area": [10, 2]}, at=[0, -30], y=4, move=["race", [0, 0, 24]], seed=4)]),
   "cam": {"type": "push", "from": 1.05, "to": 0.92}, "in": {"type": "fade", "dur": 0.3}, "events": [{"e": "race", "at": "light", "dur": 3.0}],
   "gfx": [{"t": "stamp", "text": "13.8 BILLION YEARS", "at": "thirteen", "y": 0.18, "size": 80, "color": "#ffd23f"}, {"t": "chip", "text": "LIGHT HASN'T REACHED US YET", "at": "reached", "align": "center", "y": 0.28, "bg": "#2a6aff"}], "sfx": [S("thirteen", "counter", -10), S("reached", "whoosh", -8)]},
  {"line": 6, "scene": "Faraway light stretches from blue to deep red and fades", "world": "space", "w": STARFIELD([G("#5a8aff", 0.7, 0.95, rep={"n": 20, "area": [12, 2]}, at=[0, -10], y=4, hide="stretch", rnd=True, seed=5), G("#ff3a2a", 0.7, 0.8, rep={"n": 20, "area": [12, 2]}, at=[0, -10], y=4, show="stretch", rnd=True, seed=5)]),
   "cam": {"type": "pull", "from": 0.9, "to": 1.15}, "in": {"type": "zoom"}, "events": [{"e": "stretch", "at": "stretched", "dur": 1.6}],
   "gfx": [{"t": "chip", "text": "THE UNIVERSE EXPANDS", "at": "expands", "align": "center", "y": 0.16, "bg": "#7a4aff"}, kin("LIGHT GETS STRETCHED", ["STRETCHED"], at="stretched", color="#ff5a3a", y=0.26)], "sfx": [S("expands", "slide_up", -8), S("stretched", "slide_down", -6)]},
  {"line": 7, "scene": "An astronaut beside the blazing Sun under a black sky", "world": "space", "w": {"earth": False, "sun": True, "sunR": 3, "sunAt": [-7, 13, -40], "props": [P("astronaut", pos=[0.4, 0, 2], ry=-0.4, s=0.6, bob=0.1)], "focus": [0, 0.6, 0], "dist": 8, "height": 0.4},
   "cam": {"type": "orbit", "d": 8, "from": -0.3, "to": 0.3}, "in": {"type": "whip", "dir": -1},
   "gfx": [{"t": "chip", "text": "NO AIR TO SCATTER LIGHT", "at": "air", "align": "center", "y": 0.16, "bg": "#2a6aff"}, kin("THE SKY STAYS BLACK", ["BLACK"], at="black", color="#ffd23f", y=0.26)], "sfx": [S("air", "whoosh", -10), S("black", "dun_dun", -8)]},
  {"line": 8, "scene": "Earth among the stars: a universe with a beginning", "world": "space", "w": STARFIELD([P("earth", pos=[0, 2, 6], o={"r": 1.6, "sunDir": [-1, 0.3, 0.6]})]),
   "cam": {"type": "pull", "from": 0.85, "to": 1.15}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [kin("THE UNIVERSE HAD A BEGINNING", ["BEGINNING"], at="universe", color="#ffd23f")], "sfx": [S("amazing", "angelic", -10), S("beginning", "stinger", -6)]},
 ]}

# ---------------------------------------------------------------- 125 EARS POP
EARSIDE = lambda extra=(), **k: {"kind": "home", "props": [P("person", at=[0, 0], ry=-1.57, seed=4, name="face")] + list(extra), "focus": [0, 2.0, 0], "dist": 3.4, "height": 0.2, **k}
PRESS = lambda ev, d=-1, **k: G("#ffd23f", 0.2, 0.95, rep={"n": 10, "area": [0.2, 0.9]}, at=[0.9 * -d if d < 0 else -0.9, 0], y=2.1, move=[ev, [-0.5 * d, 0, 0]], seed=3, **k)
PLANS["sci-ears-pop"] = {"hook": {"top": "WHY DO", "line": "OUR EARS", "hi": "POP?"}, "style": "cosmic",
 "highlight": ["eardrum", "air", "pressure", "matches", "fly", "mountain", "pushed", "muffled", "eustachian", "tube", "throat", "swallow", "yawn", "pop", "gum"],
 "music": MUSIC("playful", "wonder", "tension", "playful"),
 "shots": [
  {"line": 0, "scene": "Close on a face: a sudden POP", "world": "room", "w": FACE(kind="home", seed=4),
   "cam": {"type": "push", "from": 1.1, "to": 0.88, "shake": [{"at": "pop", "amp": 0.3, "dur": 0.3}]},
   "gfx": [{"t": "stamp", "text": "POP!", "at": "pop", "y": 0.2, "size": 130, "color": "#ffd23f"}], "sfx": [S(0, "riser", -12, 1.0), S("pop", "pop", -4)], "amb": {"name": "roomtone", "gain": -24}},
  {"line": 1, "scene": "Side view: a glowing air pocket behind the eardrum", "world": "room", "w": EARSIDE([G("#7ad8ff", 0.32, 0.85, pos=[0, 2.15, 0.5], twinkle=1, name="pocket"), BOX([0.14, 0.14, 0.03], "#ff7a5a", "#7a2010", 0.8, pos=[0, 2.15, 0.44], name="drum")]),
   "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "zoom"},
   "gfx": [{"t": "call", "anchor": "pocket", "text": "AIR POCKET", "at": "pocket", "dx": 140, "dy": -260}, kin("BEHIND YOUR EARDRUM", ["EARDRUM"], at="behind", color="#ffd23f")], "sfx": [S("eardrum", "ding", -8), S("pocket", "pop", -8)]},
  {"line": 2, "scene": "Pressure inside and out, perfectly balanced", "world": "room", "w": EARSIDE([G("#7ad8ff", 0.32, 0.85, pos=[0, 2.15, 0.5], twinkle=1)]),
   "cam": {"type": "orbit", "d": 3.4, "from": -0.2, "to": 0.2}, "in": {"type": "fade", "dur": 0.3},
   "gfx": [{"t": "bar", "label": "INSIDE", "value": 0.6, "vt": "=", "at": "pressure", "color": "#3fa8ff", "y": 0.16}, {"t": "bar", "label": "OUTSIDE", "value": 0.6, "vt": "=", "at": "matches", "color": "#3fe07a", "y": 0.24}], "sfx": [S("pressure", "blip", -8), S("matches", "ding", -8)]},
  {"line": 3, "scene": "A car climbs a winding mountain road", "world": "land", "w": {"time": "day", **BLUESKY, "hills": 24, "amp": 1.6, "mountain": {"r": 60, "h": 70, "at": [0, 30, -160]}, "props": [P("car", at=[-8, -8], ry=1.57, drive=[2.5, 0], wrap=22, o={"color": "#d62828"}), P("pine", rep={"n": 14, "area": [40, 12]}, at=[0, -18], seed=3, s=1.5)], "focus": [0, 3, -10], "dist": 16, "height": 1},
   "cam": {"type": "crane", "from": 0, "to": 4}, "in": {"type": "whip", "dir": 1},
   "gfx": [{"t": "steps", "items": [{"label": "1", "text": "FLYING"}, {"label": "2", "text": "MOUNTAIN ROADS"}], "at": "fly", "every": 0.8, "y": 0.14}, {"t": "chip", "text": "PRESSURE CHANGES FAST", "at": "changes", "align": "center", "y": 0.3, "bg": "#d0302a"}], "sfx": [S("fly", "whoosh", -8), S("mountain", "car_drive", -10), S("changes", "slide_up", -8)]},
  {"line": 4, "scene": "The eardrum bulges and sounds turn muffled", "world": "room", "w": EARSIDE([G("#7ad8ff", 0.32, 0.85, pos=[0, 2.15, 0.5], grow=["bulge", 1.5]), BOX([0.14, 0.14, 0.03], "#ff7a5a", "#7a2010", 0.8, pos=[0, 2.15, 0.44], move=["bulge", [0, 0, 0.12]])]),
   "cam": {"type": "push", "from": 1.0, "to": 0.85, "shake": [{"at": "pushed", "amp": 0.2, "dur": 0.6}]}, "in": {"type": "cut"}, "events": [{"e": "bulge", "at": "pushed", "dur": 1.0}],
   "gfx": [kin("EARDRUM PUSHED", ["PUSHED"], at="pushed", color="#ff8a1a"), {"t": "stamp", "text": "MUFFLED...", "at": "muffled", "y": 0.3, "size": 90, "color": "#8a9aaa"}], "sfx": [S("pushed", "slide_up", -8), S("muffled", "hum", -10, 0.8)]},
  {"line": 5, "scene": "A thin tube links the ear to the throat", "world": "room", "w": EARSIDE([G("#7ad8ff", 0.32, 0.85, pos=[0, 2.15, 0.5]), BOX([0.07, 0.6, 0.07], "#ff7a9a", "#7a2030", 0.9, pos=[0, 1.88, 0.15], rx=0.5, show="tube", pop=True, name="tube")]),
   "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "zoom"}, "events": [{"e": "tube", "at": "tiny", "dur": 0.6}],
   "gfx": [{"t": "call", "anchor": "tube", "text": "EUSTACHIAN TUBE", "at": "eustachian", "dx": 140, "dy": 220}, kin("EAR TO THROAT", ["THROAT"], at="connects", color="#ff7a9a")], "sfx": [S("tube", "pop", -8), S("throat", "ding", -8)]},
  {"line": 6, "scene": "A big yawn: the tube opens and air flows through", "world": "room", "w": FACE(kind="home", ev={"yawn": "yawn"}, seed=4),
   "cam": {"type": "push", "from": 1.0, "to": 0.88}, "in": {"type": "whip", "dir": -1}, "events": [{"e": "yawn", "at": "swallow", "dur": 2.0}],
   "gfx": [{"t": "steps", "items": [{"label": "1", "text": "SWALLOW"}, {"label": "2", "text": "YAWN"}], "at": "swallow", "every": 0.6, "y": 0.14}, {"t": "chip", "text": "THE TUBE OPENS", "at": "opens", "align": "center", "y": 0.72, "bg": "#2a9a4a"}], "sfx": [S("swallow", "gulp", -8), S("yawn", "slide_up", -10), S("opens", "whoosh", -8)]},
  {"line": 7, "scene": "Pressure equalises: POP", "world": "room", "w": EARSIDE([G("#ffd23f", 0.6, 0.85, pos=[0, 2.15, 0.5], show="pop", pop=True)]),
   "cam": {"type": "push", "from": 1.0, "to": 0.85, "shake": [{"at": "pop", "amp": 0.4, "dur": 0.3}]}, "in": {"type": "cut"}, "events": [{"e": "pop", "at": "pop", "dur": 0.3}],
   "gfx": [kin("PRESSURE EVENS OUT", ["EVENS"], at="pressure", color="#3fe07a"), {"t": "stamp", "text": "POP!", "at": "pop", "y": 0.3, "size": 130, "color": "#ffd23f"}, {"t": "flash", "at": "pop", "dur": 0.2, "color": "#ffffff"}], "sfx": [S("evens", "slide_down", -8), S("pop", "pop", -3)]},
  {"line": 8, "scene": "A traveller chews gum, ears happy", "world": "room", "w": FACE(kind="home", anim={"talk": 1}, seed=4),
   "cam": {"type": "pull", "from": 0.9, "to": 1.1}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "chip", "text": "PRO TIP", "at": "that's", "align": "center", "y": 0.16, "bg": "#d04a9a"}, kin("CHEW GUM WHEN YOU FLY", ["GUM"], at="chewing", color="#ff7ad0", y=0.26), {"t": "check", "at": "helps", "y": 0.74, "r": 60}], "sfx": [S("chewing", "pop", -8), S("helps", "ding", -8)]},
 ]}

if __name__ == "__main__":
    only = sys.argv[1:] or list(PLANS)
    for name in only:
        out = os.path.join(ROOT, "projects", name, "story", "plan.json"); os.makedirs(os.path.dirname(out), exist_ok=True)
        json.dump(PLANS[name], open(out, "w"), indent=1); print("wrote", out)
