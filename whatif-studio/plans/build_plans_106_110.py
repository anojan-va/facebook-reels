#!/usr/bin/env python3
"""Writes story/plan.json for Reels 106-110 (science explainers, What-If 3D Studio, plan-driven shots)."""
import json, os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_plans import kin, S, P, crowd, ROOT

PLANS = {}
BOX = lambda size, color, em=None, ei=0.6, **k: P("box", o={"size": size, "color": color, **({"emissive": em, "ei": ei} if em else {})}, **k)
MUSIC = lambda a, b, c, d: [{"at": 0, "mood": a, "intensity": 0.6}, {"at": 3, "mood": b, "intensity": 0.55}, {"at": 6, "mood": c, "intensity": 0.6}, {"at": 8, "mood": d, "intensity": 0.65}]

# ---------------------------------------------------------------- 106 SEASONS
def EARTH(pos, r=1.0, sun=(0, 0, 0), axis=True, name=None, **k):
    sd = [round(sun[i] - pos[i], 3) for i in range(3)]
    out = [P("earth", pos=list(pos), o={"r": r, "sunDir": sd, "atmoStrength": 1.6}, name=name, **k)]
    if axis: out.append(BOX([0.05, r * 3.2, 0.05], "#ffd23f", "#ffd23f", 1.2, pos=list(pos), rz=0.41))
    return out
def ORBIT(n=4, R=6, r=0.75):
    out = []
    for i in range(n):
        a = i * 2 * math.pi / n + 0.4
        out += EARTH([round(R * math.cos(a), 2), 0, round(R * math.sin(a), 2)], r=r)
    return out
