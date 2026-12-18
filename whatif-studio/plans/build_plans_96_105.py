#!/usr/bin/env python3
"""Writes story/plan.json for Reels 96-105 (science explainers, What-If 3D Studio, plan-driven shots)."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_plans import kin, S, P, crowd, WH, ROOT, OFFICE, bub

PLANS = {}
import math, random
def SPOTS(n, r, color, size=0.3, seed=3, **k):
    rr = random.Random(seed); out = []
    for i in range(n):
        th = rr.uniform(-0.75, 0.75); ph = rr.uniform(-0.6, 0.6)
        out.append(P("glow", pos=[round(r * math.sin(th) * math.cos(ph), 3), round(r * math.sin(ph), 3), round(r * math.cos(th) * math.cos(ph), 3)], o={"color": color, "size": size, "opacity": 0.95}, twinkle=k.get("tw", 3)))
    return out
RAINBOW = ["#ff3b3b", "#ff8a1a", "#ffd23f", "#3fe07a", "#3f8aff", "#8a4aff"]

# ---------------------------------------------------------------- 96 SKY BLUE
BLUESKY = {"skyCols": ["#0a3a9a", "#2a6ae0", "#8ab8f0"], "fogColor": "#7aa8e0"}
DOT = lambda color, **k: P("box", o={"size": [0.7, 0.7, 0.7], "color": color, "emissive": color, "ei": 1.4}, **k)
PLANS["sci-sky-blue"] = {"hook": {"top": "WHY IS THE", "line": "SKY", "hi": "BLUE?"}, "style": "cosmic",
 "highlight": ["white", "rainbow", "molecules", "shorter", "scattered", "longer", "blue", "sunset", "reds", "mars", "butterscotch"],
 "music": [{"at": 0, "mood": "wonder", "intensity": 0.6}, {"at": 3, "mood": "playful", "intensity": 0.55}, {"at": 6, "mood": "calm", "intensity": 0.55}, {"at": 8, "mood": "mystery", "intensity": 0.6}],
 "shots": [
  {"line": 0, "scene": "A person looks up at a deep blue sky", "world": "land", "w": {"time": "day", **BLUESKY, "hills": 16, "props": [P("person", at=[0, 0], ry=3.14, anim={"look": 0.2}), P("tree", rep={"n": 10, "area": [40, 10]}, at=[0, -16], seed=2, s=1.4)], "focus": [0, 3, -10], "dist": 14, "height": 0},
   "cam": {"type": "crane", "from": 0.5, "to": 3}, "gfx": [{"t": "tint", "color": "#2a6aff", "at": 0.2, "a": 0.12}], "sfx": [S(0, "riser", -12, 1.4), S("blue", "shimmer", -6)], "amb": {"name": "wind", "gain": -24}},
  {"line": 1, "scene": "The Sun's white light splits into a rainbow of colours", "world": "space", "w": {"earth": False, "sun": True, "sunR": 2, "sunAt": [0, 5, -6], "props": [P("glow", pos=[(k - 2.5) * 1.1, -0.5, 0], o={"color": c, "size": 1.8, "opacity": 0.95}, show="split", pop=True) for k, c in enumerate(RAINBOW)], "focus": [0, 0.5, 0], "dist": 14, "height": 0.5},
   "cam": {"type": "push", "from": 1.1, "to": 0.95}, "in": {"type": "flash", "dur": 0.3}, "events": [{"e": "split", "at": "mix", "dur": 1.2}],
   "gfx": [kin("WHITE = EVERY COLOUR", ["COLOUR"], at="white", color="#ffd23f")], "sfx": [S("white", "whoosh", -10), S("mix", "shimmer", -6), S("rainbow", "pop", -8)]},
  {"line": 2, "scene": "Sunlight hits Earth's glowing atmosphere", "world": "space", "w": {"phase": 1.6, "sun": True, "sunAt": [-80, 10, -60], "earthOpts": {"atmoStrength": 2.8}, "props": [P("glow", rep={"n": 30, "area": [3, 3]}, pos=[1.5, 1.2, 1.8], o={"color": "#9fd0ff", "size": 0.25, "opacity": 0.9}, twinkle=3, seed=4)]},
   "cam": {"type": "push", "d": 8, "h": 0.8}, "in": {"type": "whip", "dir": 1},
   "gfx": [kin("TINY GAS MOLECULES", ["MOLECULES"], at="tiny", color="#3fe0ff")], "sfx": [S("crashes", "impact", -10), S("molecules", "pop", -8)]},
  {"line": 3, "scene": "Blue light particles bounce all across the sky", "world": "land", "w": {"time": "day", **BLUESKY, "hills": 14, "props": [DOT("#3f8aff", rep={"n": 70, "area": [50, 30]}, at=[0, -30], y=12, seed=5, show="scat", rnd=True, ry=0, rj=3), P("tree", rep={"n": 8, "area": [40, 10]}, at=[0, -18], seed=3, s=1.4)], "focus": [0, 12, -30], "dist": 30, "height": -4},
   "cam": {"type": "slide", "from": -0.5, "to": 0.6}, "in": {"type": "cut"}, "events": [{"e": "scat", "at": "scattered", "dur": 1.4}],
   "gfx": [{"t": "chip", "text": "SHORT WAVES", "at": "shorter", "align": "center", "y": 0.18, "bg": "#2a6aff"}, kin("BLUE SCATTERS", ["BLUE"], at="scattered", color="#3f8aff", y=0.3)], "sfx": [S("shorter", "blip", -8), S("scattered", "swish", -6)]},
  {"line": 4, "scene": "Red and orange light streak straight through", "world": "land", "w": {"time": "day", **BLUESKY, "hills": 14, "props": [DOT("#ff5a1a", rep={"n": 14, "area": [6, 16]}, at=[-30, -30], y=12, move=["pass", [60, 0, 0]], seed=6, ry=0, rj=3), DOT("#3f8aff", rep={"n": 40, "area": [50, 30]}, at=[0, -30], y=12, seed=5, ry=0, rj=3)], "focus": [0, 12, -30], "dist": 30, "height": -4},
   "cam": {"type": "push", "from": 1.05, "to": 0.95}, "in": {"type": "whip", "dir": -1}, "events": [{"e": "pass", "at": "longer", "dur": 2.4}],
   "gfx": [{"t": "chip", "text": "LONG WAVES", "at": "longer", "align": "center", "y": 0.18, "bg": "#e0602a"}, kin("STRAIGHT THROUGH", ["THROUGH"], at="straight", color="#ff8a1a", y=0.3)], "sfx": [S("longer", "whoosh", -6), S("straight", "zip_away", -8)]},
  {"line": 5, "scene": "Wide blue sky over hills; the camera rises", "world": "land", "w": {"time": "day", **BLUESKY, "hills": 22, "props": [P("person", at=[0, 0], ry=3.14, anim={"look": -0.3}), P("pine", rep={"n": 20, "area": [60, 20]}, at=[0, -20], seed=5, s=1.5)], "focus": [0, 3, -10], "dist": 15, "height": 1},
   "cam": {"type": "crane", "from": 1, "to": 6}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "tint", "color": "#2a6aff", "at": "blue", "dur": 0.6, "a": 0.16}, kin("BLUE FROM EVERY DIRECTION", ["BLUE"], at="wherever", color="#3f8aff")], "sfx": [S("wherever", "whoosh", -10), S("eyes", "ding", -8)]},
  {"line": 6, "scene": "A low sun on the horizon at sunset", "world": "land", "w": {"time": "dusk", "hills": 14, "water": "#2a4a6a", "waterY": -0.9, "props": [P("sun", pos=[0, 4, -160], o={"r": 9, "color": "#ff8a3a"}), P("person", at=[0, 0], ry=3.14), P("pine", rep={"n": 10, "area": [40, 6]}, at=[-14, -10], seed=4, s=1.4)], "focus": [0, 3, -40], "dist": 14, "height": 1},
   "cam": {"type": "push", "from": 1.1, "to": 0.9}, "in": {"type": "fade", "dur": 0.4},
   "gfx": [{"t": "chip", "text": "MUCH MORE AIR", "at": "more", "align": "center", "y": 0.2, "bg": "#e0602a"}], "sfx": [S("sunset", "angelic", -12), S("more", "pop", -8)], "amb": {"name": "wind", "gain": -22}},
  {"line": 7, "scene": "The sunset sky glows deep orange and red", "world": "land", "w": {"time": "golden", "hills": 14, "water": "#3a4a6a", "waterY": -0.9, "props": [P("sun", pos=[-10, 6, -160], o={"r": 11, "color": "#ff5a2a"}), P("boat", at=[4, -10], ry=0.5, bob=0.3), P("pine", rep={"n": 10, "area": [40, 6]}, at=[-14, -10], seed=4, s=1.4)], "focus": [0, 4, -40], "dist": 16, "height": 1},
   "cam": {"type": "slide", "from": -0.4, "to": 0.4}, "in": {"type": "cut"},
   "gfx": [{"t": "tint", "color": "#ff5a1a", "at": "leaving", "dur": 0.8, "a": 0.22}, kin("REDS & ORANGES", ["REDS", "ORANGES"], at="leaving", color="#ff8a1a")], "sfx": [S("scattered", "slide_down", -10), S("reds", "stinger", -8)]},
  {"line": 8, "scene": "Mars: a butterscotch sky, then a blue sunset", "world": "land", "w": {"time": "dusk", "palette": "desert", "hills": 20, "props": [P("sun", pos=[0, 5, -170], o={"r": 5, "color": "#bfe0ff"}), P("glow", pos=[0, 5, -168], o={"color": "#4a8aff", "size": 90, "opacity": 0.6}, show="sunsets"), P("astronaut", at=[0, 0], ry=3.14)], "focus": [0, 3, -40], "dist": 12, "height": 1},
   "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "flash", "dur": 0.3}, "events": [{"e": "sunsets", "at": "sunsets", "dur": 1.0}],
   "gfx": [{"t": "stamp", "text": "MARS", "at": "mars", "y": 0.18, "size": 110, "color": "#ff7a3a"}, {"t": "tint", "color": "#d89a4a", "at": "butterscotch", "a": 0.3, "out": "sunsets"}, {"t": "tint", "color": "#2a6aff", "at": "sunsets", "dur": 0.8, "a": 0.25}, kin("BLUE SUNSETS", ["BLUE"], at="glow", color="#3f8aff", y=0.3)],
   "sfx": [S("mars", "dun_dun", -8), S("butterscotch", "pop", -8), S("glow", "shimmer", -6)]},
 ]}

# ---------------------------------------------------------------- 97 EARTHQUAKES
TOWN = lambda extra=(), **k: {"time": k.pop("time", "day"), "hills": 14, "props": [P("house", rep={"n": 14, "area": [40, 24]}, at=[0, -8], seed=3), P("tree", rep={"n": 10, "area": [44, 26]}, at=[0, -8], seed=6, s=1.2)] + list(extra), "focus": [0, 2, -6], "dist": 22, "height": 7, **k}
PLATES = lambda ev=None, slip=None: [P("box", pos=[-6.1, -0.5, 0], o={"size": [12, 2.4, 10], "color": "#b07a4a"}, ry=0, **({"move": [ev, [-1.2, 0, 0]]} if ev else {})),
                                     P("box", pos=[6.1, -0.5, 0], o={"size": [12, 2.4, 10], "color": "#5a8a4a"}, ry=0, **({"move": [slip, [0, -0.7, 2.5]]} if slip else {})),
                                     P("box", pos=[0, -0.6, 0], o={"size": [0.25, 2.4, 10.2], "color": "#ff5a1a", "emissive": "#ff5a1a", "ei": 1.6}, ry=0),
                                     P("glow", pos=[0, 1.5, 2], o={"color": "#ff5a1a", "size": 6, "opacity": 0.8}, show=slip or "never", pop=True)]
PLANS["sci-earthquakes"] = {"hook": {"top": "HOW DO", "line": "EARTHQUAKES", "hi": "HAPPEN?"}, "style": "cosmic",
 "highlight": ["tectonic", "plates", "centimetres", "fingernails", "stuck", "pressure", "slip", "seismic", "million", "hundred", "tsunami"],
 "music": [{"at": 0, "mood": "tension", "intensity": 0.7}, {"at": 1, "mood": "mystery", "intensity": 0.55}, {"at": 4, "mood": "action", "intensity": 0.8}, {"at": 6, "mood": "mystery", "intensity": 0.55}, {"at": 8, "mood": "tension", "intensity": 0.75}],
 "shots": [
  {"line": 0, "scene": "A town shakes violently", "world": "land", "w": TOWN(), "cam": {"type": "push", "from": 1.1, "to": 0.95, "shake": [{"at": 0.4, "amp": 0.9, "dur": 2.0}]},
   "gfx": [{"t": "glitch", "at": "earthquakes", "dur": 0.3}], "sfx": [S(0.3, "boom_real", -6), S(0.5, "thunder", -10)]},
  {"line": 1, "scene": "Earth from space, its shell cracked into plates", "world": "space", "w": {"phase": 1.2, "field": False}, "cam": {"type": "orbit", "d": 9, "h": 0.6, "from": -0.3, "to": 0.3}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [kin("TECTONIC PLATES", ["PLATES"], at="tectonic", color="#ff8a1a"), {"t": "ret", "anchor": "earth", "r": 260, "at": "giant", "color": "#ffd23f"}], "sfx": [S("broken", "glass_break", -10), S("tectonic", "stinger", -8)]},
  {"line": 2, "scene": "Two huge slabs of rock drift slowly apart", "world": "land", "w": {"time": "golden", "hills": 8, "props": PLATES(ev="drift"), "focus": [0, 0, 0], "dist": 20, "height": 9},
   "cam": {"type": "orbit", "from": -0.3, "to": 0.3}, "in": {"type": "whip", "dir": 1}, "events": [{"e": "drift", "at": "drift", "dur": 3.0}],
   "gfx": [{"t": "chip", "text": "A FEW CM A YEAR", "at": "centimetres", "align": "center", "y": 0.18, "bg": "#e0602a"}, {"t": "chip", "text": "= FINGERNAIL SPEED", "at": "fingernails", "align": "center", "y": 0.26, "bg": "#7a4aff"}], "sfx": [S("drift", "slide_up", -10), S("fingernails", "pop", -8)]},
  {"line": 3, "scene": "The plates jam together and pressure builds", "world": "land", "w": {"time": "golden", "hills": 8, "props": PLATES(), "focus": [0, 0, 0], "dist": 20, "height": 8},
   "cam": {"type": "push", "from": 1.1, "to": 0.85, "shake": [{"at": "pressure", "amp": 0.15, "dur": 2.0}]}, "in": {"type": "cut"},
   "gfx": [{"t": "stamp", "text": "STUCK", "at": "stuck", "y": 0.18, "size": 100, "color": "#ff3b3b"}, {"t": "bar", "label": "PRESSURE", "value": 0.92, "vt": "BUILDING", "at": "pressure", "color": "#ff3b3b", "y": 0.3}], "sfx": [S("stuck", "punch", -8), S("pressure", "riser", -8, 2)]},
  {"line": 4, "scene": "Snap! One plate lurches and slips", "world": "land", "w": {"time": "golden", "hills": 8, "props": PLATES(slip="slip"), "focus": [0, 0, 0], "dist": 20, "height": 8},
   "cam": {"type": "push", "from": 0.9, "to": 0.85, "shake": [{"at": "slip", "amp": 1.0, "dur": 1.2}]}, "in": {"type": "flash", "dur": 0.2}, "events": [{"e": "slip", "at": "slip", "dur": 0.4}],
   "gfx": [{"t": "flash", "at": "slip", "dur": 0.3}, kin("THE ROCKS SLIP", ["SLIP"], at="rocks", color="#ff3b3b")], "sfx": [S("suddenly", "record_scratch", -10), S("slip", "boom_real", -2), S("slip+0.1", "impact", -6)]},
  {"line": 5, "scene": "Seismic waves race through a town, everything shakes", "world": "land", "w": TOWN(time="golden"), "cam": {"type": "low", "h": 2, "up": 3, "shake": [{"at": "races", "amp": 0.8, "dur": 3.0}]}, "in": {"type": "whip", "dir": -1},
   "gfx": [{"t": "banner", "text": "SEISMIC WAVES  •  ", "at": "seismic", "y": 0.2, "color": "#ff8a1a"}], "sfx": [S("races", "boom_real", -6), S("shaking", "glass_break", -8)], "amb": {"name": "wind", "gain": -20}},
  {"line": 6, "scene": "Earth with pulses flashing across it", "world": "space", "w": {"phase": 2.2, "props": SPOTS(40, 2.05, "#ff5a1a", 0.3, seed=7, tw=4)},
   "cam": {"type": "push", "d": 10, "h": 0.5}, "in": {"type": "fade", "dur": 0.3},
   "gfx": [{"t": "ct", "from": 0, "to": 500000, "suffix": "", "label": "QUAKES DETECTED / YEAR", "at": "half", "dur": 1.0, "y": 0.2}], "sfx": [S("half", "counter", -8)]},
  {"line": 7, "scene": "Most quakes go unnoticed; a few topple houses", "world": "land", "w": TOWN(extra=[P("person", at=[0, 6], ry=0.4, anim={"walk": 0.4})], dist=16, height=4),
   "cam": {"type": "slide"}, "in": {"type": "cut"},
   "gfx": [{"t": "chip", "text": "TOO SMALL TO FEEL", "at": "small", "align": "center", "y": 0.18, "bg": "#2a9a4a", "out": "hundred"}, {"t": "ct", "from": 0, "to": 100, "suffix": "", "label": "CAUSE DAMAGE", "at": "hundred", "dur": 0.8, "y": 0.2, "color": "#ff3b3b"}],
   "sfx": [S("small", "blip", -10), S("hundred", "counter", -8), S("damage", "boom_real", -10)]},
  {"line": 8, "scene": "A giant wave surges toward a coastal town", "world": "land", "w": {"time": "golden", "terrain": False, "ground": "#5a6a4a", "water": "#1d4a70", "amp": 2.2, "riseEv": "wave", "riseBy": 4, "props": [P("house", rep={"n": 8, "area": [30, 10]}, at=[0, -6], seed=4), P("boat", at=[-4, 8], ry=0.6, bob=0.8)], "focus": [0, 2, -4], "dist": 22, "height": 6},
   "cam": {"type": "low", "h": 2, "up": 3, "shake": [{"at": "tsunami", "amp": 0.6, "dur": 1.5}]}, "in": {"type": "flash", "dur": 0.3}, "events": [{"e": "wave", "at": "trigger", "dur": 2.4}],
   "gfx": [{"t": "stamp", "text": "TSUNAMI", "at": "tsunami", "y": 0.2, "size": 110, "color": "#3fe0ff"}], "sfx": [S("sea", "whoosh", -8), S("tsunami", "boom_real", -4)], "amb": {"name": "rain", "gain": -16}},
 ]}

# ---------------------------------------------------------------- 98 MOON SIDE
MOONUP = lambda **k: {"earth": False, "props": [P("moon", pos=[0, 0, 0], o={"r": 2.2}, spinY=k.pop("spin", 0.15), name="moon")] + k.pop("extra", []), "dist": k.pop("dist", 8), "height": 0.4, "sunDir": [0.35, 0.3, 1], **k}
PLANS["sci-moon-side"] = {"hook": {"top": "WHY WE ONLY SEE", "line": "ONE SIDE OF", "hi": "THE MOON"}, "style": "cosmic",
 "highlight": ["spin", "once", "same", "tidal", "locking", "faster", "gravity", "braked", "sunlight", "1959", "nineteen", "craters", "different"],
 "music": [{"at": 0, "mood": "mystery", "intensity": 0.6}, {"at": 3, "mood": "wonder", "intensity": 0.6}, {"at": 6, "mood": "mystery", "intensity": 0.55}, {"at": 8, "mood": "wonder", "intensity": 0.65}],
 "shots": [
  {"line": 0, "scene": "The full Moon fills the frame", "world": "space", "w": MOONUP(), "cam": {"type": "push", "from": 1.2, "to": 0.9}, "gfx": [{"t": "ret", "anchor": "moon", "r": 230, "at": "one", "color": "#ffd23f"}], "sfx": [S(0, "riser", -12, 1.4), S("one", "shimmer", -6)]},
  {"line": 1, "scene": "The Moon orbits Earth, turning as it goes", "world": "space", "w": {"phase": 2.0, "moon": True, "moonR": 0.6, "moonAt": [4.5, 0.6, 1.5]}, "cam": {"type": "orbit", "d": 13, "h": 3, "from": -0.5, "to": 0.5}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "chip", "text": "1 SPIN = 1 ORBIT", "at": "exactly", "align": "center", "y": 0.2, "bg": "#7a4aff"}], "sfx": [S("spin", "whoosh", -10), S("exactly", "ding", -8)]},
  {"line": 2, "scene": "Close on the Moon's familiar face", "world": "space", "w": MOONUP(spin=0.0, dist=7), "cam": {"type": "push", "from": 1.0, "to": 0.85}, "in": {"type": "whip", "dir": 1},
   "gfx": [kin("THE SAME FACE. ALWAYS.", ["SAME"], at="same", color="#ffd23f")], "sfx": [S("same", "pop", -8), S("toward", "swish", -10)]},
  {"line": 3, "scene": "Earth and Moon locked together", "world": "space", "w": {"phase": 1.6, "moon": True, "moonR": 0.6, "moonAt": [4.5, 0.6, 1.5], "props": [P("glow", pos=[2.25, 0.3, 0.75], o={"color": "#7ad0ff", "size": 1.2, "opacity": 0.7}, show="lock", pop=True)]},
   "cam": {"type": "pull", "from": 0.9, "to": 1.15, "a": 0.3, "h": 0.8}, "in": {"type": "cut"}, "events": [{"e": "lock", "at": "tidal", "dur": 0.5}],
   "gfx": [{"t": "stamp", "text": "TIDAL LOCKING", "at": "tidal", "y": 0.2, "size": 72, "color": "#3fe0ff"}], "sfx": [S("tidal", "stinger", -6), S("locking", "kick", -8)]},
  {"line": 4, "scene": "Long ago, the young Moon spins fast", "world": "space", "w": MOONUP(spin=2.4), "cam": {"type": "orbit", "d": 8, "from": -0.2, "to": 0.2}, "in": {"type": "fade", "dur": 0.4},
   "gfx": [{"t": "chip", "text": "BILLIONS OF YEARS AGO", "at": "billions", "align": "center", "y": 0.16, "bg": "#7a4aff"}, kin("SPINNING MUCH FASTER", ["FASTER"], at="spun", color="#ff8a1a", y=0.28)], "sfx": [S("billions", "whoosh", -10), S("faster", "zip_away", -8)]},
  {"line": 5, "scene": "Earth's gravity tugs the Moon and its spin slows", "world": "space", "w": {"phase": 2.0, "moon": True, "moonR": 0.75, "moonAt": [4, 0.4, 1.2], "props": [P("glow", pos=[2, 0.2, 0.6], o={"color": "#ffcf8a", "size": 3, "opacity": 0.35})]},
   "cam": {"type": "push", "d": 11, "h": 1.0}, "in": {"type": "whip", "dir": -1},
   "gfx": [{"t": "call", "anchor": "moon", "text": "GRAVITY BRAKE", "at": "pull", "dx": 140, "dy": -240}, {"t": "bar", "label": "SPIN", "value": 0.2, "vt": "SLOWING", "at": "braked", "color": "#ff8a1a", "y": 0.22}], "sfx": [S("gravity", "buzz", -10), S("braked", "slowmo", -8)]},
  {"line": 6, "scene": "The Sun lights up the far side of the Moon", "world": "space", "w": {"earth": False, "sun": True, "sunR": 5, "sunAt": [60, 10, -120], "sunDir": [1, 0.2, -0.6], "props": [P("moon", pos=[0, 0, 0], o={"r": 2.2}, spinY=0.1, name="moon")], "dist": 9, "height": 0.4},
   "cam": {"type": "orbit", "d": 9, "from": 0.6, "to": 1.2}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [kin("THE FAR SIDE ISN'T DARK", ["DARK"], at="far", color="#ffd23f")], "sfx": [S("dark", "record_scratch", -10), S("sunlight", "angelic", -10)]},
  {"line": 7, "scene": "A small probe flies past the Moon", "world": "space", "w": {"earth": False, "sunDir": [0.35, 0.3, 1], "props": [P("moon", pos=[0, 0, -2], o={"r": 2.2}, spinY=0.05), P("hubble", pos=[-6, 1.4, 2], s=0.4, move=["fly", [9, 0, 0]], name="probe")], "dist": 10, "height": 0.6},
   "cam": {"type": "slide", "d": 10}, "in": {"type": "cut"}, "events": [{"e": "fly", "at": "until", "dur": 3.0}],
   "gfx": [{"t": "stamp", "text": "1959", "at": "nineteen", "y": 0.18, "size": 110, "color": "#ffd23f"}, {"t": "chip", "text": "FIRST PHOTO OF THE FAR SIDE", "at": "photographed", "align": "center", "y": 0.28, "bg": "#7a4aff"}], "sfx": [S("probe", "whoosh", -8), S("photographed", "flash", -6)]},
  {"line": 8, "scene": "The cratered far side turns into view", "world": "space", "w": MOONUP(spin=0.35, dist=7), "cam": {"type": "pull", "from": 0.85, "to": 1.2}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [kin("COVERED IN CRATERS", ["CRATERS"], at="covered", color="#ff8a1a"), {"t": "ret", "anchor": "moon", "r": 230, "at": "different", "color": "#ffd23f"}], "sfx": [S("different", "stinger", -8), S("craters", "pop", -8)]},
 ]}

# ---------------------------------------------------------------- 99 VOLCANO
VOL = lambda extra=(), erupt=None, **k: {"time": k.pop("time", "dusk"), "hills": 18, "fog": [200, 1400], "mountain": {"r": 70, "h": 80, "at": [0, 38, -200], "color": "#4a3a34", "cap": False},
  "props": [P("glow", pos=[0, 82, -200], o={"color": "#ff6a1a", "size": 40, "opacity": 0.9})] + ([P("fire", pos=[0, 80, -200], o={"count": 160, "size": 9}, show=erupt), P("smoke", pos=[0, 95, -200], o={"count": 160}, show=erupt, s=8)] if erupt else [P("smoke", pos=[0, 90, -200], o={"count": 60}, s=5)]) + list(extra),
  "focus": [0, 40, -180], "dist": 230, "height": -8, **k}
MAGMA = lambda extra=(), **k: {"time": "apocalypse", "terrain": False, "ground": "#4a140a", "props": [P("glow", rep={"n": 30, "area": [30, 20]}, at=[0, -6], y=0.4, o={"color": "#ff4a0a", "size": 3, "opacity": 0.5}, twinkle=1, seed=3)] + list(extra), "focus": [0, 2, -4], "dist": 14, "height": 4, **k}
PLANS["sci-volcano"] = {"hook": {"top": "HOW DO", "line": "VOLCANOES", "hi": "ERUPT?"}, "style": "cosmic",
 "highlight": ["magma", "melts", "lighter", "rises", "chamber", "gases", "bubbles", "pressure", "soda", "erupts", "thousand", "active"],
 "music": [{"at": 0, "mood": "epic", "intensity": 0.7}, {"at": 1, "mood": "mystery", "intensity": 0.6}, {"at": 4, "mood": "tension", "intensity": 0.75}, {"at": 6, "mood": "action", "intensity": 0.85}, {"at": 8, "mood": "epic", "intensity": 0.65}],
 "shots": [
  {"line": 0, "scene": "A volcano erupts at dusk", "world": "land", "w": VOL(erupt="go"), "cam": {"type": "push", "from": 1.1, "to": 0.95, "shake": [{"at": "erupt", "amp": 0.6, "dur": 1.2}]}, "events": [{"e": "go", "at": 0.3, "dur": 0.6}],
   "sfx": [S(0.3, "boom_real", -6), S("erupt", "impact", -8)], "amb": {"name": "wind", "gain": -20}},
  {"line": 1, "scene": "Deep underground, rock glows and melts", "world": "land", "w": MAGMA(extra=[P("fire", rep={"n": 5, "area": [24, 14]}, at=[0, -6], o={"count": 50, "size": 3}, seed=4)]), "cam": {"type": "slide", "h": 4}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "tint", "color": "#ff3010", "at": "hot", "a": 0.2}, kin("ROCK MELTS INTO MAGMA", ["MAGMA"], at="melts", color="#ff6a1a")], "sfx": [S("deep", "riser", -12, 1.5), S("magma", "stinger", -8)]},
  {"line": 2, "scene": "Glowing blobs of magma float upward", "world": "land", "w": MAGMA(extra=[P("glow", rep={"n": 14, "area": [16, 10]}, at=[0, -4], y=0, o={"color": "#ffb03a", "size": 3, "opacity": 0.95}, move=["rise", [0, 14, 0]], seed=6)], dist=16, height=2),
   "cam": {"type": "crane", "from": 1, "to": 6}, "in": {"type": "whip", "dir": 1}, "events": [{"e": "rise", "at": "rises", "dur": 3.0}],
   "gfx": [{"t": "chip", "text": "LIGHTER THAN ROCK", "at": "lighter", "align": "center", "y": 0.18, "bg": "#e0602a"}, kin("SO IT RISES", ["RISES"], at="rises", color="#ffd23f", y=0.3)], "sfx": [S("lighter", "blip", -8), S("rises", "slide_up", -8), S("honey", "gulp", -10)]},
  {"line": 3, "scene": "A glowing chamber beneath the mountain", "world": "land", "w": VOL(extra=[P("glow", pos=[0, 6, -200], o={"color": "#ff5a0a", "size": 70, "opacity": 0.8}, name="chamber")], time="dusk"),
   "cam": {"type": "push", "from": 1.05, "to": 0.92}, "in": {"type": "cut"},
   "gfx": [{"t": "call", "anchor": "chamber", "text": "MAGMA CHAMBER", "at": "chamber", "dx": 160, "dy": -260}], "sfx": [S("collects", "gulp", -10), S("chamber", "pop", -8)]},
  {"line": 4, "scene": "Bubbles of gas form inside the magma", "world": "land", "w": MAGMA(extra=[P("glow", rep={"n": 40, "area": [20, 10]}, at=[0, -4], y=0.5, o={"color": "#ffffff", "size": 1.0, "opacity": 0.9}, move=["bub", [0, 6, 0]], show="bub", rnd=True, seed=9)], dist=12, height=3),
   "cam": {"type": "push", "from": 1.1, "to": 0.85}, "in": {"type": "zoom"}, "events": [{"e": "bub", "at": "bubbles", "dur": 2.0}],
   "gfx": [{"t": "chip", "text": "WATER VAPOUR • CO2", "at": "water", "align": "center", "y": 0.18, "bg": "#7a4aff"}, kin("BUBBLES FORM", ["BUBBLES"], at="forming", color="#ffd23f", y=0.3)], "sfx": [S("gases", "pop", -8), S("bubbles", "pop", -6), S("bubbles+0.3", "pop", -8)]},
  {"line": 5, "scene": "A shaken soda bottle about to burst", "world": "room", "w": {"kind": "kitchen", "props": [P("table", at=[0, 0], o={"r": 1.6, "color": "#8a6a4a"}), P("cup", pos=[0, 1.06, 0], s=1.3, o={"color": "#2a9a4a"}, name="soda")], "focus": [0, 1.6, 0], "dist": 4.5, "height": 0.8},
   "cam": {"type": "push", "from": 1.1, "to": 0.85, "shake": [{"at": "shaking", "amp": 0.35, "dur": 1.6}]}, "in": {"type": "whip", "dir": -1},
   "gfx": [{"t": "bar", "label": "PRESSURE", "value": 0.95, "vt": "MAX", "at": "pressure", "color": "#ff3b3b", "y": 0.2}, kin("LIKE A SHAKEN SODA", ["SODA"], at="shaking", color="#3fe07a", y=0.32)], "sfx": [S("pressure", "riser", -8, 2), S("soda", "buzz", -10)]},
  {"line": 6, "scene": "The volcano blasts lava and ash into the sky", "world": "land", "w": VOL(erupt="boom", time="dusk"), "cam": {"type": "low", "h": 2, "up": 20, "shake": [{"at": "volcano", "amp": 1.0, "dur": 1.8}]}, "in": {"type": "cut"}, "events": [{"e": "boom", "at": "volcano", "dur": 0.5}],
   "gfx": [{"t": "flash", "at": "volcano", "dur": 0.35, "color": "#ffb03a"}, {"t": "stamp", "text": "ERUPTION", "at": "volcano", "y": 0.2, "size": 100, "color": "#ff3b3b"}], "sfx": [S("hold", "riser", -8, 1.2), S("volcano", "boom_real", -2), S("volcano+0.1", "impact", -6)]},
  {"line": 7, "scene": "Close on glowing rivers of lava", "world": "land", "w": MAGMA(extra=[P("fire", rep={"n": 5, "area": [20, 12]}, at=[0, -6], o={"count": 30, "size": 2.4}, seed=2)], dist=12, height=3), "cam": {"type": "slide", "h": 2}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "ct", "from": 0, "to": 1000, "suffix": "°C+", "at": "hotter", "dur": 1.0, "y": 0.2, "color": "#ff6a1a"}], "sfx": [S("lava", "whoosh", -10), S("thousand", "counter", -8)], "amb": {"name": "rain", "gain": -26}},
  {"line": 8, "scene": "Earth from space with hotspots of volcanoes", "world": "space", "w": {"phase": 1.4, "props": SPOTS(26, 2.05, "#ff5a1a", 0.3, seed=8, tw=2)},
   "cam": {"type": "orbit", "d": 10, "h": 0.6, "from": -0.3, "to": 0.3}, "in": {"type": "fade", "dur": 0.4},
   "gfx": [{"t": "ct", "from": 0, "to": 1300, "suffix": "", "label": "POTENTIALLY ACTIVE VOLCANOES", "at": "around", "dur": 1.2, "y": 0.2}], "sfx": [S("around", "counter", -8), S("earth", "stinger", -8)]},
 ]}

# ---------------------------------------------------------------- 100 YAWN
YOFF = lambda yawn="y", extra=(), **k: {"kind": k.pop("kind", "office"), "props": [P("desk", at=[0, -1.2]), P("person", at=[0, 0], ry=0.2, ev={"yawn": yawn}, anim={"sit": 1}, name="me"), P("chair", at=[0, -0.1], ry=0)] + list(extra), "focus": [0, 1.4, 0], "dist": 4.2, "height": 0.6, **k}
PLANS["sci-yawn"] = {"hook": {"top": "WHY DO", "line": "WE", "hi": "YAWN?"}, "style": "cosmic",
 "highlight": ["everyone", "babies", "oxygen", "cool", "brain", "blood", "cooler", "alert", "contagious", "dogs", "yawn"],
 "music": [{"at": 0, "mood": "playful", "intensity": 0.55}, {"at": 3, "mood": "wonder", "intensity": 0.55}, {"at": 6, "mood": "playful", "intensity": 0.6}],
 "shots": [
  {"line": 0, "scene": "An office worker lets out a giant yawn", "world": "room", "w": YOFF(), "cam": {"type": "push", "from": 1.1, "to": 0.85}, "events": [{"e": "y", "at": 0.2, "dur": 1.6}], "sfx": [S(0.3, "slide_up", -10), S("yawn", "boing", -12)]},
  {"line": 1, "scene": "A child in a bedroom yawns too", "world": "room", "w": {"kind": "bedroom", "props": [P("bed", at=[2, -2], ry=-0.3), P("person", at=[0, 0], ry=0.3, kid=True, ev={"yawn": "y"}, name="kid")], "focus": [0, 1.0, 0], "dist": 4, "height": 0.4},
   "cam": {"type": "orbit", "from": -0.2, "to": 0.2}, "in": {"type": "flash", "dur": 0.3}, "events": [{"e": "y", "at": "yawns", "dur": 1.6}],
   "gfx": [kin("EVEN BEFORE BIRTH", ["BIRTH"], at="babies", color="#ffd23f")], "sfx": [S("everyone", "pop", -8), S("babies", "angelic", -12)]},
  {"line": 2, "scene": "A big question: more oxygen? Myth.", "world": "room", "w": YOFF(yawn="y", kind="lab"), "cam": {"type": "push", "from": 1.0, "to": 0.9}, "in": {"type": "whip", "dir": 1}, "events": [{"e": "y", "at": "yawning", "dur": 1.6}],
   "gfx": [{"t": "chip", "text": "MORE OXYGEN?", "at": "oxygen", "align": "center", "y": 0.18, "bg": "#2a6aff", "out": "studies"}, {"t": "stamp", "text": "MYTH", "at": "support", "y": 0.2, "size": 120, "color": "#ff3b3b"}], "sfx": [S("oxygen", "thinking", -10), S("support", "buzz", -6)]},
  {"line": 3, "scene": "Inside the brain: neurons cool from red to blue", "world": "body", "w": {"kind": "neuron", "focus": [3, 0, -1], "dist": 11}, "cam": {"type": "orbit", "from": -0.3, "to": 0.3, "h": 1.0}, "in": {"type": "zoom"},
   "gfx": [{"t": "tint", "color": "#ff4a1a", "at": 0, "a": 0.18, "out": "cool"}, {"t": "tint", "color": "#3fa0ff", "at": "cool", "dur": 0.8, "a": 0.2}, kin("COOLS YOUR BRAIN", ["COOLS"], at="cool", color="#3fe0ff")], "sfx": [S("idea", "idea", -10), S("cool", "freeze", -6)]},
  {"line": 4, "scene": "Blood rushes through vessels", "world": "body", "w": {"kind": "blood", "dist": 9}, "cam": {"type": "slide", "h": 0.3}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "chip", "text": "MORE BLOOD FLOW", "at": "blood", "align": "center", "y": 0.18, "bg": "#d0202a"}, {"t": "chip", "text": "+ COOLER AIR", "at": "cooler", "align": "center", "y": 0.26, "bg": "#2a8aff"}], "sfx": [S("stretch", "slide_up", -10), S("blood", "heartbeat", -8), S("cooler", "wind", -10, 1.2)]},
  {"line": 5, "scene": "The worker yawns, then sits up wide awake", "world": "room", "w": YOFF(yawn="y"), "cam": {"type": "orbit", "from": -0.3, "to": 0.3}, "in": {"type": "cut"}, "events": [{"e": "y", "at": "help", "dur": 1.4}],
   "gfx": [kin("STAY ALERT", ["ALERT"], at="alert", color="#ffd23f"), {"t": "check", "at": "alert", "y": 0.4, "r": 70}], "sfx": [S("alert", "ding", -6), S("bored", "snore", -14)]},
  {"line": 6, "scene": "A yawn spreads person to person across the office", "world": "room", "w": {"kind": "office", "props": [P("person", at=[-1.5, 0], ry=0.4, ev={"yawn": "a"}, seed=1), P("person", at=[0, -0.5], ry=0.0, ev={"yawn": "b"}, seed=4), P("person", at=[1.5, 0], ry=-0.4, ev={"yawn": "c"}, seed=7, female=True)], "focus": [0, 1.3, 0], "dist": 6, "height": 0.4},
   "cam": {"type": "slide", "from": -0.5, "to": 0.5}, "in": {"type": "whip", "dir": -1}, "events": [{"e": "a", "at": "yawning", "dur": 1.4}, {"e": "b", "at": "contagious", "dur": 1.4}, {"e": "c", "at": "seeing", "dur": 1.4}],
   "gfx": [{"t": "stamp", "text": "CONTAGIOUS", "at": "contagious", "y": 0.2, "size": 92, "color": "#ff8a1a"}], "sfx": [S("yawning", "pop", -10), S("contagious", "dun_dun", -8), S("seeing", "pop", -10)]},
  {"line": 7, "scene": "Owner and a pet in a cosy home", "world": "room", "w": {"kind": "home", "props": [P("person", at=[-0.8, 0], ry=0.5, ev={"yawn": "y"}, seed=2), P("bear", at=[1.0, 0.2], ry=-0.6, s=0.3, o={"color": "#8a5a2a"}, name="pet")], "focus": [0.1, 1.0, 0], "dist": 6.5, "height": 0.8},
   "cam": {"type": "push", "from": 1.05, "to": 0.95}, "in": {"type": "flash", "dur": 0.3}, "events": [{"e": "y", "at": "dogs", "dur": 1.4}],
   "gfx": [kin("EVEN DOGS CATCH THEM", ["DOGS"], at="dogs", color="#ffd23f")], "sfx": [S("dogs", "boing", -10), S("owners", "laugh_single", -12)]},
  {"line": 8, "scene": "Close on a giant yawn, straight to camera", "world": "room", "w": {"kind": "bedroom", "props": [P("person", at=[0, 0], ry=0, ev={"yawn": "y"}, seed=5)], "focus": [0, 1.95, 0], "dist": 3.0, "height": 0.1},
   "cam": {"type": "push", "from": 1.1, "to": 0.85}, "in": {"type": "zoom"}, "events": [{"e": "y", "at": "did", "dur": 1.8}],
   "gfx": [kin("DID YOU YAWN?", ["YAWN"], at="did", color="#ffd23f", y=0.2)], "sfx": [S("did", "slide_up", -10), S("watching", "rimshot", -10)]},
 ]}

# ---------------------------------------------------------------- 101 HURRICANE
SEA = lambda extra=(), **k: {"time": k.pop("time", "day"), "terrain": False, "water": k.pop("water", "#1d6a9a"), "amp": k.pop("amp", 0.6), "props": list(extra), "focus": k.pop("focus", [0, 3, -10]), "dist": k.pop("dist", 20), "height": k.pop("height", 4), **k}
CYC = lambda **k: P("cyclone", pos=k.pop("pos", [0, 22, 0]), o={"r": k.pop("r", 26), "count": 12000, "size": 1.1, "spin": k.pop("spin", 0.3)}, name="storm", **k)
PLANS["sci-hurricane"] = {"hook": {"top": "HOW DO", "line": "HURRICANES", "hi": "FORM?"}, "style": "cosmic",
 "highlight": ["warm", "tropical", "rises", "cools", "thunderstorm", "spin", "spiral", "eye", "calm", "fifty", "weaken", "energy", "power"],
 "music": [{"at": 0, "mood": "tension", "intensity": 0.75}, {"at": 1, "mood": "mystery", "intensity": 0.55}, {"at": 4, "mood": "epic", "intensity": 0.75}, {"at": 6, "mood": "action", "intensity": 0.85}, {"at": 7, "mood": "calm", "intensity": 0.5}, {"at": 8, "mood": "epic", "intensity": 0.7}],
 "shots": [
  {"line": 0, "scene": "A hurricane spiral seen from above the ocean", "world": "land", "w": SEA([CYC()], time="storm", focus=[0, 0, 0], dist=34, height=70), "cam": {"type": "push", "from": 1.15, "to": 0.95},
   "sfx": [S(0, "wind", -6, 2.5), S("hurricanes", "thunder", -8)], "amb": {"name": "wind", "gain": -14}},
  {"line": 1, "scene": "Warm turquoise tropical sea under the sun", "world": "land", "w": SEA([P("boat", at=[3, -6], ry=0.6, bob=0.3)], time="day", water="#1aa0b8", amp=0.3), "cam": {"type": "slide"}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "ct", "from": 0, "to": 26, "suffix": "°C+", "label": "SEA SURFACE", "at": "least", "dur": 0.9, "y": 0.2, "color": "#ff8a1a"}], "sfx": [S("warm", "shimmer", -10), S("least", "counter", -8)]},
  {"line": 2, "scene": "Warm moist air rises off the waves", "world": "land", "w": SEA([P("glow", rep={"n": 40, "area": [40, 20]}, at=[0, -10], y=0.5, o={"color": "#dff6ff", "size": 1.4, "opacity": 0.7}, move=["rise", [0, 14, 0]], seed=4)], time="golden", water="#1a80a8"),
   "cam": {"type": "crane", "from": 1, "to": 6}, "in": {"type": "whip", "dir": 1}, "events": [{"e": "rise", "at": "rises", "dur": 3.0}],
   "gfx": [kin("WARM AIR RISES", ["RISES"], at="rises", color="#ff8a1a")], "sfx": [S("rises", "slide_up", -8)]},
  {"line": 3, "scene": "Towering storm clouds with lightning", "world": "land", "w": SEA([P("smoke", rep={"n": 6, "area": [50, 10]}, at=[0, -40], y=18, o={"count": 90}, s=6, seed=4)], time="storm", water="#2a4a5a", amp=1.0, rain=True, focus=[0, 14, -30], dist=30, height=0),
   "cam": {"type": "low", "h": 2, "up": 12}, "in": {"type": "cut"},
   "gfx": [{"t": "flash", "at": "thunderstorm", "dur": 0.3}, {"t": "flash", "at": "clouds+0.4", "dur": 0.2}, kin("THUNDERSTORM CLOUDS", ["THUNDERSTORM"], at="builds", color="#3fe0ff")], "sfx": [S("cools", "whoosh", -10), S("thunderstorm", "thunder", -4)], "amb": {"name": "rain", "gain": -14}},
  {"line": 4, "scene": "The clouds twist into a giant spiral", "world": "land", "w": SEA([CYC(spin=0.6)], time="storm", focus=[0, 0, 0], dist=40, height=60), "cam": {"type": "orbit", "from": -0.4, "to": 0.4}, "in": {"type": "fade", "dur": 0.3},
   "gfx": [{"t": "chip", "text": "EARTH'S SPIN TWISTS IT", "at": "spin", "align": "center", "y": 0.18, "bg": "#7a4aff"}, kin("GIANT SPIRAL", ["SPIRAL"], at="giant", color="#ffd23f", y=0.3)], "sfx": [S("rushes", "whoosh", -8), S("spiral", "swish", -6)]},
  {"line": 5, "scene": "Diving down toward the calm eye", "world": "land", "w": SEA([CYC(r=22, spin=0.4)], time="storm", focus=[0, 0, 0], dist=18, height=60), "cam": {"type": "push", "from": 1.2, "to": 0.7}, "in": {"type": "zoom"},
   "gfx": [{"t": "ret", "anchor": "storm", "r": 120, "at": "eye", "color": "#ffd23f"}, {"t": "stamp", "text": "THE EYE", "at": "eye", "y": 0.2, "size": 100, "color": "#ffd23f"}, {"t": "chip", "text": "CALM INSIDE", "at": "calm", "align": "center", "y": 0.3, "bg": "#2a9a4a"}], "sfx": [S("eye", "stinger", -6), S("calm", "angelic", -12)]},
  {"line": 6, "scene": "Ferocious winds and rain lash a coast", "world": "land", "w": {"time": "storm", "hills": 10, "rain": True, "water": "#2a4a5a", "waterY": -0.9, "amp": 1.6, "props": [P("tree", rep={"n": 14, "area": [30, 10]}, at=[0, -6], seed=3, s=1.3, ev={"bend": 1}), P("house", rep={"n": 4, "area": [20, 6]}, at=[4, -10], seed=2)], "focus": [0, 2, -6], "dist": 16, "height": 3},
   "cam": {"type": "push", "from": 1.05, "to": 0.9, "shake": [{"at": "winds", "amp": 0.5, "dur": 3.0}]}, "in": {"type": "whip", "dir": -1},
   "gfx": [{"t": "ct", "from": 0, "to": 250, "suffix": "+ KM/H", "at": "faster", "dur": 1.0, "y": 0.2, "color": "#ff3b3b"}], "sfx": [S("winds", "wind", -4, 3), S("fifty", "counter", -8)], "amb": {"name": "rain", "gain": -10}},
  {"line": 7, "scene": "The storm drifts over land and fades", "world": "land", "w": {"time": "dusk", "hills": 14, "props": [CYC(pos=[0, 12, -20], r=24, spin=0.15), P("house", rep={"n": 10, "area": [40, 20]}, at=[0, -6], seed=6)], "focus": [0, 6, -10], "dist": 40, "height": 30},
   "cam": {"type": "slide"}, "in": {"type": "cut"},
   "gfx": [{"t": "bar", "label": "FUEL", "value": 0.15, "vt": "WARM WATER GONE", "at": "loses", "color": "#ff8a1a", "y": 0.2}, kin("IT WEAKENS", ["WEAKENS"], at="weaken", color="#3fe07a", y=0.32)], "sfx": [S("land", "slide_down", -10), S("weaken", "sad_trombone", -14)]},
  {"line": 8, "scene": "A city of lights and power towers dwarfed by the storm", "world": "land", "w": {"time": "night", "terrain": False, "ground": "#2a2e36", "city": {"blocks": 9, "spacing": 10, "height": 40, "lit": 0.8}, "cityAt": [0, 0, -60], "props": [CYC(pos=[0, 70, -60], r=60, spin=0.2), P("tower", row={"n": 4, "dx": 14}, at=[0, -10])], "focus": [0, 25, -40], "dist": 60, "height": 4},
   "cam": {"type": "low", "h": 2, "up": 25}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [kin("MORE ENERGY THAN EVERY POWER PLANT", ["ENERGY"], at="release", color="#ffd23f", size=76)], "sfx": [S("energy", "powerup", -8), S("combined", "boom_real", -8)], "amb": {"name": "city", "gain": -22}},
 ]}

# ---------------------------------------------------------------- 102 OCEAN SALT
PLANS["sci-ocean-salt"] = {"hook": {"top": "WHY IS THE", "line": "OCEAN", "hi": "SALTY?"}, "style": "cosmic",
 "highlight": ["rain", "acidic", "rocks", "rivers", "minerals", "evaporates", "salt", "millions", "volcanoes", "vents", "fifty", "never", "thirstier"],
 "music": [{"at": 0, "mood": "wonder", "intensity": 0.55}, {"at": 1, "mood": "calm", "intensity": 0.5}, {"at": 4, "mood": "mystery", "intensity": 0.55}, {"at": 7, "mood": "wonder", "intensity": 0.65}, {"at": 8, "mood": "playful", "intensity": 0.55}],
 "shots": [
  {"line": 0, "scene": "Underwater over a reef, fish swirling", "world": "sea", "w": {"jelly": 3}, "cam": {"type": "push", "from": 1.2, "to": 0.9}, "sfx": [S(0, "riser", -12, 1.4), S("salty", "gulp", -8)]},
  {"line": 1, "scene": "Rain falling over green hills", "world": "land", "w": {"time": "storm", "hills": 22, "rain": True, "props": [P("pine", rep={"n": 20, "area": [50, 20]}, at=[0, -16], seed=3, s=1.4)], "focus": [0, 4, -10], "dist": 20, "height": 3},
   "cam": {"type": "crane", "from": 1, "to": 4}, "in": {"type": "flash", "dur": 0.3}, "gfx": [kin("IT STARTS WITH RAIN", ["RAIN"], at="starts", color="#3fe0ff")], "sfx": [S("rain", "thunder", -10)], "amb": {"name": "rain", "gain": -12}},
  {"line": 2, "scene": "Rain wears away at rocks", "world": "land", "w": {"time": "day", "hills": 10, "rain": True, "props": [P("box", rep={"n": 26, "area": [10, 8]}, o={"size": [1.4, 1.0, 1.2], "color": "#a8a8b0"}, ry=0, rj=3, seed=5, name="rock")], "focus": [0, 0.6, 0], "dist": 8, "height": 2},
   "cam": {"type": "push", "from": 1.1, "to": 0.85}, "in": {"type": "cut"},
   "gfx": [{"t": "chip", "text": "SLIGHTLY ACIDIC", "at": "acidic", "align": "center", "y": 0.18, "bg": "#2a9a4a"}, kin("BREAKS DOWN ROCKS", ["ROCKS"], at="breaks", color="#ff8a1a", y=0.3)], "sfx": [S("acidic", "blip", -8), S("rocks", "punch", -10)], "amb": {"name": "rain", "gain": -14}},
  {"line": 3, "scene": "A river flows down to the sea", "world": "land", "w": {"time": "golden", "hills": 16, "water": "#2a7aa8", "waterY": -0.9, "props": [P("glow", rep={"n": 30, "area": [6, 40]}, at=[0, -10], y=0.2, o={"color": "#ffd23f", "size": 0.6, "opacity": 0.9}, move=["flow", [0, 0, 20]], seed=3), P("tree", rep={"n": 12, "area": [40, 30]}, at=[0, -10], seed=4, s=1.3)], "focus": [0, 1, -6], "dist": 16, "height": 6},
   "cam": {"type": "slide", "h": 6}, "in": {"type": "whip", "dir": 1}, "events": [{"e": "flow", "at": "rivers", "dur": 3.0}],
   "gfx": [{"t": "chip", "text": "DISSOLVED MINERALS", "at": "dissolved", "align": "center", "y": 0.18, "bg": "#c8862a"}], "sfx": [S("rivers", "whoosh", -10), S("minerals", "shimmer", -8)]},
  {"line": 4, "scene": "Water vapour rises off the sea; salt crystals stay", "world": "land", "w": {"time": "day", "terrain": False, "water": "#1a80a8", "amp": 0.3, "props": [P("glow", rep={"n": 40, "area": [30, 16]}, at=[0, -8], y=0.4, o={"color": "#dff6ff", "size": 1.2, "opacity": 0.7}, move=["evap", [0, 12, 0]], seed=4), P("box", pos=[0, 0.2, -1], o={"size": [2.4, 0.8, 2.4], "color": "#ffffff", "emissive": "#999999", "ei": 0.5}, ry=0.6, show="stay", pop=True), P("box", rep={"n": 14, "area": [3, 3]}, at=[0, -1], y=0.7, o={"size": [0.35, 0.35, 0.35], "color": "#ffffff", "emissive": "#999999", "ei": 0.5}, show="stay", rnd=True, seed=6)], "focus": [0, 1.5, -4], "dist": 12, "height": 3},
   "cam": {"type": "crane", "from": 1, "to": 4}, "in": {"type": "cut"}, "events": [{"e": "evap", "at": "evaporates", "dur": 3.0}, {"e": "stay", "at": "salt", "dur": 1.2}],
   "gfx": [{"t": "chip", "text": "WATER LEAVES", "at": "water", "align": "center", "y": 0.18, "bg": "#2a8aff"}, kin("SALT STAYS", ["SALT"], at="salt", color="#ffffff", y=0.3)], "sfx": [S("evaporates", "slide_up", -10), S("salt", "pop", -6)]},
  {"line": 5, "scene": "Time-lapse sweep over a huge ocean", "world": "land", "w": {"time": "golden", "terrain": False, "water": "#1a6a98", "amp": 0.8, "props": [P("boat", at=[0, -10], ry=0.6, bob=0.5)], "focus": [0, 2, -10], "dist": 30, "height": 10},
   "cam": {"type": "orbit", "from": -0.5, "to": 0.5}, "in": {"type": "fade", "dur": 0.4},
   "gfx": [{"t": "chip", "text": "MILLIONS OF YEARS", "at": "millions", "align": "center", "y": 0.18, "bg": "#7a4aff"}, {"t": "bar", "label": "SALT", "value": 0.85, "vt": "BUILDING UP", "at": "built", "color": "#3fe0ff", "y": 0.28}], "sfx": [S("millions", "clock", -10), S("built", "riser", -10, 1.2)]},
  {"line": 6, "scene": "A glowing vent on the sea floor", "world": "sea", "w": {"fishCount": 60, "props": [P("fire", pos=[0, 0.5, -4], o={"count": 60, "size": 2}), P("smoke", pos=[0, 2, -4], o={"count": 80}, s=1.5), P("glow", pos=[0, 1, -4], o={"color": "#ff6a1a", "size": 5, "opacity": 0.8}, name="vent")]},
   "cam": {"type": "push", "from": 1.1, "to": 0.85}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "call", "anchor": "vent", "text": "UNDERSEA VENT", "at": "vents", "dx": 160, "dy": -260}], "sfx": [S("undersea", "boom_real", -12), S("vents", "pop", -8)]},
  {"line": 7, "scene": "A thick white layer of salt rises over the land", "world": "land", "w": {"time": "day", "hills": 12, "props": [P("box", pos=[0, -12, -20], o={"size": [400, 10, 400], "color": "#f4f4f8", "emissive": "#666670", "ei": 0.3}, ry=0, move=["fill", [0, 12.5, 0]]), P("house", rep={"n": 10, "area": [40, 20]}, at=[0, -10], seed=3), P("person", at=[0, 4], ry=0.3, anim={"look": 0.3})], "focus": [0, 2, -6], "dist": 18, "height": 5},
   "cam": {"type": "pull", "from": 0.9, "to": 1.2}, "in": {"type": "whip", "dir": -1}, "events": [{"e": "fill", "at": "cover", "dur": 3.0}],
   "gfx": [{"t": "ct", "from": 0, "to": 150, "suffix": "+ METRES", "label": "SALT LAYER", "at": "layer", "dur": 1.0, "y": 0.2}], "sfx": [S("cover", "slide_up", -8), S("fifty", "counter", -8)]},
  {"line": 8, "scene": "A person on the beach about to drink seawater", "world": "land", "w": {"time": "golden", "palette": "desert", "hills": 4, "water": "#1a80a8", "waterY": -0.5, "props": [P("person", at=[0, 0], ry=0.3, anim={"think": 1}), P("cup", at=[0.8, 0.6], o={"color": "#2a8aff"})], "focus": [0, 1.9, 0], "dist": 5.5, "height": 0.6},
   "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "stamp", "text": "NEVER DRINK SEAWATER", "at": "never", "y": 0.2, "size": 70, "color": "#ff3b3b"}, kin("EVEN THIRSTIER", ["THIRSTIER"], at="leave", color="#ff8a1a", y=0.32)], "sfx": [S("never", "buzz", -8), S("thirstier", "sad_trombone", -12)]},
 ]}

# ---------------------------------------------------------------- 103 AUTUMN LEAVES
GREEN, YEL, ORA, RED = "#3f8a3a", "#f2c21a", "#ff8a1a", "#c0302a"
FOREST = lambda hide=None, show=(), n=24, seed=3, **k: {"time": k.pop("time", "golden"), "hills": 14,
  "props": [P("tree", rep={"n": n, "area": [40, 24]}, at=[0, -10], seed=seed, s=1.4, o={"color": GREEN}, **({"hide": hide, "rnd": True} if hide else {}))] + [P("tree", rep={"n": n, "area": [40, 24]}, at=[0, -10], seed=seed, s=1.4, o={"color": c}, show=e, rnd=True, jitter=True) for c, e in show] + k.pop("extra", []),
  "focus": [0, 2, -8], "dist": 18, "height": 5, **k}
PLANS["sci-autumn-leaves"] = {"hook": {"top": "WHY DO LEAVES", "line": "CHANGE", "hi": "COLOUR?"}, "style": "cosmic",
 "highlight": ["chlorophyll", "sunlight", "yellow", "orange", "hiding", "shorter", "colder", "fades", "red", "seals", "falls", "water", "winter", "spring"],
 "music": [{"at": 0, "mood": "wonder", "intensity": 0.6}, {"at": 3, "mood": "calm", "intensity": 0.55}, {"at": 6, "mood": "sad", "intensity": 0.5}, {"at": 8, "mood": "hopeful", "intensity": 0.65}],
 "shots": [
  {"line": 0, "scene": "A green forest bursts into autumn colours", "world": "land", "w": FOREST(hide="turn", show=[(ORA, "turn")]), "cam": {"type": "push", "from": 1.15, "to": 0.95}, "events": [{"e": "turn", "at": "change", "dur": 1.6}],
   "sfx": [S(0, "riser", -12, 1.4), S("colour", "shimmer", -6)], "amb": {"name": "wind", "gain": -22}},
  {"line": 1, "scene": "A single green tree soaking up sunlight", "world": "land", "w": {"time": "day", "hills": 10, "props": [P("tree", at=[0, 0], s=2.0, o={"color": GREEN}, name="tree"), P("sun", pos=[-30, 40, -80], o={"r": 5}), P("glow", rep={"n": 20, "area": [4, 4]}, at=[0, 0], y=4, o={"color": "#7aff6a", "size": 0.5, "opacity": 0.9}, twinkle=3, seed=4)], "focus": [0, 3, 0], "dist": 14, "height": 1},
   "cam": {"type": "orbit", "from": -0.3, "to": 0.3}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [kin("CHLOROPHYLL", ["CHLOROPHYLL"], at="chlorophyll", color="#3fe07a"), {"t": "chip", "text": "SUNLIGHT → FOOD", "at": "sunlight", "align": "center", "y": 0.32, "bg": "#2a9a4a"}], "sfx": [S("chlorophyll", "stinger", -8), S("food", "pop", -8)]},
  {"line": 2, "scene": "Yellow and orange glow faintly under the green", "world": "land", "w": {"time": "day", "hills": 10, "props": [P("tree", at=[0, 0], s=2.0, o={"color": GREEN}, hide="reveal"), P("tree", at=[0, 0], s=2.0, o={"color": YEL}, show="reveal"), P("glow", pos=[0, 4.6, 0], o={"color": "#ffb03a", "size": 6, "opacity": 0.35})], "focus": [0, 3, 0], "dist": 14, "height": 1},
   "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "whip", "dir": 1}, "events": [{"e": "reveal", "at": "hiding", "dur": 0.8}],
   "gfx": [kin("HIDING ALL ALONG", ["HIDING"], at="hiding", color="#ffd23f")], "sfx": [S("yellow", "sneak", -10), S("hiding", "shock_effect", -10)]},
  {"line": 3, "scene": "Shorter, colder days settle over the forest", "world": "land", "w": FOREST(time="dusk"), "cam": {"type": "slide"}, "in": {"type": "fade", "dur": 0.4},
   "gfx": [{"t": "chip", "text": "SHORTER DAYS", "at": "shorter", "align": "center", "y": 0.16, "bg": "#7a4aff"}, {"t": "chip", "text": "COLDER NIGHTS", "at": "colder", "align": "center", "y": 0.24, "bg": "#2a6aff"}, {"t": "stamp", "text": "CHLOROPHYLL: OFF", "at": "stop", "y": 0.34, "size": 50, "color": "#ff3b3b"}], "sfx": [S("shorter", "clock", -10), S("stop", "buzz", -8)], "amb": {"name": "wind", "gain": -18}},
  {"line": 4, "scene": "The green drains away, yellows and oranges appear", "world": "land", "w": FOREST(hide="fade", show=[(YEL, "fade"), (ORA, "appear")], seed=5), "cam": {"type": "crane", "from": 2, "to": 6}, "in": {"type": "cut"}, "events": [{"e": "fade", "at": "fades", "dur": 1.6}, {"e": "appear", "at": "appear", "dur": 1.0}],
   "gfx": [kin("THE GREEN FADES", ["GREEN"], at="green", color="#3fe07a")], "sfx": [S("fades", "slide_down", -10), S("appear", "shimmer", -6)]},
  {"line": 5, "scene": "Bright red trees join the canopy", "world": "land", "w": FOREST(hide="red", show=[(ORA, "never"), (RED, "red")], seed=7), "cam": {"type": "orbit", "from": -0.4, "to": 0.4}, "in": {"type": "flash", "dur": 0.3}, "events": [{"e": "red", "at": "even", "dur": 1.2}],
   "gfx": [kin("BRAND NEW REDS", ["REDS"], at="brand", color="#ff3b3b")], "sfx": [S("brand", "powerup", -10), S("pigments", "pop", -8)]},
  {"line": 6, "scene": "Orange leaves drift down to the ground", "world": "land", "w": {"time": "golden", "hills": 10, "props": [P("tree", at=[0, 0], s=2.0, o={"color": ORA}), P("box", rep={"n": 60, "area": [8, 8]}, at=[0, 0], y=6, o={"size": [0.35, 0.03, 0.28], "color": ORA}, rz=0.5, rj=3, move=["fall", [1.5, -6, 0]], seed=8)], "focus": [0, 3, 0], "dist": 13, "height": 1},
   "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "whip", "dir": -1}, "events": [{"e": "fall", "at": "falls", "dur": 2.4}],
   "gfx": [{"t": "chip", "text": "SEALED OFF", "at": "seals", "align": "center", "y": 0.18, "bg": "#c8862a"}], "sfx": [S("seals", "zip_away", -10), S("falls", "swish", -8)]},
  {"line": 7, "scene": "Bare snowy forest in winter", "world": "land", "w": {"time": "day", "palette": "snow", "hills": 14, "snow": True, "props": [P("pine", rep={"n": 18, "area": [40, 20]}, at=[0, -10], seed=3, s=1.4, o={"color": "#dfe8f0"})], "focus": [0, 2, -8], "dist": 16, "height": 4},
   "cam": {"type": "slide"}, "in": {"type": "fade", "dur": 0.4},
   "gfx": [kin("SAVES WATER FOR WINTER", ["WINTER"], at="save", color="#3fe0ff")], "sfx": [S("winter", "freeze", -8)], "amb": {"name": "wind", "gain": -16}},
  {"line": 8, "scene": "Spring: a fresh green tree grows back", "world": "land", "w": {"time": "day", "hills": 12, "props": [P("tree", at=[0, 0], s=1.2, o={"color": "#5fd04a"}, grow=["grow", 1.6]), P("tree", rep={"n": 10, "area": [40, 10]}, at=[0, -14], seed=3, s=1.3, o={"color": "#5fd04a"})], "focus": [0, 2.5, 0], "dist": 13, "height": 1.5},
   "cam": {"type": "pull", "from": 0.85, "to": 1.2}, "in": {"type": "flash", "dur": 0.3}, "events": [{"e": "grow", "at": "spring", "dur": 2.0}],
   "gfx": [kin("AND AGAIN", ["AGAIN"], at="whole", color="#3fe07a")], "sfx": [S("spring", "powerup", -10), S("again", "ding", -6)]},
 ]}

# ---------------------------------------------------------------- 104 HEARTBEAT
PLANS["sci-heartbeat"] = {"hook": {"top": "HOW DOES", "line": "YOUR HEART", "hi": "BEAT?"}, "style": "cosmic",
 "highlight": ["hundred", "thousand", "electrical", "spark", "pacemaker", "squeeze", "chambers", "valves", "lub", "dub", "seven", "twice", "never"],
 "music": [{"at": 0, "mood": "wonder", "intensity": 0.6}, {"at": 2, "mood": "tension", "intensity": 0.6}, {"at": 5, "mood": "wonder", "intensity": 0.6}, {"at": 8, "mood": "hopeful", "intensity": 0.6}],
 "shots": [
  {"line": 0, "scene": "A glowing beating heart", "world": "body", "w": {"kind": "heart"}, "cam": {"type": "push", "d": 16, "from": 1.15, "to": 0.9}, "sfx": [S(0, "heartbeat", -6), S("beat", "heartbeat", -6)]},
  {"line": 1, "scene": "The heart beats as a counter races", "world": "body", "w": {"kind": "heart"}, "cam": {"type": "orbit", "d": 16, "from": -0.3, "to": 0.3}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "ct", "from": 0, "to": 100000, "suffix": "", "label": "BEATS EVERY DAY", "at": "about", "dur": 1.2, "y": 0.2}], "sfx": [S("about", "counter", -8), S("day", "heartbeat", -8)]},
  {"line": 2, "scene": "An electric spark flashes at the top of the heart", "world": "body", "w": {"kind": "heart", "props": [P("glow", pos=[1.0, 1.6, 0.9], o={"color": "#fff27a", "size": 2.5, "opacity": 1.0}, show="spark", pop=True, name="spark")]},
   "cam": {"type": "push", "d": 15, "from": 1.0, "to": 0.9}, "in": {"type": "whip", "dir": 1}, "events": [{"e": "spark", "at": "spark", "dur": 0.4}],
   "gfx": [{"t": "flash", "at": "spark", "dur": 0.25, "color": "#fff27a"}, {"t": "call", "anchor": "spark", "text": "NATURAL PACEMAKER", "at": "pacemaker", "dx": 140, "dy": -260}], "sfx": [S("electrical", "buzz", -8), S("spark", "flash", -6)]},
  {"line": 3, "scene": "The electrical signal ripples along nerve fibres", "world": "body", "w": {"kind": "neuron", "focus": [4, 0, -1], "dist": 12}, "cam": {"type": "slide", "h": 0.8}, "in": {"type": "zoom"},
   "gfx": [kin("THE SIGNAL SPREADS", ["SPREADS"], at="signal", color="#ffd23f")], "sfx": [S("signal", "zip_away", -8), S("squeeze", "punch", -10)]},
  {"line": 4, "scene": "Top chambers, then bottom chambers squeeze", "world": "body", "w": {"kind": "heart"}, "cam": {"type": "push", "d": 15}, "in": {"type": "cut"},
   "gfx": [{"t": "steps", "items": [{"label": "1", "text": "TOP CHAMBERS"}, {"label": "2", "text": "BOTTOM CHAMBERS"}], "at": "top", "every": 1.2, "y": 0.16}], "sfx": [S("top", "kick", -8), S("bottom", "kick", -8)]},
  {"line": 5, "scene": "Valves snap shut: lub dub", "world": "body", "w": {"kind": "heart"}, "cam": {"type": "orbit", "d": 14, "from": 0.3, "to": -0.3}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "stamp", "text": "LUB", "at": "lub", "y": 0.2, "size": 110, "color": "#ff3b3b", "out": "dub"}, {"t": "stamp", "text": "DUB", "at": "dub", "y": 0.2, "size": 110, "color": "#ff3b3b"}], "sfx": [S("snap", "knock", -8), S("lub", "heartbeat", -2), S("dub", "heartbeat", -4)]},
  {"line": 6, "scene": "Rivers of red blood cells rushing through a vessel", "world": "body", "w": {"kind": "blood", "dist": 9}, "cam": {"type": "slide", "h": 0.3}, "in": {"type": "whip", "dir": -1},
   "gfx": [{"t": "ct", "from": 0, "to": 7000, "suffix": " LITRES", "label": "PUMPED EVERY DAY", "at": "pumps", "dur": 1.0, "y": 0.2, "color": "#ff3b3b"}], "sfx": [S("pumps", "counter", -8), S("blood", "whoosh", -10)]},
  {"line": 7, "scene": "A glowing red line wraps around the Earth", "world": "space", "w": {"phase": 2.0, "props": [P("glow", rep={"n": 60, "area": [0.1, 0.1]}, pos=[0, 0, 0], o={"color": "#ff3a3a", "size": 0.35, "opacity": 0.9}, seed=3, name="ring")], "earthOpts": {}}, "cam": {"type": "orbit", "d": 10, "h": 0.6, "from": -0.4, "to": 0.4}, "in": {"type": "fade", "dur": 0.4},
   "gfx": [{"t": "ct", "from": 0, "to": 2, "suffix": "X AROUND EARTH", "at": "wrap", "dur": 0.8, "y": 0.2}, kin("BLOOD VESSELS", ["VESSELS"], at="vessels", y=0.3, color="#ff3b3b")], "sfx": [S("long", "riser", -10, 1.2), S("twice", "ding", -6)]},
  {"line": 8, "scene": "A person sleeps peacefully as the heartbeat continues", "world": "room", "w": {"kind": "bedroom", "night": True, "props": [P("bed", at=[0, 0], ry=0), P("person", pos=[0, 0.55, 0.1], ry=0, anim={"sleep": 1})], "focus": [0, 0.8, 0], "dist": 5, "height": 2},
   "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [kin("IT NEVER TAKES A BREAK", ["NEVER"], at="never", color="#ff3b3b")], "sfx": [S("never", "heartbeat", -6), S("sleep", "heartbeat", -8)], "amb": {"name": "crickets", "gain": -24}},
 ]}

# ---------------------------------------------------------------- 105 STARS TWINKLE
SKYSTARS = lambda n=70, tw=3, extra=(), **k: {"time": "dusk", "hills": 16, "props": [P("glow", rep={"n": n, "area": [160, 40]}, at=[0, -110], y=40, o={"color": "#f4f8ff", "size": 1.8, "opacity": 1.0}, twinkle=tw, seed=6), P("pine", rep={"n": 18, "area": [50, 8]}, at=[0, -16], seed=3, s=1.5)] + list(extra), "focus": [0, 14, -40], "dist": 24, "height": -2, **k}
PLANS["sci-stars-twinkle"] = {"hook": {"top": "WHY DO", "line": "STARS", "hi": "TWINKLE?"}, "style": "cosmic",
 "highlight": ["twinkle", "atmosphere", "tricks", "straight", "swirling", "warm", "cold", "bend", "flicker", "colour", "planets", "discs", "still", "hubble", "space"],
 "music": [{"at": 0, "mood": "wonder", "intensity": 0.6}, {"at": 3, "mood": "mystery", "intensity": 0.55}, {"at": 6, "mood": "calm", "intensity": 0.55}, {"at": 8, "mood": "wonder", "intensity": 0.7}],
 "shots": [
  {"line": 0, "scene": "A twinkling starry sky over a silhouetted forest", "world": "land", "w": SKYSTARS(extra=[P("person", at=[0, 0], ry=3.14, anim={"look": 0.2})]), "cam": {"type": "crane", "from": 0.5, "to": 3}, "sfx": [S(0, "riser", -12, 1.4), S("twinkle", "shimmer", -6)], "amb": {"name": "crickets", "gain": -22}},
  {"line": 1, "scene": "A star flickers, the air shimmers", "world": "land", "w": SKYSTARS(tw=6), "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "stamp", "text": "THEY DON'T", "at": "don't", "y": 0.18, "size": 90, "color": "#ff3b3b"}, kin("IT'S OUR ATMOSPHERE", ["ATMOSPHERE"], at="atmosphere", color="#3fe0ff", y=0.3)], "sfx": [S("don't", "record_scratch", -10), S("tricks", "sneak", -10)]},
  {"line": 2, "scene": "A beam of starlight travels straight through space", "world": "space", "w": {"earth": False, "props": [P("glow", pos=[-12, 0, 0], o={"color": "#ffffff", "size": 2.2, "opacity": 1.0}, move=["go", [20, 0, 0]]), P("glow", pos=[-14, 0, 0], o={"color": "#bfe0ff", "size": 1.0, "opacity": 0.7}, move=["go", [20, 0, 0]])], "dist": 12, "height": 0.3},
   "cam": {"type": "slide", "d": 12}, "in": {"type": "whip", "dir": 1}, "events": [{"e": "go", "at": "crosses", "dur": 3.0}],
   "gfx": [kin("A PERFECTLY STRAIGHT LINE", ["STRAIGHT"], at="perfectly", color="#ffd23f")], "sfx": [S("crosses", "whoosh", -8), S("straight", "zip_away", -10)]},
  {"line": 3, "scene": "The light reaches Earth's glowing atmosphere", "world": "space", "w": {"phase": 1.6, "earthOpts": {"atmoStrength": 2.8}, "props": [P("glow", pos=[6, 1.4, 4], o={"color": "#ffffff", "size": 1.2, "opacity": 1.0}, move=["hit", [-4.6, -0.6, -2.4]])]},
   "cam": {"type": "push", "d": 8, "h": 0.8}, "in": {"type": "cut"}, "events": [{"e": "hit", "at": "final", "dur": 1.6}],
   "gfx": [kin("SWIRLING AIR", ["SWIRLING"], at="moving", color="#3fe0ff")], "sfx": [S("hits", "impact", -10), S("swirling", "swish", -8)]},
  {"line": 4, "scene": "Warm and cold pockets of air bend the light", "world": "land", "w": SKYSTARS(tw=5, extra=[P("glow", rep={"n": 10, "area": [60, 10]}, at=[0, -40], y=12, o={"color": "#ff8a3a", "size": 14, "opacity": 0.18}, drive=[2, 0], wrap=80, seed=3), P("glow", rep={"n": 10, "area": [60, 10]}, at=[0, -40], y=16, o={"color": "#3a8aff", "size": 14, "opacity": 0.18}, drive=[-2, 0], wrap=80, seed=5)]),
   "cam": {"type": "slide"}, "in": {"type": "fade", "dur": 0.4},
   "gfx": [{"t": "chip", "text": "WARM AIR", "at": "warm", "align": "center", "y": 0.13, "bg": "#e0602a"}, {"t": "chip", "text": "COLD AIR", "at": "cold", "align": "center", "y": 0.19, "bg": "#2a6aff"}, kin("LIGHT BENDS", ["BENDS"], at="bend", color="#ffd23f", y=0.3)], "sfx": [S("warm", "pop", -10), S("cold", "pop", -10), S("bend", "slide_down", -8)]},
  {"line": 5, "scene": "One star flickers through colours", "world": "space", "w": {"earth": False, "props": [P("glow", pos=[0, 0, 0], o={"color": "#ffffff", "size": 1.4, "opacity": 0.9}, twinkle=3)] + [P("glow", pos=[0, 0, 0], o={"color": c, "size": 3.6, "opacity": 0.85}, twinkle=5 + 2 * k, seed=k + 2) for k, c in enumerate(["#ff3a3a", "#3a6aff", "#3aff6a"])], "dist": 10, "height": 0},
   "cam": {"type": "push", "from": 1.1, "to": 0.8}, "in": {"type": "zoom"},
   "gfx": [{"t": "steps", "items": [{"label": "1", "text": "FLICKER"}, {"label": "2", "text": "SHIFT"}, {"label": "3", "text": "CHANGE COLOUR"}], "at": "flicker", "every": 0.6, "y": 0.16}], "sfx": [S("flicker", "glitch", -10), S("shift", "blip", -8), S("colour", "shimmer", -8)]},
  {"line": 6, "scene": "A bright steady planet among twinkling stars", "world": "land", "w": SKYSTARS(extra=[P("glow", pos=[14, 34, -110], o={"color": "#ffe0a0", "size": 5, "opacity": 1.0}, name="planet")]), "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "whip", "dir": -1},
   "gfx": [{"t": "ret", "anchor": "planet", "r": 70, "at": "planets", "color": "#ffd23f"}, {"t": "chip", "text": "TINY DISCS, NOT POINTS", "at": "discs", "align": "center", "y": 0.2, "bg": "#7a4aff"}], "sfx": [S("planets", "ding", -8), S("discs", "pop", -8)]},
  {"line": 7, "scene": "An astronaut floats above Earth, stars perfectly still", "world": "space", "w": {"phase": 2.2, "focus": [0, 2.6, 0], "dist": 6, "height": 0.5, "props": [P("astronaut", pos=[0.6, 2.6, 2.5], ry=-0.6, s=0.5, bob=0.1)]},
   "cam": {"type": "orbit", "d": 6, "from": -0.2, "to": 0.2}, "in": {"type": "fade", "dur": 0.4},
   "gfx": [kin("PERFECTLY STILL", ["STILL"], at="perfectly", color="#3fe0ff")], "sfx": [S("above", "angelic", -12), S("still", "freeze", -10)]},
  {"line": 8, "scene": "The Hubble telescope orbits above Earth", "world": "space", "w": {"phase": 1.8, "focus": [0, 2.6, 0], "dist": 7, "height": 0.5, "props": [P("hubble", pos=[0, 2.6, 2.2], ry=0.5, s=0.6, bob=0.05, name="hubble")]},
   "cam": {"type": "pull", "from": 0.85, "to": 1.2}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "call", "anchor": "hubble", "text": "HUBBLE", "at": "hubble", "dx": 140, "dy": -260}, kin("SENT INTO SPACE", ["SPACE"], at="sent", color="#ffd23f")], "sfx": [S("telescopes", "whoosh", -10), S("space", "stinger", -6)]},
 ]}

if __name__ == "__main__":
    only = sys.argv[1:] or list(PLANS)
    for name in only:
        out = os.path.join(ROOT, "projects", name, "story", "plan.json"); os.makedirs(os.path.dirname(out), exist_ok=True)
        json.dump(PLANS[name], open(out, "w"), indent=1); print("wrote", out)
