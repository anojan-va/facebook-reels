#!/usr/bin/env python3
"""Writes story/plan.json for Reels 91-95 (What-If 3D Studio, plan-driven shots)."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_plans import kin, S, P, crowd, WH, ROOT, OFFICE, bub

PLANS = {}

# ---------------------------------------------------------------- 91 TWO MOONS
MOON2 = lambda **k: {"phase": 2.4, "moon": True, "moonR": 0.55, "moonAt": [2.4, 3.0, 1.0], "props": [P("moon", pos=[-2.2, -3.0, 0.5], o={"r": 0.42}, name="moon2")] + k.pop("extra", []), **k}
PLANS["what-if-two-moons"] = {"hook": {"line": "EARTH HAD", "hi": "TWO MOONS?"}, "style": "cosmic",
 "highlight": ["brighter", "tides", "flooding", "eclipses", "unstable", "collision", "meteors", "second", "different"],
 "music": [{"at": 0, "mood": "wonder", "intensity": 0.6}, {"at": 2, "mood": "tension", "intensity": 0.65}, {"at": 4, "mood": "action", "intensity": 0.8}, {"at": 7, "mood": "mystery", "intensity": 0.6}, {"at": 8, "mood": "wonder", "intensity": 0.6}],
 "shots": [
  {"line": 0, "scene": "Earth with two moons in orbit", "world": "space", "w": MOON2(), "cam": {"type": "pull", "from": 1.2, "to": 1.6, "a": 0.2, "h": 0.6},
   "gfx": [{"t": "ret", "anchor": "moon2", "r": 70, "at": "two", "color": "#ffd23f"}], "sfx": [S(0, "riser", -12, 1.4), S("two", "shimmer", -6)]},
  {"line": 1, "scene": "A night landscape lit by two moons in the sky", "world": "land", "w": {"time": "dusk", "hills": 18, "props": [P("glow", pos=[-8, 22, -90], o={"color": "#f4f8ff", "size": 16, "opacity": 1.0}), P("glow", pos=[-8, 22, -88], o={"color": "#dfe8ff", "size": 34, "opacity": 0.5}), P("glow", pos=[10, 14, -110], o={"color": "#f4f8ff", "size": 11, "opacity": 1.0}), P("glow", pos=[10, 14, -108], o={"color": "#dfe8ff", "size": 24, "opacity": 0.5}),
     P("pine", rep={"n": 16, "area": [40, 10]}, at=[0, -14], seed=3, s=1.5), P("person", at=[0, 0], ry=3.14, anim={"look": 0.3})], "focus": [0, 9, -30], "dist": 24, "height": 1},
   "cam": {"type": "crane", "from": 0.5, "to": 2}, "in": {"type": "flash", "dur": 0.3}, "gfx": [{"t": "ct", "from": 1, "to": 2, "suffix": "X MOONLIGHT", "at": "brighter", "dur": 0.6, "y": 0.2}], "sfx": [S("brighter", "angelic", -10)], "amb": {"name": "crickets", "gain": -20}},
  {"line": 2, "scene": "Huge tides surge into a coastal town", "world": "land", "w": {"time": "dusk", "terrain": False, "ground": "#5a6a4a", "water": "#1d5a80", "amp": 1.8, "riseEv": "tide", "riseBy": 4, "props": [P("house", rep={"n": 8, "area": [30, 10]}, at=[0, -6], seed=4, o={"lit": True}), P("boat", at=[-4, 8], ry=0.6, bob=0.6)], "focus": [0, 2, -4], "dist": 22, "height": 6},
   "cam": {"type": "low", "h": 2, "up": 3}, "in": {"type": "whip", "dir": 1}, "events": [{"e": "tide", "at": "tides", "dur": 3.0}],
   "gfx": [kin("STRONGER, WILDER TIDES", ["TIDES"], at="tides", color="#3fe0ff"), {"t": "banner", "text": "FLOODING  •  ", "at": "flooding", "y": 0.34, "color": "#ff3b3b"}], "sfx": [S("tides", "whoosh", -8), S("flooding", "boom_real", -10)], "amb": {"name": "rain", "gain": -16}},
  {"line": 3, "scene": "A moon slides in front of the Sun: eclipse", "world": "land", "w": {"time": "dusk", "hills": 16, "props": [P("sun", pos=[0, 30, -120], o={"r": 5}), P("moon", pos=[-14, 30, -110], o={"r": 5.3}, move=["eclipse", [14, 0, 0]]), P("pine", rep={"n": 14, "area": [40, 8]}, at=[0, -14], seed=5, s=1.4)], "focus": [0, 14, -40], "dist": 30, "height": 0},
   "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "cut"}, "events": [{"e": "eclipse", "at": "solar", "dur": 1.6}],
   "gfx": [{"t": "tint", "color": "#000010", "at": "often", "a": 0.45}, kin("ECLIPSES ALL THE TIME", ["ECLIPSES"], at="eclipses")], "sfx": [S("solar", "slowmo", -10), S("often", "dun_dun", -10)]},
  {"line": 4, "scene": "Two moons pulling on each other, orbits wobbling", "world": "space", "w": MOON2(), "cam": {"type": "orbit", "d": 13, "h": 3, "from": -0.4, "to": 0.4}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "call", "anchor": "moon2", "text": "TUG", "at": "tugging", "dx": 160, "dy": -220}, {"t": "stamp", "text": "UNSTABLE", "at": "unstable", "y": 0.22, "size": 96, "color": "#ff3b3b"}, {"t": "glitch", "at": "unstable", "dur": 0.4}], "sfx": [S("tugging", "buzz", -10), S("unstable", "glitch", -8)]},
  {"line": 5, "scene": "The two moons drift together and smash", "world": "space", "w": {"phase": 2.0, "dist": 14, "height": 1.5, "focus": [0, 2, 0], "props": [P("moon", pos=[-5, 2.4, 0], o={"r": 0.7}, move=["crash", [4.3, 0, 0]], name="a"), P("moon", pos=[5, 2.4, 0], o={"r": 0.6}, move=["crash", [-4.3, 0, 0]]),
     P("glow", pos=[0, 2.4, 0.4], o={"color": "#ffb04a", "size": 8}, show="boom", pop=True), P("fire", pos=[0, 2.4, 0.3], o={"count": 80, "size": 2}, show="boom")]},
   "cam": {"type": "push", "from": 1.1, "to": 0.9, "shake": [{"at": "collision", "amp": 0.8, "dur": 1.0}]}, "in": {"type": "whip", "dir": -1}, "events": [{"e": "crash", "at": "gravity", "dur": 1.6}, {"e": "boom", "at": "collision", "dur": 0.5}],
   "gfx": [{"t": "flash", "at": "collision", "dur": 0.35}], "sfx": [S("gravity", "riser", -8, 1.4), S("collision", "boom_real", -2), S("collision+0.1", "impact", -6)]},
  {"line": 6, "scene": "Glowing debris streaks down over a city at night", "world": "land", "w": {"time": "night", "terrain": False, "ground": "#3a3a44", "city": {"blocks": 9, "spacing": 10, "height": 40, "lit": 0.7}, "cityAt": [0, 0, -60],
     "props": [P("glow", rep={"n": 12, "area": [60, 20]}, at=[0, -50], y=38, o={"color": "#ff7a2a", "size": 10}, move=["fall", [8, -34, 10]], seed=5), P("fire", rep={"n": 4, "area": [40, 10]}, at=[0, -50], o={"count": 60, "size": 5}, show="hit", rnd=True, seed=3)], "focus": [0, 20, -40], "dist": 50, "height": 2},
   "cam": {"type": "low", "h": 2, "up": 18}, "in": {"type": "cut"}, "events": [{"e": "fall", "at": "debris", "dur": 2.0}, {"e": "hit", "at": "giant", "dur": 1.0}],
   "gfx": [kin("GIANT METEORS", ["METEORS"], at="giant", color="#ff7a2a"), {"t": "flash", "at": "meteors", "dur": 0.25}], "sfx": [S("debris", "whoosh", -8), S("meteors", "boom_real", -6)], "amb": {"name": "city", "gain": -22}},
  {"line": 7, "scene": "Billions of years ago: a small moon merges into ours", "world": "space", "w": {"phase": 1.4, "dist": 12, "height": 1, "focus": [1.5, 1.5, 0], "props": [P("moon", pos=[2.5, 1.6, 0], o={"r": 1.1}, name="big"), P("moon", pos=[6.5, 2.6, 1], o={"r": 0.4}, move=["merge", [-3.2, -0.8, -0.6]]), P("glow", pos=[3.3, 1.8, 0.4], o={"color": "#ffcf8a", "size": 3}, show="merged", pop=True)]},
   "cam": {"type": "orbit", "from": -0.3, "to": 0.3}, "in": {"type": "fade", "dur": 0.4}, "events": [{"e": "merge", "at": "second", "dur": 2.4}, {"e": "merged", "at": "merged", "dur": 0.5}],
   "gfx": [{"t": "chip", "text": "BILLIONS OF YEARS AGO", "at": "billions", "align": "center", "y": 0.18, "bg": "#7a4aff"}], "sfx": [S("second", "riser", -10, 2), S("merged", "impact", -8)]},
  {"line": 8, "scene": "Our Moon turns to show its rugged far side", "world": "space", "w": {"earth": False, "props": [P("moon", pos=[0, 0, 0], o={"r": 2.2}, spinY=0.5, name="moon")], "dist": 9, "height": 0.4},
   "cam": {"type": "pull", "from": 0.85, "to": 1.2}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [kin("THE FAR SIDE LOOKS DIFFERENT", ["DIFFERENT"], y=0.2, size=88, at="far"), {"t": "ret", "anchor": "moon", "r": 220, "at": "different", "color": "#ffd23f"}], "sfx": [S("far", "shimmer", -10), S("different", "stinger", -8)]},
 ]}

# ---------------------------------------------------------------- 92 GREEN SAHARA
SAV = lambda extra=(), **k: {"time": "golden", "hills": 12, "water": "#2a7aa8", "waterY": -0.9, "props": [P("tree", rep={"n": 18, "area": [50, 30]}, at=[0, -14], seed=4, s=1.5), P("box", rep={"n": 40, "area": [50, 30]}, at=[0, -10], o={"size": [0.8, 0.5, 0.8], "color": "#5fa83a"}, seed=7)] + list(extra), "focus": [0, 1.5, 0], "dist": 14, "height": 3, **k}
PLANS["what-if-green-sahara"] = {"hook": {"line": "THE SAHARA", "hi": "TURNED GREEN?"}, "style": "cosmic",
 "highlight": ["six", "lakes", "hippos", "giraffes", "crocodiles", "food", "carbon", "amazon", "nutrients", "wall", "bloom"],
 "music": [{"at": 0, "mood": "wonder", "intensity": 0.6}, {"at": 2, "mood": "playful", "intensity": 0.55}, {"at": 5, "mood": "tension", "intensity": 0.6}, {"at": 7, "mood": "hopeful", "intensity": 0.65}],
 "shots": [
  {"line": 0, "scene": "Desert dunes flash green", "world": "land", "w": {"time": "day", "palette": "desert", "hills": 22, "props": [P("tree", rep={"n": 24, "area": [50, 30]}, at=[0, -12], seed=3, s=1.5, show="green", rnd=True)], "focus": [0, 2, -6], "dist": 18, "height": 4},
   "cam": {"type": "push", "from": 1.2, "to": 0.9}, "events": [{"e": "green", "at": "sahara", "dur": 1.4}], "gfx": [{"t": "tint", "color": "#30ff60", "at": "green", "dur": 0.6, "a": 0.18}], "sfx": [S(0, "riser", -12, 1.4), S("green", "shimmer", -6)], "amb": {"name": "wind", "gain": -18}},
  {"line": 1, "scene": "An ancient green Sahara with lakes and grassland", "world": "land", "w": SAV(), "cam": {"type": "crane", "from": 2, "to": 8}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "ct", "from": 0, "to": 6000, "suffix": " YEARS AGO", "at": "six", "dur": 1.0, "y": 0.2}, {"t": "chip", "text": "LAKES • GRASSLAND", "at": "lakes", "align": "center", "y": 0.32, "bg": "#2a9a4a"}], "sfx": [S("happened", "whoosh", -10), S("six", "counter", -8), S("lakes", "pop", -8)]},
  {"line": 2, "scene": "Giraffes and hippos by a lake", "world": "land", "w": SAV(extra=[P("giraffe", at=[-3, -2], ry=0.9, seed=1), P("giraffe", at=[-6, -6], ry=0.6, seed=2, s=0.9), P("hippo", at=[3, 1], ry=-0.6), P("hippo", at=[5.5, -1], ry=-1.0, s=0.8)], dist=13, focus=[0, 2, -2]),
   "cam": {"type": "orbit", "from": -0.4, "to": 0.4, "h": 3}, "in": {"type": "whip", "dir": 1},
   "gfx": [{"t": "steps", "items": [{"label": "1", "text": "HIPPOS"}, {"label": "2", "text": "GIRAFFES"}, {"label": "3", "text": "CROCODILES"}], "at": "hippos", "every": 0.7, "y": 0.16}], "sfx": [S("hippos", "pop", -8), S("giraffes", "pop", -8), S("crocodiles", "pop", -8)], "amb": {"name": "crickets", "gain": -22}},
  {"line": 3, "scene": "Golden farm fields stretching across the old desert", "world": "land", "w": {"time": "golden", "hills": 12, "props": [P("box", rep={"n": 40, "area": [50, 40]}, at=[0, -10], o={"size": [6, 0.6, 3], "color": "#c8b23a"}, ry=0, rj=0.05, seed=9), P("house", rep={"n": 3, "area": [20, 6]}, at=[4, -6], seed=2)], "focus": [0, 1, -4], "dist": 22, "height": 9},
   "cam": {"type": "slide"}, "in": {"type": "cut"}, "gfx": [{"t": "ct", "from": 0, "to": 100, "suffix": "S OF MILLIONS", "label": "PEOPLE FED", "at": "hundreds", "dur": 0.9, "y": 0.2}], "sfx": [S("farms", "whoosh", -10), S("millions", "counter", -8)]},
  {"line": 4, "scene": "Earth from space with a green Africa", "world": "space", "w": {"phase": 1.0, "earthOpts": {"atmoStrength": 2.6}},
   "cam": {"type": "push", "d": 10, "h": 0.6}, "in": {"type": "fade", "dur": 0.4}, "gfx": [{"t": "tint", "color": "#30ff60", "at": "plants", "a": 0.12}, kin("PULLING CO2 FROM THE AIR", ["CO2"], at="pull", color="#3fe07a")], "sfx": [S("carbon", "shimmer", -8)]},
  {"line": 5, "scene": "The Amazon rainforest from above, losing color", "world": "land", "w": {"time": "storm", "hills": 18, "rain": True, "props": [P("tree", rep={"n": 60, "area": [50, 40]}, at=[0, -10], seed=8, s=1.8)], "focus": [0, 2, -6], "dist": 20, "height": 10},
   "cam": {"type": "slide", "h": 10}, "in": {"type": "whip", "dir": -1}, "gfx": [{"t": "tint", "color": "#6a4a20", "at": "suffer", "dur": 1.0, "a": 0.35}, kin("THE AMAZON SUFFERS", ["AMAZON"], at="amazon", color="#ff7a2a")], "sfx": [S("amazon", "dun_dun", -8), S("suffer", "slide_down", -10)], "amb": {"name": "rain", "gain": -16}},
  {"line": 6, "scene": "Dust clouds blow from the desert across the ocean", "world": "land", "w": {"time": "golden", "palette": "desert", "hills": 14, "water": "#2a6a88", "waterY": -0.9, "props": [P("smoke", rep={"n": 6, "area": [40, 10]}, at=[0, -6], o={"count": 80}, drive=[3, 0], wrap=60, seed=4)], "focus": [0, 3, -4], "dist": 18, "height": 4},
   "cam": {"type": "slide", "from": -0.6, "to": 1}, "in": {"type": "cut"}, "gfx": [{"t": "chip", "text": "SAHARA DUST = AMAZON FERTILIZER", "at": "dust", "align": "center", "y": 0.2, "bg": "#c8862a"}], "sfx": [S("dust", "wind", -6, 2.5), S("nutrients", "pop", -8)], "amb": {"name": "wind", "gain": -14}},
  {"line": 7, "scene": "A long line of young trees planted across the desert", "world": "land", "w": {"time": "golden", "palette": "desert", "hills": 10, "props": [P("tree", row={"n": 14, "dx": 4}, at=[0, -4], s=0.9, show="plant", rnd=True, seed=2), P("tree", row={"n": 14, "dx": 4}, at=[2, -8], s=0.8, show="plant", rnd=True, seed=5), P("person", at=[-2, 0], ry=0.5, anim={"walk": 0.4}, seed=6)], "focus": [0, 1.4, -4], "dist": 16, "height": 4},
   "cam": {"type": "slide", "h": 4}, "in": {"type": "flash", "dur": 0.3}, "events": [{"e": "plant", "at": "planting", "dur": 2.4}],
   "gfx": [{"t": "stamp", "text": "THE GREAT GREEN WALL", "at": "great", "y": 0.2, "size": 76, "color": "#3fe07a"}], "sfx": [S("planting", "pop", -8), S("wall", "stinger", -8)]},
  {"line": 8, "scene": "A single tree in the dunes grows tall; pull back", "world": "land", "w": {"time": "golden", "palette": "desert", "hills": 18, "props": [P("tree", at=[0, 0], s=1.4, grow=["grow", 1.8], name="tree")], "focus": [0, 2.5, 0], "dist": 10, "height": 2},
   "cam": {"type": "pull", "from": 0.8, "to": 1.3}, "in": {"type": "fade", "dur": 0.4}, "events": [{"e": "grow", "at": "bloom", "dur": 2.0}],
   "gfx": [kin("ONE TREE AT A TIME", ["TREE"], y=0.2, at="one"), {"t": "check", "at": "time", "y": 0.42, "r": 80}], "sfx": [S("bloom", "powerup", -10), S("time", "ding", -6)], "amb": {"name": "wind", "gain": -20}},
 ]}

# ---------------------------------------------------------------- 93 EVEREST
EV = lambda extra=(), **k: {"time": k.pop("time", "day"), "palette": "snow", "hills": 30, "snow": k.pop("snow", False), "fog": [200, 1400], "mountain": {"r": 70, "h": 110, "at": [0, 53, -200]}, "props": list(extra), **k}
CLIMBER = lambda **k: P("person", at=k.pop("at", [0, 0]), ry=k.pop("ry", 0.3), anim=k.pop("anim", {"walk": 0.4, "heavy": 0.6}), seed=3, o={"shirt": "#ff5a1a", "coat": "#ff5a1a"}, **k)
PLANS["what-if-everest"] = {"hook": {"line": "YOU CLIMBED", "hi": "MOUNT EVEREST?"}, "style": "cosmic",
 "highlight": ["third", "oxygen", "death", "adapt", "brain", "lungs", "thirty", "ten", "three", "price"],
 "music": [{"at": 0, "mood": "epic", "intensity": 0.65}, {"at": 2, "mood": "tension", "intensity": 0.8}, {"at": 5, "mood": "dark", "intensity": 0.65}, {"at": 8, "mood": "epic", "intensity": 0.7}],
 "shots": [
  {"line": 0, "scene": "Everest towers over the camp", "world": "land", "w": EV([P("tent", at=[-3, -4]), P("tent", at=[2, -6], o={"color": "#f2c21a"}), CLIMBER(ry=3.14, anim={"look": 0.3})], focus=[0, 35, -180], dist=230, height=-10),
   "cam": {"type": "push", "from": 1.1, "to": 0.92, "h": 4}, "sfx": [S(0, "riser", -12, 1.4), S("everest", "stinger", -8)], "amb": {"name": "wind", "gain": -16}},
  {"line": 1, "scene": "A climber gasping for air in thin oxygen", "world": "land", "w": EV([CLIMBER()], focus=[0, 1.5, 0], dist=6, height=1.4),
   "cam": {"type": "push"}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "bar", "label": "OXYGEN PER BREATH", "value": 0.33, "vt": "ONLY 1/3", "at": "third", "color": "#3fe0ff", "y": 0.22}], "sfx": [S("breath", "gasp_man", -10), S("third", "slide_down", -8)], "amb": {"name": "wind", "gain": -12}},
  {"line": 2, "scene": "Climbing past the 8,000 m line into the death zone", "world": "land", "w": EV([CLIMBER(), CLIMBER(at=[1.5, -3], ry=0.2)], focus=[0, 2, -1], dist=9, height=2, time="dusk"),
   "cam": {"type": "low", "h": 0.8, "up": 2}, "in": {"type": "whip", "dir": 1},
   "gfx": [{"t": "ct", "from": 7000, "to": 8000, "suffix": " M", "label": "ALTITUDE", "at": "eight", "dur": 0.8, "y": 0.2, "out": "death"}, {"t": "stamp", "text": "DEATH ZONE", "at": "death", "y": 0.22, "size": 110, "color": "#ff3b3b"}, {"t": "tint", "color": "#ff1010", "at": "death", "a": 0.18}],
   "sfx": [S("eight", "counter", -8), S("death", "dun_dun", -4)], "amb": {"name": "wind", "gain": -10}},
  {"line": 3, "scene": "The climber slows and slumps against the slope", "world": "land", "w": EV([CLIMBER(anim={"slump": 1})], focus=[0, 1.3, 0], dist=5.5, height=1.6, snow=True),
   "cam": {"type": "orbit", "from": -0.3, "to": 0.3}, "in": {"type": "cut"},
   "gfx": [{"t": "bar", "label": "BODY", "value": 0.25, "vt": "SHUTTING DOWN", "at": "shut", "color": "#ff3b3b", "y": 0.22}], "sfx": [S("adapt", "slowmo", -10), S("shut", "flatline", -14, 1)], "amb": {"name": "wind", "gain": -12}},
  {"line": 4, "scene": "Inside the body: a heart and blood straining", "world": "body", "w": {"kind": "blood", "dist": 10}, "cam": {"type": "push", "h": 0.3}, "in": {"type": "zoom"},
   "gfx": [{"t": "steps", "items": [{"label": "!", "text": "BRAIN SWELLING"}, {"label": "!", "text": "FLUID IN LUNGS"}], "at": "brain", "every": 0.7, "y": 0.16}], "sfx": [S("brain", "hit", -8), S("lungs", "hit", -8)], "amb": {"name": "heartbeat", "gain": -16}},
  {"line": 5, "scene": "A blizzard whips across the ridge", "world": "land", "w": EV([CLIMBER(anim={"shiver": 1})], focus=[0, 1.4, 0], dist=6.5, height=1.4, time="storm", snow=True),
   "cam": {"type": "push", "shake": [{"at": "winds", "amp": 0.5, "dur": 1.2}]}, "in": {"type": "whip", "dir": -1},
   "gfx": [{"t": "tint", "color": "#2a80ff", "at": "drop", "a": 0.22}, {"t": "ct", "from": 0, "to": -30, "suffix": "°C", "label": "AND BELOW", "at": "thirty", "dur": 0.8, "y": 0.2, "color": "#3fe0ff"}], "sfx": [S("drop", "freeze", -8), S("winds", "wind", -4, 2.5)], "amb": {"name": "wind", "gain": -8}},
  {"line": 6, "scene": "Summit-day push at dawn, a long line of climbers", "world": "land", "w": EV([CLIMBER(at=[0, 0]), CLIMBER(at=[1.2, -3]), CLIMBER(at=[2.4, -6]), CLIMBER(at=[3.6, -9])], focus=[1.5, 1.5, -4], dist=12, height=3, time="golden"),
   "cam": {"type": "slide", "h": 3}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "ct", "from": 0, "to": 10000, "suffix": " KCAL", "label": "SUMMIT DAY", "at": "ten", "dur": 1.0, "y": 0.2}], "sfx": [S("burn", "whoosh", -10), S("ten", "counter", -8)], "amb": {"name": "wind", "gain": -14}},
  {"line": 7, "scene": "A lonely ridge memorial under grey skies", "world": "land", "w": EV([P("flag", at=[0, 0], o={"color": "#ffd23f"}), P("box", rep={"n": 8, "area": [6, 3]}, at=[0, -1], o={"size": [0.5, 0.4, 0.5], "color": "#8a8a90"}, rj=3, seed=3)], focus=[0, 1.4, 0], dist=6, height=1.4, time="storm", snow=True),
   "cam": {"type": "push"}, "in": {"type": "fade", "dur": 0.4},
   "gfx": [{"t": "ct", "from": 0, "to": 300, "suffix": "+", "label": "LIVES LOST", "at": "three", "dur": 1.0, "y": 0.2, "color": "#ff3b3b"}], "sfx": [S("died", "sad_trombone", -16), S("three", "dun_dun", -8)], "amb": {"name": "wind", "gain": -12}},
  {"line": 8, "scene": "The climber stands on the summit, flag flying, arms raised", "world": "land", "w": {"time": "golden", "palette": "snow", "hills": 40, "fog": [200, 1400], "mountain": {"r": 40, "h": 60, "at": [-80, 20, -260]}, "props": [CLIMBER(anim={"cheer": 1}, ry=0), P("flag", at=[1.2, -0.5]), P("box", at=[0, 0], y=-3, o={"size": [6, 3, 6], "color": "#f4f8ff"}, ry=0.78)], "focus": [0, 1.4, 0], "dist": 7, "height": 0.6},
   "cam": {"type": "orbit", "from": -0.5, "to": 0.5, "h": 0.6}, "in": {"type": "flash", "dur": 0.35},
   "gfx": [kin("TOP OF THE WORLD", ["WORLD"], y=0.2, at="top"), {"t": "stamp", "text": "AT A PRICE", "at": "price", "y": 0.32, "size": 80, "color": "#ff3b3b"}], "sfx": [S("standing", "cheer", -12), S("price", "stinger", -6)], "amb": {"name": "wind", "gain": -16}},
 ]}

# ---------------------------------------------------------------- 94 UNDERGROUND
CAVE = lambda extra=(), anim=None, **k: {"kind": "dark", "props": [P("bed", at=[-2.6, -2.5]), P("desk", at=[2.6, -2.6], ry=0), P("person", at=[0, 0], ry=0.2, anim=anim or {"think": 1}, seed=8, name="me")] + list(extra), "focus": [0, 1.4, 0], "dist": 6.5, "height": 1.8, **k}
PLANS["what-if-underground"] = {"hook": {"line": "YOU LIVED", "hi": "UNDERGROUND?"}, "style": "cosmic",
 "highlight": ["sunlight", "clock", "forty", "vitamin", "bones", "immune", "mood", "loneliness", "fifty", "thirty", "daylight"],
 "music": [{"at": 0, "mood": "mystery", "intensity": 0.6}, {"at": 2, "mood": "tension", "intensity": 0.6}, {"at": 5, "mood": "sad", "intensity": 0.55}, {"at": 7, "mood": "hopeful", "intensity": 0.6}],
 "shots": [
  {"line": 0, "scene": "A dark underground bunker room, a man alone under a lamp", "world": "room", "w": CAVE(extra=[P("calendar", at=[0, -6], y=2.4, s=0.7)]),
   "cam": {"type": "push", "from": 1.3, "to": 0.9}, "gfx": [{"t": "ct", "from": 1, "to": 365, "suffix": " DAYS", "at": "year", "dur": 0.8, "y": 0.22}], "sfx": [S(0, "riser", -12, 1.4), S("underground", "dun_dun", -8)], "amb": {"name": "hum", "gain": -20}},
  {"line": 1, "scene": "Day and night flicker; the clock spins", "world": "room", "w": CAVE(anim={"slump": 0.5}), "cam": {"type": "orbit", "from": -0.4, "to": 0.4}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "chip", "text": "DAY? NIGHT?", "at": "day", "align": "center", "y": 0.2, "bg": "#7a4aff"}, {"t": "glitch", "at": "lose", "dur": 0.5}], "sfx": [S("clock", "clock", -6), S("lose", "glitch", -8)]},
  {"line": 2, "scene": "Inside a cave, a lone explorer's tent and lamp", "world": "room", "w": {"kind": "dark", "props": [P("tent", at=[0, -1.5], o={"color": "#f2c21a"}), P("glow", pos=[1.4, 1.2, 0], o={"color": "#ffcf8a", "size": 3, "opacity": 0.8}), P("person", at=[1.4, 0.4], ry=-0.4, anim={"sleep": 0}, seed=4), P("box", rep={"n": 14, "area": [14, 6]}, at=[0, -4], o={"size": [1.4, 1.2, 1.2], "color": "#4a4a52"}, rj=3, seed=2)], "focus": [0, 1, 0], "dist": 7},
   "cam": {"type": "push"}, "in": {"type": "whip", "dir": 1},
   "gfx": [{"t": "ct", "from": 24, "to": 48, "suffix": " HOUR DAYS", "at": "forty", "dur": 1.0, "y": 0.2}], "sfx": [S("cave", "dun_dun", -10), S("forty", "counter", -8)], "amb": {"name": "hum", "gain": -20}},
  {"line": 3, "scene": "Skin with no sunlight: vitamin D meter drains", "world": "room", "w": CAVE(dist=4.5), "cam": {"type": "push", "h": 1.6}, "in": {"type": "cut"},
   "gfx": [{"t": "bar", "label": "VITAMIN D", "value": 0.12, "vt": "RUNNING OUT", "at": "vitamin", "color": "#ffd23f", "y": 0.22}], "sfx": [S("vitamin", "slide_down", -8)]},
  {"line": 4, "scene": "Blood cells with fewer defenders", "world": "body", "w": {"kind": "blood", "drainEv": "drain", "dist": 10}, "cam": {"type": "slide", "h": 0.3}, "in": {"type": "zoom"}, "events": [{"e": "drain", "at": "immune", "dur": 2.0}],
   "gfx": [{"t": "steps", "items": [{"label": "↓", "text": "WEAKER BONES"}, {"label": "↓", "text": "IMMUNE SYSTEM"}], "at": "bones", "every": 1.2, "y": 0.16}], "sfx": [S("bones", "hit", -8), S("immune", "hit", -8)], "amb": {"name": "heartbeat", "gain": -18}},
  {"line": 5, "scene": "He sits alone on the bed, slumped, the room dimming", "world": "room", "w": CAVE(anim={"slump": 1}, dimEv="dim"), "cam": {"type": "pull", "from": 0.9, "to": 1.4, "h": 2.4}, "in": {"type": "fade", "dur": 0.4}, "events": [{"e": "dim", "at": "loneliness", "dur": 1.6}],
   "gfx": [kin("LONELINESS CREEPS IN", ["LONELINESS"], at="loneliness", color="#7a9aff")], "sfx": [S("mood", "slide_down", -10), S("loneliness", "sad_trombone", -16)]},
  {"line": 6, "scene": "A calendar: 58 real days vs 33 in his head", "world": "room", "w": CAVE(extra=[P("calendar", at=[0, -6], y=2.4, s=0.8)], anim={"think": 1}),
   "cam": {"type": "push", "h": 2}, "in": {"type": "whip", "dir": -1},
   "gfx": [{"t": "ct", "from": 0, "to": 58, "suffix": " DAYS", "label": "REALITY", "at": "fifty", "dur": 0.9, "y": 0.18, "out": "thirty"}, {"t": "ct", "from": 0, "to": 33, "suffix": " DAYS?", "label": "WHAT HE THOUGHT", "at": "thirty", "dur": 0.8, "y": 0.18, "color": "#ff3b3b"}],
   "sfx": [S("fifty", "counter", -8), S("thirty", "record_scratch", -8)]},
  {"line": 7, "scene": "He steps out of a cave into blinding daylight", "world": "land", "w": {"time": "day", "hills": 18, "props": [P("person", at=[0, 0], ry=0, anim={"think": 1}, seed=8), P("box", at=[0, -3], o={"size": [6, 4, 2], "color": "#5a5a62"}), P("box", at=[0, -2], o={"size": [2, 2.6, 0.4], "color": "#111111"}), P("tree", rep={"n": 8, "area": [30, 8]}, at=[0, -14], seed=2, s=1.4)], "focus": [0, 1.6, 0], "dist": 7},
   "cam": {"type": "push"}, "in": {"type": "flash", "dur": 0.6}, "gfx": [{"t": "flash", "at": "daylight", "dur": 0.5}, kin("EVEN DAYLIGHT HURTS", ["HURTS"], at="even", color="#ffd23f")], "sfx": [S("daylight", "shimmer", -6), S("hurt", "gasp_man", -10)], "amb": {"name": "wind", "gain": -22}},
  {"line": 8, "scene": "Standing in the warm sun, arms open", "world": "land", "w": {"time": "golden", "hills": 16, "props": [P("person", at=[0, 0], ry=0.2, anim={"armsUp": 1}, seed=8), P("tree", rep={"n": 10, "area": [36, 10]}, at=[0, -14], seed=5, s=1.4)], "focus": [0, 1.6, 0], "dist": 8, "height": 1.2},
   "cam": {"type": "crane", "from": 1, "to": 3}, "in": {"type": "fade", "dur": 0.4},
   "gfx": [kin("BUILT FOR SUNLIGHT", ["SUNLIGHT"], y=0.2, at="built"), {"t": "check", "at": "sunlight", "y": 0.42, "r": 80}], "sfx": [S("built", "angelic", -10), S("sunlight", "ding", -6)]},
 ]}

# ---------------------------------------------------------------- 95 QUIT SUGAR
SODA = [P("cup", at=[0.8, 0.1], y=1.06, o={"color": "#c0392b"}, name="soda")]
KIT = lambda extra=(), anim=None, **k: {"kind": "kitchen", "props": [P("table", at=[0, 0], o={"color": "#c8a878", "r": 1.6}), P("person", at=[0, -1.9], ry=0, anim=anim or {"think": 1}, seed=9, name="me")] + list(extra), "focus": [0, 1.4, 0], "dist": 5.5, "height": 1.8, **k}
CUBES = [P("box", rep={"n": 10, "area": [1.2, 0.8]}, at=[-0.2, 0.2], y=1.06, o={"size": [0.18, 0.18, 0.18], "color": "#ffffff"}, rj=3, seed=4)]
PLANS["what-if-quit-sugar"] = {"hook": {"line": "YOU QUIT SUGAR", "hi": "FOR A MONTH?"}, "style": "cosmic",
 "highlight": ["cravings", "headaches", "steady", "crashes", "hundreds", "belly", "sweeter", "teeth", "clearer", "soda"],
 "music": [{"at": 0, "mood": "playful", "intensity": 0.55}, {"at": 1, "mood": "tension", "intensity": 0.6}, {"at": 2, "mood": "hopeful", "intensity": 0.6}, {"at": 5, "mood": "playful", "intensity": 0.55}, {"at": 8, "mood": "triumph", "intensity": 0.6}],
 "shots": [
  {"line": 0, "scene": "Sugar cubes and a soda on the table get a big red X", "world": "room", "w": KIT(CUBES + SODA), "cam": {"type": "push", "from": 1.3, "to": 0.9},
   "gfx": [{"t": "xmark", "at": "sugar", "y": 0.5, "r": 110}], "sfx": [S(0, "riser", -12, 1.2), S("sugar", "record_scratch", -8)]},
  {"line": 1, "scene": "Rough first days: cravings and headaches", "world": "room", "w": KIT(anim={"slump": 1}), "cam": {"type": "orbit", "from": -0.4, "to": 0.4, "h": 1.8}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "steps", "items": [{"label": "1", "text": "CRAVINGS"}, {"label": "2", "text": "HEADACHES"}, {"label": "3", "text": "MOOD SWINGS"}], "at": "cravings", "every": 0.6, "y": 0.16}], "sfx": [S("cravings", "hit", -10), S("headaches", "hit", -10), S("swings", "boing", -10)]},
  {"line": 2, "scene": "Blood flowing smoothly, sugar steady", "world": "body", "w": {"kind": "blood", "dist": 11}, "cam": {"type": "slide", "h": 0.3}, "in": {"type": "zoom"},
   "gfx": [{"t": "bar", "label": "BLOOD SUGAR", "value": 0.5, "vt": "STEADY", "at": "steady", "color": "#3fe07a", "y": 0.22}, {"t": "xmark", "at": "crashes", "y": 0.42, "r": 70}], "sfx": [S("steady", "ding", -8), S("crashes", "pop", -8)], "amb": {"name": "heartbeat", "gain": -20}},
  {"line": 3, "scene": "Calories counter dropping", "world": "room", "w": KIT(SODA + [P("apple", at=[-0.6, 0.3], y=1.06)], anim={"talk": 1}), "cam": {"type": "push", "h": 1.6}, "in": {"type": "whip", "dir": 1},
   "gfx": [{"t": "ct", "from": 0, "to": 300, "suffix": " KCAL", "label": "CUT EVERY DAY", "at": "hundreds", "dur": 1.0, "y": 0.2}], "sfx": [S("cut", "swish", -8), S("hundreds", "counter", -8)]},
  {"line": 4, "scene": "A slimmer man stands proud on the scale", "world": "room", "w": {"kind": "home", "props": [P("box", at=[0, 0], o={"size": [1.2, 0.15, 1.2], "color": "#dddddd"}), P("person", at=[0, 0], y=0.15, ry=0, anim={"cheer": 1}, seed=9)], "focus": [0, 1.3, 0], "dist": 5.5},
   "cam": {"type": "low", "h": 0.6, "up": 1.4}, "in": {"type": "cut"}, "gfx": [kin("LOSE WEIGHT • SLIMMER BELLY", ["BELLY"], at="lose", size=90)], "sfx": [S("weight", "slide_down", -8), S("belly", "boing", -8)]},
  {"line": 5, "scene": "An apple looks brighter and sweeter", "world": "room", "w": KIT([P("apple", at=[0, 0.2], y=1.06, grow=["sweet", 1.8], name="apple"), P("apple", at=[0.6, -0.1], y=1.06, o={"color": "#7ac83a"}), P("apple", at=[-0.6, 0], y=1.06, o={"color": "#f2c21a"})], anim={"talk": 1}, dist=3.6, height=0.8, focus=[0, 1.3, 0]),
   "cam": {"type": "orbit", "from": -0.5, "to": 0.5}, "in": {"type": "flash", "dur": 0.3}, "events": [{"e": "sweet", "at": "fruit", "dur": 1.0}],
   "gfx": [{"t": "chip", "text": "TASTE BUDS RESET", "at": "taste", "align": "center", "y": 0.18, "bg": "#3fa04a", "out": "fruit"}, kin("FRUIT TASTES SWEETER", ["SWEETER"], at="fruit", color="#ffd23f")], "sfx": [S("reset", "powerup", -10), S("sweeter", "shimmer", -8)]},
  {"line": 6, "scene": "A big bright smile: healthier teeth", "world": "room", "w": {"kind": "clinic", "props": [P("person", at=[0, 0], ry=0, anim={"talk": 1}, seed=9, s=1.3)], "focus": [0, 2.2, 0], "dist": 3.4, "height": 0.2},
   "cam": {"type": "push"}, "in": {"type": "cut"}, "gfx": [kin("FEWER CAVITIES", ["CAVITIES"], at="fewer"), {"t": "check", "at": "cavities", "y": 0.42, "r": 80}], "sfx": [S("teeth", "ding", -8), S("cavities", "shimmer", -10)]},
  {"line": 7, "scene": "Glowing, clearer skin; he waves happily", "world": "room", "w": {"kind": "home", "props": [P("person", at=[0, 0], ry=0.2, anim={"wave": 1}, seed=9), P("glow", pos=[0, 1.9, 0.3], o={"color": "#fff2c0", "size": 2.0, "opacity": 0.35})], "focus": [0, 1.6, 0], "dist": 4.5},
   "cam": {"type": "push"}, "in": {"type": "whip", "dir": -1}, "gfx": [kin("CLEARER SKIN", ["CLEARER"], at="skin")], "sfx": [S("clearer", "shimmer", -8)]},
  {"line": 8, "scene": "He sips a soda and winces: way too sweet", "world": "room", "w": KIT(SODA, anim={"slump": 0.3}), "cam": {"type": "push", "from": 1.1, "to": 0.85}, "in": {"type": "flash", "dur": 0.35},
   "gfx": [{"t": "ret", "anchor": "soda", "r": 60, "at": "soda", "color": "#ff3b3b"}, kin("WAY TOO SWEET!", ["SWEET"], y=0.2, at="way", color="#ff3b3b")], "sfx": [S("soda", "pop", -8), S("sweet", "gasp_man", -8)]},
 ]}

if __name__ == "__main__":
    only = sys.argv[1:]
    for slug, plan in PLANS.items():
        if only and slug not in only: continue
        p = os.path.join(ROOT, "projects", slug, "story", "plan.json")
        json.dump(plan, open(p, "w"), indent=1, ensure_ascii=False); print("wrote", p)