SUNC = {"earth": False, "sun": True, "sunR": 1.1, "sunAt": [0, 0, 0]}
LANDSUMMER = lambda extra=(), **k: {"time": "day", "skyCols": ["#0a3a9a", "#2a6ae0", "#8ab8f0"], "fogColor": "#8ab8f0", "hills": 14, "props": [P("tree", rep={"n": 14, "area": [44, 12]}, at=[0, -24], seed=2, s=1.5, o={"color": "#4ac04a"})] + list(extra), "focus": [0, 2.5, -6], "dist": 13, "height": 1, **k}
LANDSNOW = lambda extra=(), **k: {"time": "day", "palette": "snow", "hills": 14, "snow": True, "props": [P("pine", rep={"n": 18, "area": [44, 14]}, at=[0, -26], seed=3, s=1.6, o={"color": "#dfe8f0"})] + list(extra), "focus": [0, 2.5, -6], "dist": 13, "height": 1.5, **k}
PLANS["sci-seasons"] = {"hook": {"top": "WHY DO WE", "line": "HAVE", "hi": "SEASONS?"}, "style": "cosmic",
 "highlight": ["closer", "doesn't", "closest", "january", "tilted", "twenty", "same", "toward", "directly", "longer", "summer", "winter", "australia", "europe", "uranus", "side", "years"],
 "music": MUSIC("wonder", "mystery", "playful", "wonder"),
 "shots": [
  {"line": 0, "scene": "Tilted Earth glows in sunlight, its yellow axis visible", "world": "space", "w": {"earth": False, "props": EARTH([0, 0, 0], r=2, sun=(-60, 10, 40), name="earth"), "focus": [0, 0, 0], "dist": 9, "height": 0.5},
   "cam": {"type": "orbit", "d": 9, "from": -0.4, "to": 0.3}, "sfx": [S(0, "riser", -12, 1.4), S("seasons", "shimmer", -6)]},
  {"line": 1, "scene": "Earth drifts toward the Sun... then stops: wrong", "world": "space", "w": {**SUNC, "sunAt": [-7, 0, 0], "props": [P("earth", pos=[5, 0, 0], o={"r": 1.1, "sunDir": [-1, 0, 0.2]}, move=["close", [-4, 0, 0]])], "focus": [0, 0, 0], "dist": 16, "height": 1},
   "cam": {"type": "push", "from": 1.05, "to": 0.92}, "in": {"type": "flash", "dur": 0.3}, "events": [{"e": "close", "at": "closer", "dur": 1.4}],
   "gfx": [kin("CLOSER IN SUMMER?", ["SUMMER?"], at="closer", color="#ffd23f"), {"t": "stamp", "text": "WRONG", "at": "doesn't", "y": 0.62, "size": 110, "color": "#ff3b3b"}], "sfx": [S("closer", "whoosh", -10), S("doesn't", "record_scratch", -8)]},
  {"line": 2, "scene": "Snowy January landscape: yet Earth is nearest the Sun", "world": "land", "w": LANDSNOW(),
   "cam": {"type": "crane", "from": 0.5, "to": 3}, "in": {"type": "whip", "dir": 1},
   "gfx": [{"t": "chip", "text": "CLOSEST TO THE SUN", "at": "closest", "align": "center", "y": 0.18, "bg": "#e0602a"}, {"t": "stamp", "text": "JANUARY", "at": "january", "y": 0.27, "size": 96, "color": "#3fe0ff"}], "sfx": [S("closest", "pop", -8), S("january", "freeze", -8)], "amb": {"name": "wind", "gain": -22}},
  {"line": 3, "scene": "Earth with its tilted axis, the tilt angle highlighted", "world": "space", "w": {"earth": False, "props": EARTH([0, 0, 0], r=2.2, sun=(-60, 10, 40), name="earth") + [BOX([0.03, 7.0, 0.03], "#ffffff", "#ffffff", 0.8, pos=[0, 0, 0], show="tilt")], "focus": [0, 0, 0], "dist": 10, "height": 0},
   "cam": {"type": "push", "from": 1.1, "to": 0.9}, "in": {"type": "cut"}, "events": [{"e": "tilt", "at": "tilted", "dur": 0.4}],
   "gfx": [kin("EARTH IS TILTED", ["TILTED"], at="real", color="#ffd23f"), {"t": "stamp", "text": "23.5°", "at": "twenty", "y": 0.75, "size": 120, "color": "#ffd23f"}], "sfx": [S("tilted", "slide_down", -8), S("twenty", "impact", -8)]},
  {"line": 4, "scene": "Top view: Earth at four points of its orbit, every axis leaning the same way", "world": "space", "w": {**SUNC, "props": ORBIT(), "focus": [0, 0, 0], "dist": 15, "height": 11},
   "cam": {"type": "orbit", "d": 15, "h": 11, "from": -0.3, "to": 0.4}, "in": {"type": "zoom"},
   "gfx": [{"t": "chip", "text": "ONE ORBIT = ONE YEAR", "at": "orbit", "align": "center", "y": 0.16, "bg": "#7a4aff"}, kin("ALWAYS THE SAME WAY", ["SAME"], at="always", color="#ffd23f", y=0.26)], "sfx": [S("orbit", "whoosh", -8), S("same", "ding", -8)]},
  {"line": 5, "scene": "Bright summer day, sun high over green fields", "world": "land", "w": LANDSUMMER([P("person", at=[0, -5], ry=3.14, anim={"look": 0.5}), P("sun", pos=[8, 20, -80], o={"r": 6})], focus=[0, 4, -12], dist=14, height=-0.5),
   "cam": {"type": "crane", "from": 0.5, "to": 4}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "chip", "text": "DIRECT SUNLIGHT", "at": "directly", "align": "center", "y": 0.18, "bg": "#e0a02a"}, kin("LONGER DAYS", ["LONGER"], at="longer", color="#ffd23f", y=0.27), {"t": "tint", "color": "#ffb03a", "at": "sun", "a": 0.12}], "sfx": [S("toward", "whoosh", -10), S("directly", "shimmer", -6), S("longer", "ding", -8)], "amb": {"name": "wind", "gain": -26}},
  {"line": 6, "scene": "Summer meadow freezes into a winter snowscape", "world": "land", "w": LANDSNOW([P("person", at=[0, -4], ry=0, anim={"shiver": 1})], focus=[0, 1.8, -4], dist=7, height=0.6),
   "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "fade", "dur": 0.3},
   "gfx": [{"t": "tint", "color": "#ffb03a", "at": 0, "a": 0.35, "out": "winter"}, {"t": "stamp", "text": "SUMMER", "at": "summer", "y": 0.18, "size": 90, "color": "#ffd23f", "out": "six"}, {"t": "stamp", "text": "WINTER", "at": "winter", "y": 0.3, "size": 100, "color": "#3fe0ff"}], "sfx": [S("summer", "pop", -8), S("six", "tick", -10), S("winter", "freeze", -6)], "amb": {"name": "wind", "gain": -20}},
  {"line": 7, "scene": "Earth close up: north leaning away, south leaning in", "world": "space", "w": {"earth": False, "props": EARTH([0, 0, 0], r=2.2, sun=(-60, 0, 30)), "focus": [0, 0, 0], "dist": 8.5, "height": 0},
   "cam": {"type": "orbit", "d": 8.5, "from": 0.2, "to": -0.2}, "in": {"type": "whip", "dir": -1},
   "gfx": [{"t": "chip", "text": "EUROPE: WINTER ❄", "at": "europe", "align": "center", "y": 0.16, "bg": "#2a6aff"}, {"t": "chip", "text": "AUSTRALIA: SUMMER ☀", "at": "australia", "align": "center", "y": 0.8, "bg": "#e0602a"}], "sfx": [S("australia", "pop", -8), S("europe", "pop", -8)]},
  {"line": 8, "scene": "Uranus rolls on its side around the distant Sun", "world": "space", "w": {"earth": False, "props": [P("planet", pos=[0, 0, 0], o={"type": "neptune", "r": 2.2, "seed": 4}, rz=1.71, name="uranus"), BOX([0.05, 7.0, 0.05], "#ffd23f", "#ffd23f", 1.2, pos=[0, 0, 0], rz=1.71)], "focus": [0, 0, 0], "dist": 9, "height": 0.6},
   "cam": {"type": "pull", "from": 0.85, "to": 1.15}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "call", "anchor": "uranus", "text": "URANUS", "at": "uranus", "dx": 120, "dy": -300}, {"t": "ct", "from": 0, "to": 21, "suffix": " YEARS", "label": "ONE SEASON", "at": "season", "dur": 1.2, "y": 0.72}], "sfx": [S("uranus", "whoosh", -8), S("side", "slide_down", -8), S("years", "stinger", -6)]},
 ]}

# ---------------------------------------------------------------- 107 BRAIN FREEZE
KITCH = lambda extra=(), **k: {"kind": "kitchen", "props": [P("table", at=[0, 0.9], o={"r": 1.2, "color": "#8a6a4a"}), P("cup", pos=[0.8, 1.06, 0.7], s=0.9, o={"color": "#3a9aff"})] + list(extra), "focus": [0, 1.5, 0], "dist": 5, "height": 0.6, **k}
FACE = lambda extra=(), kind="kitchen", anim=None, ev=None, seed=4, **k: {"kind": kind, "props": [P("person", at=[0, 0], ry=0, anim=anim or {}, ev=ev or {}, seed=seed, name="face")] + list(extra), "focus": [0, 1.9, 0], "dist": 3.2, "height": 0.1, **k}
PLANS["sci-brain-freeze"] = {"hook": {"top": "WHY DO WE GET", "line": "BRAIN", "hi": "FREEZE?"}, "style": "cosmic",
 "highlight": ["icy", "roof", "blood", "shrink", "widen", "trigeminal", "forehead", "sphenopalatine", "simple", "tongue", "twist", "pain"],
 "music": MUSIC("playful", "mystery", "tension", "playful"),
 "shots": [
  {"line": 0, "scene": "Someone sips an icy drink and winces", "world": "room", "w": KITCH([P("person", at=[0, 0], ry=0, anim={"shiver": 1}, seed=4)]),
   "cam": {"type": "push", "from": 1.1, "to": 0.9}, "gfx": [{"t": "tint", "color": "#3a9aff", "at": "freeze", "a": 0.2}, {"t": "glitch", "at": "freeze", "dur": 0.3}], "sfx": [S(0, "gulp", -8), S("freeze", "freeze", -6)], "amb": {"name": "roomtone", "gain": -24}},
  {"line": 1, "scene": "Close on the face, mouth open: cold hits the roof of the mouth", "world": "room", "w": FACE([P("glow", pos=[0, 2.12, 0.4], o={"color": "#9fd8ff", "size": 0.35, "opacity": 0.9}, show="cold", twinkle=3, name="roof")], anim={"yawn": 0.35}),
   "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "whip", "dir": 1}, "events": [{"e": "cold", "at": "icy", "dur": 0.4}],
   "gfx": [{"t": "ret", "anchor": "roof", "r": 60, "at": "roof", "color": "#3fe0ff"}, kin("ROOF OF YOUR MOUTH", ["ROOF"], at="roof", color="#3fe0ff")], "sfx": [S("icy", "shimmer", -6), S("roof", "ding", -8)]},
  {"line": 2, "scene": "Inside: red blood cells rush through vessels toward the brain", "world": "body", "w": {"kind": "blood"},
   "cam": {"type": "push", "d": 8, "from": 1.1, "to": 0.85}, "in": {"type": "zoom"},
   "gfx": [kin("BLOOD VESSELS", ["BLOOD"], at="blood", color="#ff3b3b"), {"t": "chip", "text": "SUPPLYING YOUR BRAIN", "at": "supply", "align": "center", "y": 0.32, "bg": "#7a4aff"}], "sfx": [S("blood", "heartbeat", -8), S("brain", "pop", -8)]},
  {"line": 3, "scene": "The vessels clench in the cold, then swell back", "world": "body", "w": {"kind": "blood"},
   "cam": {"type": "pull", "d": 8, "from": 0.8, "to": 1.15, "shake": [{"at": "widen", "amp": 0.4, "dur": 0.8}]}, "in": {"type": "cut"},
   "gfx": [{"t": "tint", "color": "#3a9aff", "at": "shrink", "a": 0.35, "out": "widen"}, {"t": "stamp", "text": "SHRINK", "at": "shrink", "y": 0.2, "size": 96, "color": "#3fe0ff", "out": "widen"}, {"t": "stamp", "text": "WIDEN!", "at": "widen", "y": 0.3, "size": 110, "color": "#ff3b3b"}], "sfx": [S("shrink", "slide_down", -6), S("widen", "impact", -6)]},
  {"line": 4, "scene": "A giant nerve lights up with an electric signal", "world": "body", "w": {"kind": "neuron", "focus": [3, 0, -1], "dist": 11},
   "cam": {"type": "orbit", "from": -0.3, "to": 0.3, "h": 1.0}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "glitch", "at": "sets", "dur": 0.3}, kin("TRIGEMINAL NERVE", ["TRIGEMINAL"], at="trigeminal", color="#ffd23f")], "sfx": [S("sets", "buzz", -10), S("trigeminal", "powerup", -8)]},
  {"line": 5, "scene": "Close on the face: a red pain glow throbs on the forehead", "world": "room", "w": FACE([P("glow", pos=[0, 2.42, 0.38], o={"color": "#ff3b3b", "size": 0.7, "opacity": 0.85}, twinkle=5, show="pain", name="head")], anim={"shiver": 1}),
   "cam": {"type": "push", "from": 1.0, "to": 0.85, "shake": [{"at": "forehead", "amp": 0.3, "dur": 0.8}]}, "in": {"type": "whip", "dir": -1}, "events": [{"e": "pain", "at": "pain", "dur": 0.3}],
   "gfx": [{"t": "ret", "anchor": "head", "r": 80, "at": "forehead", "color": "#ff3b3b"}, kin("FROM YOUR FOREHEAD?", ["FOREHEAD?"], at="coming", color="#ff3b3b")], "sfx": [S("pain", "hit", -8), S("forehead", "dun_dun", -8)]},
  {"line": 6, "scene": "Neurons fire as the long scientific name appears", "world": "body", "w": {"kind": "neuron", "focus": [0, 0, -1], "dist": 12},
   "cam": {"type": "push", "from": 1.1, "to": 0.9}, "in": {"type": "zoom"},
   "gfx": [{"t": "stamp", "text": "SPHENOPALATINE", "at": "sphenopalatine", "y": 0.2, "size": 64, "color": "#ffd23f"}, {"t": "stamp", "text": "GANGLIONEURALGIA", "at": "ganglioneuralgia", "y": 0.27, "size": 60, "color": "#3fe0ff"}], "sfx": [S("scientists", "thinking", -12), S("sphenopalatine", "pop", -8), S("ganglioneuralgia", "boing", -8)]},
  {"line": 7, "scene": "Back in the kitchen, relief: tongue pressed up to warm the mouth", "world": "room", "w": FACE([P("glow", pos=[0, 2.12, 0.4], o={"color": "#ffb03a", "size": 0.6, "opacity": 0.8}, show="warm", twinkle=2)], anim={"look": 0.1}),
   "cam": {"type": "pull", "from": 0.9, "to": 1.1}, "in": {"type": "fade", "dur": 0.3}, "events": [{"e": "warm", "at": "warm", "dur": 0.5}],
   "gfx": [{"t": "check", "at": "simple", "y": 0.72, "r": 60}, kin("TONGUE TO THE ROOF", ["TONGUE"], at="press", color="#ffd23f"), {"t": "tint", "color": "#ffb03a", "at": "warm", "a": 0.18}], "sfx": [S("simple", "ding", -8), S("press", "pop", -8), S("warm", "shimmer", -8)]},
  {"line": 8, "scene": "Inside the calm brain: neurons glow softly", "world": "body", "w": {"kind": "neuron", "focus": [3, 0, -1], "dist": 13},
   "cam": {"type": "pull", "from": 0.85, "to": 1.15}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "stamp", "text": "TWIST", "at": "twist", "y": 0.18, "size": 80, "color": "#ff3b3b"}, kin("YOUR BRAIN CAN'T FEEL PAIN", ["PAIN"], at="brain", color="#ffd23f", y=0.28)], "sfx": [S("twist", "record_scratch", -8), S("pain", "stinger", -6)]},
 ]}

# ---------------------------------------------------------------- 108 GOOSEBUMPS
SKINC = ["#f0c0a0", "#e8b090", "#e8b090"]
def SKIN(state="flat", extra=(), **k):
    hairs_flat = BOX([0.05, 1.3, 0.05], "#3a2418", pos=None, rep={"n": 46, "area": [9, 9]}, at=[0, 0], y=0.12, rz=1.35, seed=8)
    hairs_up = BOX([0.05, 1.3, 0.05], "#3a2418", rep={"n": 46, "area": [9, 9]}, at=[0, 0], y=0.75, seed=8)
    bumps = BOX([0.42, 0.22, 0.42], "#e0a080", rep={"n": 46, "area": [9, 9]}, at=[0, 0], y=0.05, seed=8)
    for d in (hairs_flat, hairs_up, bumps): d.pop("pos", None)
    if state == "flat": props = [hairs_flat]
    elif state == "rise": hairs_flat["hide"] = "up"; hairs_up.update(show="up", pop=True); bumps.update(show="up", pop=True); props = [hairs_flat, hairs_up, bumps]
    elif state == "grow": hairs_up.update(grow=["regrow", 1.7]); props = [hairs_up, bumps]
    return {"time": "day", "terrain": False, "ground": "#eab496", "skyCols": SKINC, "fogColor": "#e8b090", "props": props + list(extra), "focus": [0, 0.3, 0], "dist": 5.5, "height": 5.5, **k}
PLANS["sci-goosebumps"] = {"hook": {"top": "WHY DO", "line": "WE GET", "hi": "GOOSEBUMPS?"}, "style": "cosmic",
 "highlight": ["muscle", "cold", "scared", "adrenaline", "tighten", "upright", "bumps", "warm", "bigger", "cat", "lost", "music", "moves", "grow"],
 "music": MUSIC("mystery", "wonder", "playful", "hopeful"),
 "shots": [
  {"line": 0, "scene": "A person shivers in the snow", "world": "land", "w": LANDSNOW([P("person", at=[0, 0], ry=0, anim={"shiver": 1})], focus=[0, 1.6, 0], dist=6, height=0.6),
   "cam": {"type": "push", "from": 1.1, "to": 0.9}, "gfx": [{"t": "tint", "color": "#3a9aff", "at": 0.2, "a": 0.14}], "sfx": [S(0, "riser", -12, 1.4), S("goosebumps", "freeze", -6)], "amb": {"name": "wind", "gain": -20}},
  {"line": 1, "scene": "Extreme close-up on skin: hairs lie flat, each with a tiny muscle", "world": "land", "w": SKIN("flat", [P("glow", pos=[0.4, 0.15, 0.9], o={"color": "#ff3b3b", "size": 0.6, "opacity": 0.9}, twinkle=3, show="mus", name="muscle")]),
   "cam": {"type": "push", "from": 1.1, "to": 0.9}, "in": {"type": "zoom"}, "events": [{"e": "mus", "at": "tiny", "dur": 0.3}],
   "gfx": [{"t": "call", "anchor": "muscle", "text": "TINY MUSCLE", "at": "muscle", "dx": 140, "dy": -260}, kin("EVERY HAIR", ["HAIR"], at="every", color="#ffd23f")], "sfx": [S("every", "whoosh", -10), S("muscle", "pop", -8)]},
  {"line": 2, "scene": "Adrenaline floods through the bloodstream", "world": "body", "w": {"kind": "blood"},
   "cam": {"type": "push", "d": 8, "from": 1.1, "to": 0.85, "shake": [{"at": "adrenaline", "amp": 0.4, "dur": 0.8}]}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "steps", "items": [{"label": "1", "text": "COLD"}, {"label": "2", "text": "SCARED"}], "at": "cold", "every": 0.5, "y": 0.16}, kin("ADRENALINE", ["ADRENALINE"], at="adrenaline", color="#ffd23f", y=0.32)], "sfx": [S("cold", "blip", -8), S("scared", "dun_dun", -8), S("adrenaline", "powerup", -6)]},
  {"line": 3, "scene": "Skin close-up: hairs snap upright and bumps rise", "world": "land", "w": SKIN("rise"),
   "cam": {"type": "push", "from": 1.05, "to": 0.9, "shake": [{"at": "pulling", "amp": 0.3, "dur": 0.6}]}, "in": {"type": "cut"}, "events": [{"e": "up", "at": "pulling", "dur": 0.8}],
   "gfx": [kin("HAIRS STAND UP", ["UP"], at="pulling", color="#ffd23f"), {"t": "stamp", "text": "GOOSEBUMPS!", "at": "bumps", "y": 0.3, "size": 90, "color": "#ff8a1a"}], "sfx": [S("tighten", "slide_up", -8), S("pulling", "swish", -6), S("bumps", "pop", -6)]},
  {"line": 4, "scene": "A hairy ancestor in the cold, wrapped in a glow of warm air", "world": "land", "w": LANDSNOW([P("person", at=[0, 0], ry=0.3, o={"color": "#7a4a2a"}, seed=7), P("glow", pos=[0, 1.2, 0], o={"color": "#ff8a3a", "size": 3.2, "opacity": 0.4}, show="warm", pop=True)], focus=[0, 1.4, 0], dist=6.5, height=0.8),
   "cam": {"type": "orbit", "d": 6.5, "from": -0.3, "to": 0.3}, "in": {"type": "whip", "dir": 1}, "events": [{"e": "warm", "at": "trapped", "dur": 1.0}],
   "gfx": [{"t": "chip", "text": "OUR HAIRY ANCESTORS", "at": "hairy", "align": "center", "y": 0.16, "bg": "#7a4aff"}, kin("TRAPPED WARM AIR", ["WARM"], at="trapped", color="#ff8a1a", y=0.26)], "sfx": [S("ancestors", "whoosh", -10), S("warm", "shimmer", -6)], "amb": {"name": "wind", "gain": -24}},
  {"line": 5, "scene": "A startled furry pet puffs up to look bigger", "world": "room", "w": {"kind": "home", "props": [P("bear", at=[0, 0.4], ry=0.4, s=0.32, o={"color": "#4a4a4a"}, grow=["puff", 1.6], name="pet")], "focus": [0, 0.6, 0.4], "dist": 4.2, "height": 0.6},
   "cam": {"type": "push", "from": 1.05, "to": 0.9, "shake": [{"at": "puffing", "amp": 0.3, "dur": 0.5}]}, "in": {"type": "flash", "dur": 0.3}, "events": [{"e": "puff", "at": "bigger", "dur": 0.6}],
   "gfx": [kin("LOOK BIGGER", ["BIGGER"], at="bigger", color="#ffd23f"), {"t": "stamp", "text": "PUFF!", "at": "puffing", "y": 0.3, "size": 100, "color": "#ff3b3b"}], "sfx": [S("scared", "dun_dun", -10), S("bigger", "boing", -8), S("puffing", "pop", -6)]},
  {"line": 6, "scene": "A modern person shrugs in the cold, hairless skin barely helps", "world": "land", "w": LANDSNOW([P("person", at=[0, 0], ry=0, anim={"shiver": 1}, seed=3)], focus=[0, 1.5, 0], dist=6, height=0.5),
   "cam": {"type": "pull", "from": 0.9, "to": 1.1}, "in": {"type": "fade", "dur": 0.3},
   "gfx": [{"t": "chip", "text": "MOST HAIR: GONE", "at": "lost", "align": "center", "y": 0.16, "bg": "#2a6aff"}, kin("BARELY DOES ANYTHING", ["BARELY"], at="barely", color="#3fe0ff", y=0.26)], "sfx": [S("lost", "sad_trombone", -12), S("barely", "pop", -10)], "amb": {"name": "wind", "gain": -24}},
  {"line": 7, "scene": "In a dark room, music swirls around a listener", "world": "room", "w": {"kind": "dark", "props": [P("person", at=[0, 0], ry=0, anim={"look": 0.25}, seed=6), P("glow", rep={"n": 26, "area": [5, 3]}, at=[0, 0.5], y=1.0, o={"color": "#b07aff", "size": 0.35, "opacity": 0.9}, twinkle=3, move=["notes", [0, 2.2, 0]], seed=4)], "focus": [0, 1.6, 0], "dist": 5, "height": 0.6},
   "cam": {"type": "orbit", "d": 5, "from": -0.4, "to": 0.4}, "in": {"type": "zoom"}, "events": [{"e": "notes", "at": "music", "dur": 3.0}],
   "gfx": [kin("MUSIC THAT MOVES YOU", ["MUSIC"], at="music", color="#b07aff"), {"t": "chip", "text": "CHILLS", "at": "moves", "align": "center", "y": 0.32, "bg": "#7a4aff"}], "sfx": [S("music", "shimmer", -6), S("moves", "angelic", -10)]},
  {"line": 8, "scene": "Skin close-up: new hairs grow taller", "world": "land", "w": SKIN("grow"),
   "cam": {"type": "pull", "from": 0.85, "to": 1.1}, "in": {"type": "flash", "dur": 0.3}, "events": [{"e": "regrow", "at": "grow", "dur": 1.2}],
   "gfx": [{"t": "chip", "text": "NEW STUDY", "at": "scientists", "align": "center", "y": 0.16, "bg": "#2a9a4a"}, kin("HELP HAIR GROW BACK", ["GROW"], at="help", color="#3fe07a", y=0.26)], "sfx": [S("found", "idea", -8), S("grow", "powerup", -6)]},
 ]}

# ---------------------------------------------------------------- 109 ONIONS
ONION = lambda **k: P("apple", o={"color": "#9a3a72"}, s=k.pop("s", 2.2), name=k.pop("name", "onion"), **k)
def KNIFE(ev="cut", pos=None):
    x, y, z = 0.95, 1.45, 0.25
    return [BOX([0.75, 0.22, 0.03], "#e8ecf2", "#5a6070", 0.5, pos=[x, y, z], move=[ev, [-0.45, 0, 0]]), BOX([0.45, 0.13, 0.08], "#2a1a12", pos=[x + 0.6, y + 0.04, z], move=[ev, [-0.45, 0, 0]])]
BOARD = lambda: [P("table", at=[0, 0], o={"r": 1.4, "color": "#8a6a4a"}), BOX([1.6, 0.05, 1.0], "#c89a5a", pos=[0, 1.08, 0])]
LAB = lambda extra=(), **k: {"kind": "dark", "props": list(extra), "focus": [0, 1.2, 0], "dist": 6, "height": 0.4, **k}
PLANS["sci-onions"] = {"hook": {"top": "WHY DO ONIONS", "line": "MAKE YOU", "hi": "CRY?"}, "style": "cosmic",
 "highlight": ["cut", "thousands", "cells", "chemicals", "mix", "react", "gas", "eyes", "irritates", "sting", "tears", "chill", "sharp", "defence"],
 "music": MUSIC("playful", "mystery", "tension", "playful"),
 "shots": [
  {"line": 0, "scene": "Kitchen: an onion on a chopping board, a knife ready", "world": "room", "w": {"kind": "kitchen", "props": BOARD() + [ONION(pos=[0, 1.1, 0])] + KNIFE("chop") + [], "focus": [0, 1.3, 0], "dist": 3.6, "height": 0.9},
   "cam": {"type": "push", "from": 1.1, "to": 0.9}, "events": [{"e": "chop", "at": "cry", "dur": 0.3}], "gfx": [{"t": "tint", "color": "#3a9aff", "at": "cry", "a": 0.12}], "sfx": [S(0, "riser", -12, 1.2), S("cry", "hit", -8)], "amb": {"name": "roomtone", "gain": -24}},
  {"line": 1, "scene": "The knife slices in and tiny cells burst open", "world": "room", "w": {"kind": "kitchen", "props": BOARD() + [ONION(pos=[0, 1.1, 0])] + KNIFE("cut", (0.1, 2.0, 0.3)) + [P("glow", rep={"n": 40, "area": [1.4, 1.0]}, at=[0, 0], y=1.4, o={"color": "#fff0b0", "size": 0.18, "opacity": 0.95}, show="burst", rnd=True, seed=5)], "focus": [0, 1.3, 0], "dist": 2.8, "height": 0.6},
   "cam": {"type": "push", "from": 1.0, "to": 0.85, "shake": [{"at": "cut", "amp": 0.25, "dur": 0.4}]}, "in": {"type": "whip", "dir": 1}, "events": [{"e": "cut", "at": "cut", "dur": 0.4}, {"e": "burst", "at": "break", "dur": 1.2}],
   "gfx": [kin("THOUSANDS OF TINY CELLS", ["CELLS"], at="thousands", color="#ffd23f")], "sfx": [S("cut", "hit", -6), S("break", "glass_break", -14), S("thousands", "pop", -8)]},
  {"line": 2, "scene": "Two kinds of chemicals, once separate, flow together", "world": "room", "w": LAB([P("glow", rep={"n": 14, "area": [0.7, 2.4]}, at=[-0.9, 0], y=1.2, o={"color": "#ffd23f", "size": 0.7, "opacity": 0.95}, twinkle=2, move=["mix", [0.8, 0, 0]], seed=2), P("glow", rep={"n": 14, "area": [0.7, 2.4]}, at=[0.9, 0], y=1.2, o={"color": "#b07aff", "size": 0.7, "opacity": 0.95}, twinkle=2, move=["mix", [-0.8, 0, 0]], seed=3)]),
   "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "zoom"}, "events": [{"e": "mix", "at": "suddenly", "dur": 1.4}],
   "gfx": [{"t": "chip", "text": "KEPT APART", "at": "kept", "align": "center", "y": 0.16, "bg": "#7a4aff"}, kin("THEY MIX", ["MIX"], at="mix", color="#ffd23f", y=0.26)], "sfx": [S("kept", "blip", -8), S("mix", "swish", -6)]},
  {"line": 3, "scene": "A reaction flashes and a green gas forms", "world": "room", "w": LAB([P("glow", pos=[0, 1.2, 0], o={"color": "#ffffff", "size": 2.2, "opacity": 0.8}, show="react", pop=True), P("glow", rep={"n": 30, "area": [2.5, 1.5]}, at=[0, 0], y=1.0, o={"color": "#7aff6a", "size": 0.55, "opacity": 0.8}, twinkle=2, show="gas", rnd=True, move=["gas", [0, 2.0, 0]], seed=6)]),
   "cam": {"type": "pull", "from": 0.9, "to": 1.1}, "in": {"type": "flash", "dur": 0.3}, "events": [{"e": "react", "at": "react", "dur": 0.4}, {"e": "gas", "at": "invisible", "dur": 2.4}],
   "gfx": [kin("AN INVISIBLE GAS", ["GAS"], at="invisible", color="#7aff6a"), {"t": "chip", "text": "SYN-PROPANETHIAL-S-OXIDE", "at": "syn", "align": "center", "y": 0.32, "bg": "#2a9a4a"}], "sfx": [S("react", "impact", -8), S("gas", "shimmer", -6), S("syn", "boing", -10)]},
  {"line": 4, "scene": "Green gas drifts up from the board toward the cook's face", "world": "room", "w": {"kind": "kitchen", "props": BOARD() + [ONION(pos=[0.5, 1.1, 0.6], s=1.1), P("person", at=[0, -0.6], ry=0, seed=4), P("glow", rep={"n": 24, "area": [1.2, 0.6]}, at=[0, 0.6], y=1.2, o={"color": "#7aff6a", "size": 0.35, "opacity": 0.75}, twinkle=2, move=["rise", [0, 0.75, -0.5]], seed=7)], "focus": [0, 1.9, 0], "dist": 4.2, "height": 0.5},
   "cam": {"type": "crane", "from": -0.2, "to": 0.4}, "in": {"type": "cut"}, "events": [{"e": "rise", "at": "drifts", "dur": 2.0}],
   "gfx": [kin("STRAIGHT TO YOUR EYES", ["EYES"], at="reaches", color="#7aff6a")], "sfx": [S("drifts", "whoosh", -10), S("eyes", "ding", -8)]},
  {"line": 5, "scene": "Close on the face: eyes sting", "world": "room", "w": FACE(kind="kitchen", anim={"shiver": 1}, extra=[P("glow", pos=[x, 2.28, 0.4], o={"color": "#ff5a3a", "size": 0.3, "opacity": 0.8}, twinkle=6, show="sting") for x in (-0.11, 0.11)]),
   "cam": {"type": "push", "from": 1.0, "to": 0.85, "shake": [{"at": "sting", "amp": 0.3, "dur": 0.6}]}, "in": {"type": "whip", "dir": -1}, "events": [{"e": "sting", "at": "irritates", "dur": 0.3}],
   "gfx": [{"t": "tint", "color": "#ff3010", "at": "irritates", "a": 0.18}, {"t": "glitch", "at": "sting", "dur": 0.3}, {"t": "stamp", "text": "STING!", "at": "sting", "y": 0.2, "size": 110, "color": "#ff3b3b"}], "sfx": [S("irritates", "buzz", -10), S("sting", "punch", -6)]},
  {"line": 6, "scene": "Tears stream down to wash the gas away", "world": "room", "w": FACE(kind="kitchen", extra=[P("glow", pos=[x, 2.22, 0.42], o={"color": "#6ac8ff", "size": 0.16, "opacity": 0.95}, move=["tears", [0, -0.35, 0]], show="tears") for x in (-0.1, 0.1)]),
   "cam": {"type": "push", "from": 0.95, "to": 0.85}, "in": {"type": "fade", "dur": 0.3}, "events": [{"e": "tears", "at": "flood", "dur": 1.6}],
   "gfx": [kin("TEARS WASH IT AWAY", ["TEARS"], at="flood", color="#3fe0ff")], "sfx": [S("flood", "slide_down", -8), S("wash", "swish", -8)]},
  {"line": 7, "scene": "Pro tip: a chilled onion and a sharp knife", "world": "room", "w": {"kind": "kitchen", "props": BOARD() + [ONION(pos=[0, 1.1, 0])] + KNIFE("slice", (0.1, 2.0, 0.3)) + [P("glow", rep={"n": 10, "area": [1, 1]}, at=[0, 0], y=1.5, o={"color": "#bfe8ff", "size": 0.25, "opacity": 0.8}, twinkle=3, seed=2)], "focus": [0, 1.3, 0], "dist": 3.2, "height": 0.8},
   "cam": {"type": "orbit", "d": 3.2, "from": -0.4, "to": 0.4}, "in": {"type": "zoom"}, "events": [{"e": "slice", "at": "sharp", "dur": 0.4}],
   "gfx": [{"t": "steps", "items": [{"label": "1", "text": "CHILL IT FIRST"}, {"label": "2", "text": "SHARP KNIFE"}], "at": "chill", "every": 1.2, "y": 0.16}, {"t": "check", "at": "fewer", "y": 0.42, "r": 60}], "sfx": [S("chill", "freeze", -8), S("sharp", "swish", -6), S("fewer", "ding", -8)]},
  {"line": 8, "scene": "In a field, an animal sniffs a wild onion and backs off", "world": "land", "w": {"time": "day", "hills": 12, "props": [ONION(pos=[0, 0, 0], s=3.0), P("bear", at=[2.6, 0], ry=-1.57, s=0.4, o={"color": "#8a5a2a"}, move=["back", [1.6, 0, 0]]), P("tree", rep={"n": 8, "area": [30, 8]}, at=[0, -12], seed=4, s=1.3)], "focus": [1, 1.0, 0], "dist": 7, "height": 1.2},
   "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "flash", "dur": 0.3}, "events": [{"e": "back", "at": "stop", "dur": 1.0}],
   "gfx": [kin("DEFENCE SYSTEM", ["DEFENCE"], at="defence", color="#ff8a1a"), {"t": "stamp", "text": "BACK OFF!", "at": "stop", "y": 0.3, "size": 90, "color": "#ff3b3b"}], "sfx": [S("defence", "stinger", -6), S("stop", "boing", -8)], "amb": {"name": "wind", "gain": -26}},
 ]}

# ---------------------------------------------------------------- 110 SNEEZE
SPRAY = lambda ev, n=50, at=(0.4, 0), y=1.75, d=(8, 0.4, 0), color="#bfe8ff", seed=4: P("glow", rep={"n": n, "area": [0.6, 1.2]}, at=list(at), y=y, o={"color": color, "size": 0.3, "opacity": 0.95}, show=ev, move=[ev, list(d)], seed=seed)
PLANS["sci-sneeze"] = {"hook": {"top": "WHY DO", "line": "WE", "hi": "SNEEZE?"}, "style": "cosmic",
 "highlight": ["clearing", "dust", "pollen", "germs", "alarm", "reflex", "breath", "tightens", "shut", "blasts", "eight", "sunlight", "photic", "four", "heart", "myth"],
 "music": MUSIC("playful", "mystery", "tension", "playful"),
 "shots": [
  {"line": 0, "scene": "Someone at home winds up for a huge sneeze, then sprays droplets", "world": "room", "w": {"kind": "home", "props": [P("person", at=[0, 0], ry=1.57, ev={"yawn": "wind"}, seed=4), SPRAY("achoo", at=(0.45, 0), y=2.15, d=(1.6, -0.3, 0.8))], "focus": [0.75, 1.8, 0], "dist": 4.6, "height": 0.3},
   "cam": {"type": "push", "from": 1.1, "to": 0.9, "shake": [{"at": "sneeze", "amp": 0.4, "dur": 0.5}]}, "events": [{"e": "wind", "at": "why", "dur": 0.8}, {"e": "achoo", "at": "sneeze", "dur": 0.8}],
   "gfx": [{"t": "flash", "at": "sneeze", "dur": 0.2, "color": "#ffffff"}], "sfx": [S(0, "riser", -12, 1.0), S("sneeze", "punch", -6)], "amb": {"name": "roomtone", "gain": -24}},
  {"line": 1, "scene": "Close on the face, nose in focus", "world": "room", "w": FACE(kind="home", extra=[P("glow", pos=[0, 2.2, 0.42], o={"color": "#ffd23f", "size": 0.3, "opacity": 0.8}, twinkle=3, name="nose")]),
   "cam": {"type": "push", "from": 1.0, "to": 0.85}, "in": {"type": "whip", "dir": 1},
   "gfx": [{"t": "ret", "anchor": "nose", "r": 60, "at": "nose", "color": "#ffd23f"}, kin("NOSE CLEANER", ["CLEANER"], at="clearing", color="#3fe0ff")], "sfx": [S("clearing", "swish", -8), S("nose", "ding", -8)]},
  {"line": 2, "scene": "Dust and pollen drift through a sunny garden", "world": "land", "w": {"time": "day", "hills": 12, "props": [P("person", at=[0, 0], ry=0.4, seed=4), P("glow", rep={"n": 60, "area": [10, 6]}, at=[0, 1], y=1.8, o={"color": "#ffe07a", "size": 0.18, "opacity": 0.95}, twinkle=2, drive=[0.6, 0], wrap=12, seed=3), P("tree", rep={"n": 10, "area": [30, 8]}, at=[0, -10], seed=5, s=1.3)], "focus": [0, 1.6, 0], "dist": 6, "height": 0.4},
   "cam": {"type": "slide"}, "in": {"type": "cut"},
   "gfx": [{"t": "steps", "items": [{"label": "1", "text": "DUST"}, {"label": "2", "text": "POLLEN"}, {"label": "3", "text": "GERMS"}], "at": "dust", "every": 0.45, "y": 0.16}, {"t": "stamp", "text": "ALARM!", "at": "alarm", "y": 0.36, "size": 90, "color": "#ff3b3b"}], "sfx": [S("dust", "blip", -8), S("pollen", "blip", -8), S("germs", "blip", -8), S("alarm", "notification", -6)], "amb": {"name": "wind", "gain": -26}},
  {"line": 3, "scene": "Inside the brain, a reflex signal fires", "world": "body", "w": {"kind": "neuron", "focus": [3, 0, -1], "dist": 11},
   "cam": {"type": "orbit", "from": -0.3, "to": 0.3, "h": 1.0}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "glitch", "at": "fires", "dur": 0.3}, kin("A REFLEX YOU CAN'T STOP", ["CAN'T"], at="reflex", color="#ff3b3b")], "sfx": [S("fires", "buzz", -8), S("stop", "stinger", -8)]},
  {"line": 4, "scene": "Close-up: deep breath in, eyes squeezing shut", "world": "room", "w": FACE(kind="home", ev={"yawn": "breath"}),
   "cam": {"type": "push", "from": 1.0, "to": 0.85}, "in": {"type": "zoom"}, "events": [{"e": "breath", "at": "deep", "dur": 3.2}],
   "gfx": [{"t": "steps", "items": [{"label": "1", "text": "DEEP BREATH"}, {"label": "2", "text": "CHEST TIGHTENS"}, {"label": "3", "text": "EYES SHUT"}], "at": "deep", "every": 0.9, "y": 0.14}], "sfx": [S("deep", "slide_up", -8), S("tightens", "tick", -8), S("shut", "pop", -8)]},
  {"line": 5, "scene": "Wide: a sneeze sprays droplets clear across the room", "world": "room", "w": {"kind": "home", "props": [P("person", at=[-0.7, 0], ry=2.5, seed=4), SPRAY("blast", n=90, at=(-0.45, -0.3), y=2.1, d=(1.6, -1.0, -6)), SPRAY("blast", n=40, at=(-0.45, -0.3), y=2.1, d=(1.0, 0.2, -4.5), color="#ffffff", seed=9)], "focus": [0, 1.5, -2], "dist": 7, "height": 0.8},
   "cam": {"type": "slide", "shake": [{"at": "blasts", "amp": 0.5, "dur": 0.6}]}, "in": {"type": "whip", "dir": -1}, "events": [{"e": "blast", "at": "blasts", "dur": 2.6}],
   "gfx": [{"t": "flash", "at": "blasts", "dur": 0.2, "color": "#ffffff"}, {"t": "ct", "from": 0, "to": 8, "suffix": " METRES", "label": "DROPLETS CAN FLY", "at": "eight", "dur": 1.0, "y": 0.2}], "sfx": [S("blasts", "punch", -6), S("spraying", "whoosh", -8), S("eight", "counter", -10)]},
  {"line": 6, "scene": "Stepping into bright sunlight triggers a sneeze", "world": "land", "w": {"time": "day", "skyCols": ["#0a3a9a", "#2a6ae0", "#8ab8f0"], "fogColor": "#8ab8f0", "hills": 12, "props": [P("person", at=[0, -5], ry=3.14, anim={"look": 0.5}, seed=4), P("sun", pos=[6, 18, -70], o={"r": 6}), P("tree", rep={"n": 10, "area": [30, 8]}, at=[0, -12], seed=6, s=1.3)], "focus": [0, 4, -12], "dist": 14, "height": -0.5},
   "cam": {"type": "crane", "from": 0.5, "to": 3}, "in": {"type": "flash", "dur": 0.4},
   "gfx": [{"t": "flash", "at": "sunlight", "dur": 0.4, "color": "#fff4c0"}, {"t": "chip", "text": "PHOTIC SNEEZE REFLEX", "at": "photic", "align": "center", "y": 0.2, "bg": "#e0a02a"}], "sfx": [S("sunlight", "shimmer", -6), S("photic", "ding", -8)], "amb": {"name": "wind", "gain": -26}},
  {"line": 7, "scene": "Four people in a row; one lights up", "world": "room", "w": {"kind": "office", "props": [P("person", row={"n": 4, "dx": 1.3}, at=[0, 0], ry=0, seed=3), P("glow", pos=[1.95, 2.4, 0], o={"color": "#ffd23f", "size": 1.4, "opacity": 0.9}, show="one", pop=True, name="one")], "focus": [0, 1.3, 0], "dist": 7, "height": 0.6},
   "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "cut"}, "events": [{"e": "one", "at": "one", "dur": 0.4}],
   "gfx": [{"t": "stamp", "text": "1 IN 4", "at": "one", "y": 0.2, "size": 120, "color": "#ffd23f"}, {"t": "ret", "anchor": "one", "r": 60, "at": "four", "color": "#ffd23f"}], "sfx": [S("one", "pop", -6), S("four", "ding", -8)]},
  {"line": 8, "scene": "A heart keeps beating steadily: the myth busted", "world": "body", "w": {"kind": "heart"},
   "cam": {"type": "push", "d": 16, "from": 1.1, "to": 0.9}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [kin("YOUR HEART DOESN'T STOP", ["DOESN'T"], at="heart", color="#ff3b3b"), {"t": "stamp", "text": "MYTH", "at": "myth", "y": 0.78, "size": 120, "color": "#ffd23f"}], "sfx": [S("heart", "heartbeat", -6), S("myth", "record_scratch", -6)]},
 ]}

if __name__ == "__main__":
    only = sys.argv[1:] or list(PLANS)
    for name in only:
        out = os.path.join(ROOT, "projects", name, "story", "plan.json"); os.makedirs(os.path.dirname(out), exist_ok=True)
        json.dump(PLANS[name], open(out, "w"), indent=1); print("wrote", out)
