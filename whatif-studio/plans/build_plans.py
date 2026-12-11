#!/usr/bin/env python3
"""Writes story/plan.json for Reels 72-80 (What-If 3D Studio, plan-driven shots)."""
import json, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def kin(text, hi=(), y=0.24, size=None, sync=True, at=None, color=None, out=None):
    d = {"t": "kin", "text": text, "sync": sync, "hi": list(hi), "y": y}
    if out is not None: d["out"] = out
    if size: d["size"] = size
    if at is not None: d["at"] = at
    if color: d["hiColor"] = color
    return d
def S(at, name, gain=-8, dur=None):
    d = {"at": at, "name": name, "gain": gain}
    if dur: d["dur"] = dur
    return d
def P(type, **k): return {"type": type, **k}
def crowd(n, area, at=(0, 0), seed=1, anim=None, **k): return P("person", rep={"n": n, "area": list(area)}, at=list(at), seed=seed, ry=k.pop("ry", 0.0), anim=anim or {}, **k)
WH = lambda t="whoosh", g=-10: S(0.05, t, g)

PLANS = {}

# ---------------------------------------------------------------- 72 MOON YEAR
MOON = {"palette": "moon", "hills": 14, "earthSky": {"r": 14, "at": [40, 60, -240]}}
def moonw(**k): d = dict(MOON); d.update(k); return d
PLANS["what-if-moon-year"] = {"hook": {"line": "YOU LIVED A YEAR", "hi": "ON THE MOON?"}, "style": "cosmic",
 "highlight": ["sixth", "higher", "weaken", "darkness", "120", "130", "buried", "glass", "Earth", "forever"],
 "music": [{"at": 0, "mood": "wonder", "intensity": 0.55}, {"at": 4, "mood": "tension", "intensity": 0.7}, {"at": 7, "mood": "wonder", "intensity": 0.6}, {"at": 8, "mood": "sad", "intensity": 0.5}],
 "shots": [
  {"line": 0, "scene": "Astronaut beside a lunar base dome, Earth in the black sky", "world": "land", "w": moonw(props=[P("astronaut", at=[0, 0], ry=0.5, anim={"wave": 1}, name="me"), P("dome", at=[-6, -8], o={"r": 3.5}), P("dome", at=[5, -14], o={"r": 2.5})]),
   "cam": {"type": "push", "d": 9, "h": 1.6, "a": 0.3}, "sfx": [S(0, "riser", -12, 2), S("moon", "shimmer", -8)], "amb": {"name": "hum", "gain": -26}},
  {"line": 1, "scene": "Astronaut bounces gently; gravity readout", "world": "land", "w": moonw(props=[P("astronaut", at=[0, 0], ry=0.3, jumpEv="hop", jumpH=1.2, name="me")]),
   "cam": {"type": "orbit", "d": 7, "h": 1.2, "from": 0.6, "to": 1.2}, "in": {"type": "flash", "dur": 0.35}, "events": [{"e": "hop", "at": "sixth", "dur": 1.2}],
   "gfx": [{"t": "ct", "from": 1, "to": 6, "prefix": "1/", "at": "sixth", "dur": 0.6, "label": "OF EARTH'S GRAVITY", "y": 0.25}], "sfx": [WH(), S("sixth", "boing", -10)]},
  {"line": 2, "scene": "Astronaut leaps six times higher, Earth behind", "world": "land", "w": moonw(props=[P("astronaut", at=[0, 0], jumpEv="jump", jumpH=5, name="me")], earthSky={"r": 12, "at": [-20, 45, -200]}),
   "cam": {"type": "low", "d": 9, "h": 0.5, "up": 3}, "in": {"type": "whip", "dir": 1}, "events": [{"e": "jump", "at": "jump", "dur": 1.8}],
   "gfx": [{"t": "ct", "from": 1, "to": 6, "suffix": "X HIGHER", "at": "six", "dur": 0.7, "y": 0.22}], "sfx": [S("jump", "boing", -8), S("jump", "whoosh", -10)]},
  {"line": 2, "from": "but", "scene": "Inside the dome: the astronaut slumps, weak", "world": "room", "w": {"kind": "lab", "props": [P("astronaut", at=[0, 0], ry=0.4, anim={"slump": 1}), P("bed", at=[3, -2], ry=-0.3), P("desk", at=[-3, -3])]},
   "cam": {"type": "push", "d": 6, "h": 1.8}, "in": {"type": "cut"},
   "gfx": [{"t": "bar", "label": "MUSCLE & BONE", "value": 0.45, "vt": "WEAKER", "at": "muscles", "color": "#ff3b3b", "y": 0.25}], "sfx": [S("weaken", "sad_trombone", -14)]},
  {"line": 3, "scene": "Lunar landscape: two weeks of sun, then two weeks of night falls", "world": "land", "w": moonw(props=[P("dome", at=[0, -4], o={"r": 3}), P("astronaut", at=[3, 2], ry=-0.6)]),
   "cam": {"type": "slide", "d": 14, "h": 3}, "in": {"type": "fade", "dur": 0.4},
   "gfx": [{"t": "chip", "text": "14 DAYS OF SUN", "at": "sunlight", "bg": "#f39c12", "align": "center", "y": 0.2, "out": "darkness"}, {"t": "tint", "color": "#000010", "at": "darkness", "dur": 0.8, "a": 0.7},
           {"t": "chip", "text": "14 DAYS OF DARK", "at": "darkness", "bg": "#34495e", "align": "center", "y": 0.2}], "sfx": [S("sunlight", "shimmer", -10), S("darkness", "slide_down", -8)]},
  {"line": 4, "scene": "Temperature swings: scorching red then frozen blue", "world": "land", "w": moonw(props=[P("astronaut", at=[0, 0], ry=0.2, anim={"shiver": 1})]),
   "cam": {"type": "push", "d": 6, "h": 1.5}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "tint", "color": "#ff3010", "at": 0, "dur": 0.5, "a": 0.35, "out": "minus"}, {"t": "ct", "from": 0, "to": 120, "suffix": "°C", "at": 0.3, "dur": 1.0, "y": 0.22, "out": "minus"},
           {"t": "tint", "color": "#2a80ff", "at": "minus", "dur": 0.5, "a": 0.35}, {"t": "ct", "from": 0, "to": -130, "suffix": "°C", "at": "minus", "dur": 1.0, "y": 0.22, "color": "#3fe0ff"}],
   "sfx": [S(0.2, "fire", -12) if False else S(0.2, "riser", -12, 1), S("minus", "freeze", -6)]},
  {"line": 5, "scene": "The base dome sinks under a mound of moon dust as a radiation shield", "world": "land", "w": moonw(props=[P("dome", at=[0, 0], o={"r": 4}, sink="bury", sinkBy=3.2, name="home")], focus=[0, 1.5, 0]),
   "cam": {"type": "orbit", "d": 14, "h": 4, "from": -0.4, "to": 0.4}, "in": {"type": "whip", "dir": -1}, "events": [{"e": "bury", "at": "buried", "dur": 1.6}],
   "gfx": [{"t": "banner", "text": "RADIATION  •  ", "at": "radiation", "y": 0.2, "color": "#ff3b3b"}, {"t": "call", "anchor": "home", "text": "BURIED HOME", "at": "buried", "dx": 160, "dy": -260}],
   "sfx": [S("radiation", "buzz", -10), S("buried", "slide_down", -8)]},
  {"line": 6, "scene": "Extreme close-up of jagged moon dust shards like glass", "world": "land", "w": moonw(hills=4, props=[P("box", rep={"n": 70, "area": [4, 4]}, o={"size": [0.06, 0.35, 0.06], "color": "#b8b8bc"}, rz=0.6, ry=0.0, rj=3, seed=4), P("astronaut", at=[0.8, -1.5], ry=0.2, s=1)], focus=[0, 0.3, 0], dist=3.2, height=0.6),
   "cam": {"type": "push", "from": 1.3, "to": 0.8}, "in": {"type": "zoom"},
   "gfx": [kin("SHARP AS GLASS", ["GLASS"], color="#ff3b3b"), {"t": "flash", "at": "glass", "dur": 0.25}], "sfx": [S("dangerous", "dun_dun", -10), S("glass", "glass_break", -6)]},
  {"line": 7, "scene": "Astronaut gazes up at a huge blue Earth hanging in the black sky", "world": "land", "w": moonw(earthSky={"r": 22, "at": [0, 38, -150]}, props=[P("astronaut", at=[0, 0], ry=3.14, anim={"look": 1})], focus=[0, 1.5, 0]),
   "cam": {"type": "crane", "d": 7, "from": 0.4, "to": 2.4, "look": [0, 5, 0]}, "in": {"type": "fade", "dur": 0.5},
   "gfx": [kin("EARTH IN YOUR SKY", ["EARTH"], y=0.62, sync=False, at="earth")], "sfx": [S(0.2, "angelic", -12), S("earth", "shimmer", -10)]},
  {"line": 8, "scene": "Back on Earth: the returning astronaut walks slowly, weaker", "world": "land", "w": {"time": "golden", "hills": 16, "props": [P("astronaut", at=[0, 0], ry=1.2, anim={"walk": 0.5, "heavy": 1}, drive=[0.4, 0], wrap=30), P("tree", rep={"n": 8, "area": [40, 10]}, at=[0, -16], seed=2, s=1.4)]},
   "cam": {"type": "slide", "d": 8, "h": 1.8, "from": -0.5, "to": 1}, "in": {"type": "flash", "dur": 0.4},
   "gfx": [kin("WEAKER • CHANGED FOREVER", ["CHANGED", "FOREVER"], size=100)], "sfx": [S("weaker", "slowmo", -10), S("forever", "stinger", -8)]},
 ]}

# ---------------------------------------------------------------- 73 BIGGER EARTH
PLANS["what-if-bigger-earth"] = {"hook": {"line": "EARTH WAS", "hi": "TWICE AS BIG?"}, "style": "cosmic",
 "highlight": ["double", "heavy", "half", "thicker", "stockier", "twice", "orbit", "Moon"],
 "music": [{"at": 0, "mood": "wonder", "intensity": 0.55}, {"at": 2, "mood": "playful", "intensity": 0.5}, {"at": 6, "mood": "tension", "intensity": 0.7}, {"at": 8, "mood": "epic", "intensity": 0.6}],
 "shots": [
  {"line": 0, "scene": "Earth inflates to twice its size next to a ghost of the normal Earth", "world": "space", "w": {"growEv": "grow", "growTo": 2, "ghost": True, "ghostAt": [3.0, -3.4, 2.5], "phase": 2.2},
   "cam": {"type": "pull", "from": 1.25, "to": 1.9, "a": 0.2, "h": 0.5}, "events": [{"e": "grow", "at": "twice", "dur": 1.0}],
   "gfx": [{"t": "call", "anchor": "small", "text": "TODAY", "at": 0.3, "dx": -150, "dy": 200}], "sfx": [S(0, "riser", -12, 1.5), S("twice", "powerup", -6), S("big", "boom_real", -10)]},
  {"line": 1, "scene": "Same rock, double mass: gravity readout ticks to 2G", "world": "space", "w": {"r": 3, "phase": 3.0}, "cam": {"type": "orbit", "d": 13, "h": 1, "from": -0.3, "to": 0.3}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "ct", "from": 1, "to": 2, "decimals": 0, "suffix": "X", "label": "GRAVITY", "at": "double", "dur": 0.6, "y": 0.22}], "sfx": [WH(), S("double", "impact", -6)]},
  {"line": 2, "scene": "A man trudges heavily, as if carrying another person on his back", "world": "land", "w": {"time": "day", "hills": 14, "props": [P("person", at=[0, 0], ry=1.57, anim={"walk": 0.6, "heavy": 1}, drive=[0.35, 0], wrap=40, seed=1, name="me"), P("person", at=[0, 0], y=1.15, ry=1.57, anim={"armsUp": 0.6}, drive=[0.35, 0], wrap=40, seed=6, s=0.85), P("tree", rep={"n": 8, "area": [40, 8]}, at=[0, -14], seed=3, s=1.5)]},
   "cam": {"type": "keys", "keys": [[0, [-3, 1.8, 7], [0, 1.4, 0]], [4, [3, 1.6, 6], [1.5, 1.4, 0]]]}, "in": {"type": "whip", "dir": 1},
   "gfx": [kin("TWICE AS HEAVY", ["HEAVY"], color="#ff3b3b")], "sfx": [S("heavy", "punch", -10), S("step", "footstep", -6)]},
  {"line": 3, "scene": "Everest-like peak squashes down to half its height", "world": "land", "w": {"time": "golden", "fog": [200, 1400], "hills": 30, "mountain": {"r": 70, "h": 110, "at": [0, 53, -180]}, "shrinkEv": "shrink", "focus": [0, 35, -180], "dist": 300, "height": -10},
   "cam": {"type": "push", "from": 1.1, "to": 0.95, "h": 5}, "in": {"type": "cut"}, "events": [{"e": "shrink", "at": "half", "dur": 1.2}],
   "gfx": [{"t": "ct", "from": 8849, "to": 4400, "suffix": " M", "label": "EVEREST", "at": "half", "dur": 1.2, "y": 0.22}], "sfx": [S("everest", "whoosh", -10), S("half", "slide_down", -6)]},
  {"line": 4, "scene": "Planet with a thick glowing atmosphere halo", "world": "space", "w": {"earthOpts": {"atmoStrength": 3.6, "atmoColor": "#6ab8ff"}, "phase": 1.0}, "cam": {"type": "orbit", "d": 9, "h": 0.4, "from": 0.4, "to": -0.2}, "in": {"type": "fade", "dur": 0.4},
   "gfx": [kin("A MUCH THICKER ATMOSPHERE", ["THICKER"], size=100)], "sfx": [S("thicker", "shimmer", -8)], "amb": {"name": "wind", "gain": -26}},
  {"line": 5, "scene": "Short, stocky, heavy-boned animals: bears lumber across the plain", "world": "land", "w": {"time": "day", "hills": 16, "props": [P("bear", rep={"n": 4, "area": [12, 4]}, at=[0, 0], ry=1.4, drive=[0.6, 0], wrap=40, seed=3), P("pine", rep={"n": 12, "area": [60, 10]}, at=[0, -18], seed=5, s=1.4)], "focus": [0, 1, 0], "dist": 11, "height": 1.0},
   "cam": {"type": "low", "h": 0.6, "up": 1}, "in": {"type": "whip", "dir": -1},
   "gfx": [kin("SHORT • STOCKY • THICK BONES", ["STOCKY"], size=96)], "sfx": [WH(), S("stockier", "footstep", -6)]},
  {"line": 6, "scene": "Rocket lifts off; escape speed counter doubles", "world": "land", "w": {"time": "dusk", "sun": [30, 40, 60], "hills": 12, "props": [P("rocket", at=[0, 0], move=["launch", [0, 18, 0]], name="rocket"), P("smoke", at=[0, 0], o={"count": 80})], "focus": [0, 8, 0], "dist": 34, "height": 2},
   "cam": {"type": "low", "h": 1, "up": 8}, "in": {"type": "flash", "dur": 0.3}, "events": [{"e": "launch", "at": "leaving", "dur": 2.4}],
   "gfx": [{"t": "ct", "from": 11.2, "to": 22.4, "decimals": 1, "suffix": " KM/S", "label": "ESCAPE SPEED", "at": "twice", "dur": 1.0, "y": 0.2}], "sfx": [S("leaving", "riser", -8, 2), S("twice", "boom_real", -8)], "amb": {"name": "wind", "gain": -22}},
  {"line": 7, "scene": "The rocket struggles and stalls far below orbit", "world": "land", "w": {"time": "dusk", "sun": [30, 40, 60], "hills": 12, "props": [P("rocket", at=[0, 0], move=["rise", [0, 9, 0]], name="rocket"), P("smoke", at=[0, 0], o={"count": 80})], "focus": [0, 12, 0], "dist": 40, "height": 4},
   "cam": {"type": "push", "from": 1.1, "to": 0.9, "shake": [{"at": "orbit", "amp": 0.6}]}, "in": {"type": "cut"}, "events": [{"e": "rise", "at": 0, "dur": 1.6}],
   "gfx": [kin("CAN'T REACH ORBIT", ["ORBIT"], color="#ff3b3b"), {"t": "xmark", "at": "orbit+0.2", "y": 0.5, "r": 120}], "sfx": [S("orbit", "record_scratch", -8), S("orbit+0.3", "sad_trombone", -12)]},
  {"line": 8, "scene": "Huge Earth and a lonely Moon nobody ever visits; camera pulls back", "world": "space", "w": {"r": 3, "moon": True, "moonR": 0.8, "moonAt": [7, 2, 3], "phase": 2.6}, "cam": {"type": "pull", "from": 0.8, "to": 1.3, "a": 0.6, "h": 1.0, "focus": [2, 0.5, 1]}, "in": {"type": "fade", "dur": 0.5},
   "gfx": [{"t": "ret", "anchor": "moon", "r": 80, "at": "moon", "color": "#ffd23f"}, kin("NEVER TO THE MOON", ["MOON"], y=0.2)], "sfx": [S("never", "dun_dun", -10), S("moon", "angelic", -14)]},
 ]}

# ---------------------------------------------------------------- 74 NO SALT
SALT = [P("table", at=[0, 0], o={"color": "#c8a878", "r": 2.4}), P("salt", at=[0, 0], y=1.06, s=1.0, name="salt")]
PLANS["what-if-no-salt"] = {"hook": {"line": "YOU QUIT", "hi": "SALT FOREVER?"}, "style": "cosmic",
 "highlight": ["drop", "sodium", "signal", "kidneys", "headaches", "cramps", "heart", "seizures", "coma", "hyponatremia", "zero"],
 "music": [{"at": 0, "mood": "playful", "intensity": 0.5}, {"at": 2, "mood": "mystery", "intensity": 0.6}, {"at": 6, "mood": "tension", "intensity": 0.8}, {"at": 8, "mood": "hopeful", "intensity": 0.55}],
 "shots": [
  {"line": 0, "scene": "Kitchen table: a salt shaker gets a big red X", "world": "room", "w": {"kind": "kitchen", "props": SALT + [P("person", at=[2.2, -1.2], ry=-0.6, anim={"think": 1})], "focus": [0, 1.4, 0], "dist": 6.5, "height": 1.4},
   "cam": {"type": "push", "from": 1.3, "to": 0.9}, "gfx": [{"t": "xmark", "at": "salt", "y": 0.56, "r": 110}], "sfx": [S(0, "riser", -12, 1.6), S("salt", "record_scratch", -8)]},
  {"line": 1, "scene": "Inside a blood vessel, a pressure gauge dips", "world": "body", "w": {"kind": "blood", "dist": 10}, "cam": {"type": "slide", "h": 0.3}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "bar", "label": "BLOOD PRESSURE", "value": 0.42, "vt": "↓ A LITTLE", "at": "blood", "y": 0.24}], "sfx": [WH(), S("drop", "slide_down", -10)], "amb": {"name": "heartbeat", "gain": -20}},
  {"line": 2, "scene": "A glowing neuron firing signals, sodium ions around it", "world": "body", "w": {"kind": "neuron", "focus": [4, 0, -1], "dist": 12}, "cam": {"type": "orbit", "from": -0.4, "to": 0.3, "h": 1.2}, "in": {"type": "zoom"},
   "gfx": [kin("NERVES NEED SODIUM", ["SODIUM"], at=0.2), {"t": "call", "anchor": "cell", "text": "SIGNAL", "at": "signal", "dx": 140, "dy": 240}], "sfx": [S("sodium", "blip", -8), S("signal", "zip_away", -8)], "amb": {"name": "hum", "gain": -24}},
  {"line": 3, "scene": "Kidneys hold on: sodium ions held in the bloodstream", "world": "body", "w": {"kind": "blood", "dist": 8}, "cam": {"type": "push", "h": 0.2}, "in": {"type": "whip", "dir": 1},
   "gfx": [{"t": "chip", "text": "KIDNEYS: HOLD ON!", "at": "kidneys", "align": "center", "y": 0.2, "bg": "#ff3b3b"}, kin("EVERY BIT", ["BIT"], y=0.3, at="every")], "sfx": [S("kidneys", "pop", -8), S("hold", "punch", -10)]},
  {"line": 4, "scene": "Tired man slumped at home, headache", "world": "room", "w": {"kind": "home", "props": [P("person", at=[0.5, 0], ry=0.3, anim={"slump": 1}, name="me"), P("bed", at=[-2.6, -2.5])], "focus": [0, 1.3, 0], "dist": 6},
   "cam": {"type": "push", "h": 1.6}, "in": {"type": "cut"},
   "gfx": [{"t": "steps", "items": [{"label": "1", "text": "HEADACHES"}, {"label": "2", "text": "CRAMPS"}, {"label": "3", "text": "TIREDNESS"}], "at": "headaches", "every": 0.7, "y": 0.16}],
   "sfx": [S("headaches", "hit", -10), S("cramps", "hit", -10), S("tiredness", "snore", -10)]},
  {"line": 5, "scene": "A beating heart that weakens", "world": "body", "w": {"kind": "heart", "weakEv": "weak"}, "cam": {"type": "push", "d": 9, "h": 0.4}, "in": {"type": "flash", "dur": 0.3}, "events": [{"e": "weak", "at": "contract", "dur": 1.0}],
   "gfx": [kin("YOUR HEART NEEDS SODIUM", ["HEART", "SODIUM"], size=100)], "sfx": [S("heart", "heartbeat", -4, 2.5)]},
  {"line": 6, "scene": "Neuron signals sputter and die as sodium drains away; red warning", "world": "body", "w": {"kind": "neuron", "slowEv": "slow", "drainEv": "slow", "focus": [3, 0, -1], "dist": 11}, "cam": {"type": "push", "h": 0.8, "shake": [{"at": "seizures", "amp": 0.5, "dur": 0.8}]}, "in": {"type": "whip", "dir": -1},
   "events": [{"e": "slow", "at": "fell", "dur": 2.4}], "gfx": [{"t": "tint", "color": "#ff1010", "at": "confusion", "a": 0.25}, kin("CONFUSION • SEIZURES • COMA", ["COMA"], size=96, color="#ff3b3b"), {"t": "glitch", "at": "seizures", "dur": 0.5}],
   "sfx": [S("confusion", "glitch", -8), S("seizures", "glitch", -6), S("coma", "flatline", -10, 1.5)], "amb": {"name": "hospital", "gain": -22}},
  {"line": 7, "scene": "Hospital room: patient in bed, diagnosis stamped", "world": "room", "w": {"kind": "clinic", "props": [P("bed", at=[0, 0], ry=0), P("person", at=[0, 1.35], y=0.5, anim={"sleep": 1}), P("person", at=[2, -1], ry=-0.8, o={"shirt": "#ffffff"}, anim={"talk": 1})], "focus": [0.5, 1, 0], "dist": 7},
   "cam": {"type": "orbit", "h": 2.6, "from": -0.3, "to": 0.2}, "in": {"type": "cut"}, "gfx": [{"t": "stamp", "text": "HYPONATREMIA", "at": "hyponatremia", "y": 0.22, "size": 84, "color": "#ff3b3b"}], "sfx": [S("hyponatremia", "stinger", -8)], "amb": {"name": "hospital", "gain": -22}},
  {"line": 8, "scene": "Two salt shakers: too much versus none", "world": "room", "w": {"kind": "kitchen", "props": [P("table", at=[0, 0], o={"color": "#c8a878", "r": 2.6}), P("salt", at=[-0.9, 0], y=1.06, grow=["much", 1.6]), P("salt", at=[0.9, 0], y=1.06, hide="zero")], "focus": [0, 1.5, 0], "dist": 6.5, "height": 1.2},
   "cam": {"type": "push"}, "in": {"type": "whip", "dir": 1}, "events": [{"e": "much", "at": "much", "dur": 0.6}, {"e": "zero", "at": "zero", "dur": 0.2}],
   "gfx": [kin("ZERO ISN'T THE ANSWER", ["ZERO"], at="zero")], "sfx": [S("much", "boing", -10), S("zero", "pop", -6)]},
  {"line": 9, "scene": "One salt shaker, with the healthy daily amount", "world": "room", "w": {"kind": "kitchen", "props": SALT, "focus": [0, 1.6, 0], "dist": 5.5, "height": 0.8}, "cam": {"type": "orbit", "from": -0.4, "to": 0.4}, "in": {"type": "flash", "dur": 0.35},
   "gfx": [{"t": "ct", "from": 0, "to": 1.5, "decimals": 1, "suffix": " G", "label": "SODIUM A DAY", "at": "one", "dur": 1.0, "y": 0.22}, {"t": "check", "at": "day", "y": 0.42, "r": 90}], "sfx": [S("one", "counter", -10), S("day", "ding", -6)]},
 ]}

# ---------------------------------------------------------------- 75 HIBERNATE
PLANS["what-if-hibernate"] = {"hook": {"line": "HUMANS COULD", "hi": "HIBERNATE?"}, "style": "cosmic",
 "highlight": ["slow", "months", "winter", "strong", "ageing", "Mars", "sleep", "stars"],
 "music": [{"at": 0, "mood": "calm", "intensity": 0.5}, {"at": 4, "mood": "hopeful", "intensity": 0.55}, {"at": 6, "mood": "wonder", "intensity": 0.65}, {"at": 8, "mood": "epic", "intensity": 0.6}],
 "shots": [
  {"line": 0, "scene": "Snowy night: a man and a bear curled up asleep side by side", "world": "land", "w": {"time": "dusk", "palette": "snow", "hills": 20, "snow": True, "props": [P("bear", at=[-1.4, 0], ry=0.8), P("person", at=[1.2, 0.8], y=0, ry=-0.4, anim={"sleep": 1}), P("pine", rep={"n": 24, "area": [60, 30]}, at=[0, -20], o={"snow": True}, seed=3, s=1.5)], "focus": [0, 0.8, 0], "dist": 7, "height": 2.6},
   "cam": {"type": "push", "from": 1.3, "to": 0.9}, "sfx": [S(0, "riser", -14, 1.6), S("bears", "snore_real", -8)], "amb": {"name": "wind", "gain": -22}},
  {"line": 1, "scene": "A heart beating slower and slower; body cools to blue", "world": "body", "w": {"kind": "heart", "weakEv": "slow"}, "cam": {"type": "push", "d": 9}, "in": {"type": "flash", "dur": 0.3}, "events": [{"e": "slow", "at": "slow", "dur": 2.0}],
   "gfx": [{"t": "ct", "from": 70, "to": 4, "label": "BEATS PER MINUTE", "at": "slow", "dur": 1.6, "y": 0.22}, {"t": "tint", "color": "#2a80ff", "at": "cool", "a": 0.3}], "sfx": [S(0.1, "heartbeat", -6, 2.5), S("cool", "freeze", -8)]},
  {"line": 2, "scene": "Asleep in bed for months, calendar months flying", "world": "room", "w": {"kind": "bedroom", "night": True, "props": [P("bed", at=[0, 0], ry=0), P("person", at=[0, 1.35], y=0.5, anim={"sleep": 1})], "focus": [0, 1, 0], "dist": 6, "height": 3},
   "cam": {"type": "orbit", "from": -0.5, "to": 0.4}, "in": {"type": "fade", "dur": 0.4},
   "gfx": [{"t": "stamp", "text": "MONTHS", "at": "months", "y": 0.2, "size": 100}, kin("LIVING OFF BODY FAT", ["FAT"], y=0.3, at="living")], "sfx": [S("sleep", "snore_real", -8), S("months", "clock", -8)]},
  {"line": 3, "scene": "Blizzard over a dark town; winter skipped", "world": "land", "w": {"time": "storm", "palette": "snow", "hills": 16, "snow": True, "props": [P("house", rep={"n": 8, "area": [30, 10]}, at=[0, -6], o={"lit": True}, seed=5), P("pine", rep={"n": 16, "area": [50, 20]}, at=[0, -20], o={"snow": True}, seed=8, s=1.4)], "focus": [0, 2, -6], "dist": 16, "height": 3},
   "cam": {"type": "slide"}, "in": {"type": "whip", "dir": 1}, "gfx": [kin("SKIP WINTER", ["WINTER"], at="skip"), {"t": "xmark", "at": "winter", "y": 0.45, "r": 110}], "sfx": [S("skip", "zip_away", -8), S("winter", "whoosh", -8)], "amb": {"name": "wind", "gain": -16}},
  {"line": 4, "scene": "Bear wakes in spring, strong; man stretches awake", "world": "land", "w": {"time": "day", "hills": 18, "props": [P("bear", at=[-2, 0], ry=0.6), P("person", at=[1.5, 0], ry=-0.3, anim={"cheer": 1}), P("tree", rep={"n": 10, "area": [40, 16]}, at=[0, -14], seed=4, s=1.5)], "focus": [0, 1.2, 0], "dist": 8, "height": 1.4},
   "cam": {"type": "push"}, "in": {"type": "flash", "dur": 0.35}, "gfx": [{"t": "bar", "label": "MUSCLE & BONE KEPT", "value": 0.95, "at": "muscle", "y": 0.22, "color": "#3ddc84"}, kin("WAKE UP STRONG", ["STRONG"], y=0.33, at="wake")], "sfx": [S("wake", "powerup", -6)], "amb": {"name": "crickets", "gain": -28}},
  {"line": 5, "scene": "Lab: a sleeping pod with a slowed clock", "world": "room", "w": {"kind": "lab", "props": [P("pod", at=[0, 0], y=1.05, ry=0), P("person", at=[0, 1.7], y=0.55, anim={"sleep": 1}), P("desk", at=[-3, -2.5], ry=0.3), P("person", at=[2.4, -1], ry=-0.7, o={"shirt": "#ffffff"}, anim={"think": 1})], "focus": [0, 1.2, 0], "dist": 7},
   "cam": {"type": "orbit", "from": 0.4, "to": -0.3, "h": 2}, "in": {"type": "cut"}, "gfx": [kin("SLOW DOWN AGEING?", ["AGEING"], at="slow")], "sfx": [S("slow", "clock", -10), S("ageing", "thinking", -10)]},
  {"line": 6, "scene": "A spaceship heading for Mars", "world": "space", "w": {"earth": False, "mars": True, "marsR": 3, "marsAt": [0, -1, -14], "ship": True, "shipAt": [-7, 2, -3], "shipDrive": 0.7, "shipS": 0.6, "focus": [0, 0, -4], "dist": 12},
   "cam": {"type": "push", "h": 1}, "in": {"type": "whip", "dir": -1}, "gfx": [{"t": "stamp", "text": "MARS", "at": "mars", "y": 0.2, "size": 110, "color": "#ff7a3a"}], "sfx": [WH(), S("mars", "stinger", -8)], "amb": {"name": "hum", "gain": -24}},
  {"line": 7, "scene": "Inside the ship: astronauts sleep in a row of glass pods", "world": "room", "w": {"kind": "dark", "props": [P("pod", row={"n": 4, "dx": 2.6}, at=[0, 0], y=1.05, ry=0), P("astronaut", row={"n": 4, "dx": 2.6}, at=[0, 1.7], y=0.55, anim={"sleep": 1})], "focus": [0, 1, 0], "dist": 8, "height": 3},
   "cam": {"type": "slide", "span": 3}, "in": {"type": "cut"},
   "gfx": [{"t": "steps", "items": [{"label": "LESS", "text": "FOOD"}, {"label": "LESS", "text": "WATER"}, {"label": "LESS", "text": "OXYGEN"}], "at": "food", "every": 0.55, "y": 0.15}], "sfx": [S("food", "pop", -8), S("water", "pop", -8), S("oxygen", "pop", -8)], "amb": {"name": "hum", "gain": -22}},
  {"line": 8, "scene": "The ship sails off into the stars past Earth", "world": "space", "w": {"ship": True, "shipAt": [3.5, 2.6, 0.5], "shipDrive": 0.5, "shipS": 0.45, "phase": 2.2, "focus": [1, 0.5, 0]}, "cam": {"type": "pull", "from": 0.8, "to": 1.4, "a": 0.8, "h": 1.2}, "in": {"type": "fade", "dur": 0.5},
   "gfx": [kin("TAKE US TO THE STARS", ["STARS"], y=0.2)], "sfx": [S(0.2, "shimmer", -8), S("stars", "angelic", -10)]},
 ]}

# ---------------------------------------------------------------- 76 FISH GONE
PLANS["what-if-fish-gone"] = {"hook": {"line": "ALL FISH", "hi": "DISAPPEARED?"}, "style": "cosmic",
 "highlight": ["billion", "jobs", "starve", "jellyfish", "algae", "climate", "silent", "protecting"],
 "music": [{"at": 0, "mood": "mystery", "intensity": 0.55}, {"at": 3, "mood": "sad", "intensity": 0.6}, {"at": 4, "mood": "tension", "intensity": 0.7}, {"at": 7, "mood": "sad", "intensity": 0.5}, {"at": 8, "mood": "hopeful", "intensity": 0.6}],
 "shots": [
  {"line": 0, "scene": "A huge school of fish over a reef blinks out of existence", "world": "sea", "w": {"goneEv": "gone"}, "cam": {"type": "push", "from": 1.2, "to": 0.9}, "events": [{"e": "gone", "at": "disappeared", "dur": 0.9}],
   "gfx": [{"t": "glitch", "at": "disappeared", "dur": 0.4}], "sfx": [S(0, "riser", -12, 1.6), S("disappeared", "zip_away", -6), S("disappeared", "glitch", -8)], "amb": {"name": "hum", "gain": -24}},
  {"line": 1, "scene": "Fish market crowd: billions of people rely on fish", "world": "land", "w": {"time": "golden", "water": True, "terrain": False, "ground": "#c8b088", "groundSize": 60, "props": [crowd(14, [8, 8], (0, 4), seed=2, anim={"talk": 1}), P("boat", rep={"n": 3, "area": [20, 4]}, at=[0, -12], bob=0.3, seed=1)], "focus": [0, 1.5, 2], "dist": 14, "height": 4},
   "cam": {"type": "slide"}, "in": {"type": "flash", "dur": 0.3}, "gfx": [{"t": "ct", "from": 0, "to": 3, "suffix": " BILLION", "label": "PEOPLE RELY ON FISH", "at": "three", "dur": 0.8, "y": 0.2}], "sfx": [WH(), S("billion", "counter", -10)], "amb": {"name": "murmur", "gain": -22}},
  {"line": 2, "scene": "Harbour: empty boats bobbing, fishermen slump", "world": "land", "w": {"time": "dusk", "water": True, "terrain": False, "ground": "#6a5a4a", "groundSize": 40, "props": [P("boat", rep={"n": 5, "area": [24, 6]}, at=[0, -14], bob=0.3, seed=4), crowd(4, [8, 3], (0, 6), seed=5, anim={"slump": 1})], "focus": [0, 1.5, 0], "dist": 16, "height": 3},
   "cam": {"type": "push"}, "in": {"type": "whip", "dir": 1}, "gfx": [kin("JOBS LOST OVERNIGHT", ["LOST"], color="#ff3b3b")], "sfx": [S("jobs", "sad_trombone", -12)], "amb": {"name": "wind", "gain": -24}},
  {"line": 3, "scene": "Seabirds, seals and dolphins with nothing to eat", "world": "land", "w": {"time": "storm", "water": True, "terrain": False, "props": [P("flock", pos=[0, 9, -4], o={"count": 40, "spread": 14, "speed": 0}), P("seal", rep={"n": 3, "area": [8, 3]}, at=[0, 2], y=0.1, bob=0.15, seed=3), P("dolphin", rep={"n": 2, "area": [10, 4]}, at=[0, -4], bob=0.5, seed=8)], "focus": [0, 2, 0], "dist": 14, "height": 2},
   "cam": {"type": "low", "h": 1.6, "up": 2}, "in": {"type": "cut"}, "gfx": [kin("SEABIRDS • SEALS • DOLPHINS", size=92), {"t": "stamp", "text": "STARVING", "at": "starve", "y": 0.34, "size": 96, "color": "#ff3b3b"}], "sfx": [S("starve", "dun_dun", -8)], "amb": {"name": "wind", "gain": -20}},
  {"line": 4, "scene": "Swarms of jellyfish multiply and fill the sea", "world": "sea", "w": {"fish": False, "jelly": 40, "jellyEv": "jelly"}, "cam": {"type": "orbit", "from": -0.4, "to": 0.4}, "in": {"type": "zoom"}, "events": [{"e": "jelly", "at": "jellyfish", "dur": 2.0}],
   "gfx": [kin("JELLYFISH TAKE OVER", ["JELLYFISH"], color="#ff9ad8", at="jellyfish")], "sfx": [S("jellyfish", "shimmer", -8), S("over", "dun_dun", -10)], "amb": {"name": "hum", "gain": -24}},
  {"line": 5, "scene": "Colourful coral fades to brown, smothered by algae", "world": "sea", "w": {"fish": False, "algaeEv": "algae", "focus": [0, 1, 0], "dist": 10, "height": 3}, "cam": {"type": "push"}, "in": {"type": "whip", "dir": -1}, "events": [{"e": "algae", "at": "smothered", "dur": 2.0}],
   "gfx": [kin("REEFS SMOTHERED BY ALGAE", ["ALGAE"], size=100)], "sfx": [S("smothered", "slowmo", -10)]},
  {"line": 6, "scene": "Earth with warming red glow: carbon not carried to the deep", "world": "space", "w": {"phase": 1.2, "earthOpts": {"atmoColor": "#ff8a5a"}}, "cam": {"type": "orbit", "d": 9.5, "h": 0.6}, "in": {"type": "cut"},
   "gfx": [{"t": "chip", "text": "CARBON → DEEP OCEAN", "at": "carbon", "align": "center", "y": 0.18, "bg": "#2a78a8"}, {"t": "tint", "color": "#ff3010", "at": "climate", "a": 0.25}, kin("CLIMATE CHANGE SPEEDS UP", ["CLIMATE"], y=0.28, at="climate", color="#ff3b3b")],
   "sfx": [S("carbon", "blip", -8), S("climate", "impact", -8)]},
  {"line": 7, "scene": "Empty, dim, silent ocean with dead coral", "world": "sea", "w": {"fish": False, "coralCount": 60, "fogFar": 45, "props": [], "algaeEv": "dead"}, "cam": {"type": "slide", "span": 4}, "in": {"type": "fade", "dur": 0.6}, "events": [{"e": "dead", "at": 0, "dur": 0.01}],
   "gfx": [kin("EMPTY • SILENT", ["SILENT"], at="empty")], "sfx": [S("silent", "slowmo", -12)], "amb": {"name": "hum", "gain": -20}},
  {"line": 8, "scene": "Fish return in a bright, healthy reef; camera pulls back", "world": "sea", "w": {"fishCount": 280}, "cam": {"type": "pull", "from": 0.8, "to": 1.3}, "in": {"type": "flash", "dur": 0.4},
   "gfx": [kin("PROTECT FISH", ["PROTECT"], at="protecting"), {"t": "check", "at": "us", "y": 0.42, "r": 90}], "sfx": [S("protecting", "shimmer", -8), S("us", "ding", -8)]},
 ]}

# ---------------------------------------------------------------- 77 AI JOBS
FACT = lambda **k: {"kind": "factory", "w": 24, "d": 20, "h": 8, **k} if "kind" not in k else {"w": 24, "d": 20, "h": 8, **k}
PLANS["what-if-ai-jobs"] = {"hook": {"line": "AI TOOK", "hi": "EVERY JOB?"}, "style": "cosmic",
 "highlight": ["workers", "themselves", "doctors", "lawyers", "programmers", "cheap", "money", "basic", "meaning", "share"],
 "music": [{"at": 0, "mood": "tension", "intensity": 0.65}, {"at": 4, "mood": "playful", "intensity": 0.5}, {"at": 5, "mood": "mystery", "intensity": 0.6}, {"at": 7, "mood": "hopeful", "intensity": 0.6}, {"at": 8, "mood": "sad", "intensity": 0.5}, {"at": 9, "mood": "epic", "intensity": 0.55}],
 "shots": [
  {"line": 0, "scene": "Rows of robots take over desks and workstations", "world": "room", "w": FACT(props=[P("robot", rep={"n": 8, "area": [14, 8]}, at=[0, -1], anim={"work": 1}, seed=2, ry=0, rj=0.4), P("arm", row={"n": 3, "dx": 5}, at=[0, -6], seed=1)], focus=[0, 1.5, 0], dist=10, height=3),
   "cam": {"type": "push", "from": 1.3, "to": 0.9}, "gfx": [{"t": "glitch", "at": "replaced", "dur": 0.4}], "sfx": [S(0, "riser", -12, 1.6), S("robots", "glitch", -8), S("job", "impact", -6)], "amb": {"name": "hum", "gain": -22}},
  {"line": 1, "scene": "Dark factory: conveyors and robot arms run all night, no people", "world": "room", "w": FACT(props=[P("conveyor", at=[0, 0], ry=1.57, o={"len": 30}), P("arm", row={"n": 4, "dx": 5}, at=[0, -2.2], seed=3), P("arm", row={"n": 4, "dx": 5}, at=[2.5, 2.2], seed=7, ry=3.14)], focus=[0, 1, 0], dist=17, height=7),
   "cam": {"type": "slide", "span": 5}, "in": {"type": "flash", "dur": 0.3}, "gfx": [{"t": "chip", "text": "24/7", "at": "night", "align": "center", "y": 0.18}, kin("NO WORKERS AT ALL", ["NO"], y=0.27, at="no", color="#ff3b3b")], "sfx": [S("night", "clock", -10), S("workers", "buzz", -10)], "amb": {"name": "hum", "gain": -18}},
  {"line": 2, "scene": "Driverless trucks, taxis and vans roll down a city road", "world": "land", "w": {"time": "day", "terrain": False, "ground": "#4a5a3a", "road": {"w": 12}, "city": {"blocks": 8, "spacing": 10, "height": 40, "lit": 0.3}, "cityAt": [0, 0, -90], "props": [P("truck", at=[-3, 0], ry=0, drive=[0, 5], wrap=80, o={"sensor": True}), P("taxi", at=[3, -14], ry=3.14, drive=[0, -6], wrap=80, o={"sensor": True}), P("car", at=[-3, -26], drive=[0, 5], wrap=80, o={"sensor": True}), P("taxi", at=[3, 12], ry=3.14, drive=[0, -6], wrap=80, o={"sensor": True})], "focus": [0, 1, 0], "dist": 16, "height": 6},
   "cam": {"type": "orbit", "from": 0.8, "to": 0.3}, "in": {"type": "whip", "dir": 1}, "gfx": [kin("TRUCKS • TAXIS • DELIVERIES", size=92)], "sfx": [S("trucks", "carpass", -8), S("deliveries", "car_drive", -10)], "amb": {"name": "city", "gain": -22}},
  {"line": 3, "scene": "Office: robots sit at the doctor's, lawyer's and programmer's desks", "world": "room", "w": {"kind": "office", "props": [P("desk", row={"n": 3, "dx": 3.2}, at=[0, 0], ry=3.14), P("robot", row={"n": 3, "dx": 3.2}, at=[0, -1], ry=0, anim={"work": 1}, seed=4)], "focus": [0, 1.4, 0], "dist": 8, "height": 2},
   "cam": {"type": "push", "a": 0.2}, "in": {"type": "cut"}, "gfx": [kin("DOCTORS • LAWYERS • PROGRAMMERS", ["PROGRAMMERS"], size=84)], "sfx": [S("doctors", "pop", -10), S("lawyers", "pop", -10), S("programmers", "pop", -10)]},
  {"line": 4, "scene": "Store shelves overflowing, price tags crashing down", "world": "room", "w": {"kind": "store", "props": [P("shelf", row={"n": 2, "dx": 7}, at=[0, -3]), P("tag", at=[0, 0], y=3, o={"text": "$1"}, show="cheap", pop=True)], "focus": [0, 1.8, 0], "dist": 8},
   "cam": {"type": "push"}, "in": {"type": "zoom"}, "events": [{"e": "cheap", "at": "cheap", "dur": 0.5}], "gfx": [{"t": "ct", "from": 100, "to": 1, "prefix": "$", "at": "cheap", "dur": 0.8, "y": 0.2, "label": "TO MAKE"}], "sfx": [S("cheap", "cash", -6)]},
  {"line": 5, "scene": "Street: jobless people with question-mark thought bubbles", "world": "land", "w": {"time": "storm", "terrain": False, "ground": "#6a6a6a", "city": {"blocks": 8, "spacing": 10, "height": 30, "lit": 0.3}, "cityAt": [0, 0, -70], "props": [crowd(5, [5, 4], (0, 0), seed=3, anim={"slump": 1}), P("bubble", at=[0, 0], y=3.2, o={"text": "$ ?"}, show="money", pop=True)], "focus": [0, 1.6, 0], "dist": 9},
   "cam": {"type": "push", "h": 1.8}, "in": {"type": "whip", "dir": -1}, "events": [{"e": "money", "at": "money", "dur": 0.4}], "gfx": [kin("HOW DOES ANYONE EARN?", ["EARN"], at="how")], "sfx": [S("job", "record_scratch", -10), S("money", "thinking", -8)], "amb": {"name": "rain", "gain": -22}},
  {"line": 6, "scene": "Everyone receives a basic income payment", "world": "land", "w": {"time": "day", "terrain": False, "ground": "#7a9a5a", "props": [crowd(7, [5, 5], seed=6, anim={"cheer": 1}), P("tag", at=[0, -2], y=3.6, o={"text": "$$$"}, show="income", pop=True)], "focus": [0, 1.6, 0], "dist": 10},
   "cam": {"type": "orbit"}, "in": {"type": "flash", "dur": 0.3}, "events": [{"e": "income", "at": "income", "dur": 0.5}], "gfx": [{"t": "stamp", "text": "BASIC INCOME", "at": "basic", "y": 0.22, "size": 96, "color": "#3ddc84"}], "sfx": [S("basic", "cash", -6), S("income", "cheer", -12)]},
  {"line": 7, "scene": "Golden park: people painting, playing with kids, travelling", "world": "land", "w": {"time": "golden", "hills": 14, "props": [crowd(6, [7, 6], seed=9, anim={"wave": 1}), crowd(3, [5, 4], (1, 3), seed=12, kid=True, anim={"jump": 0.3}), P("tree", rep={"n": 10, "area": [50, 14]}, at=[0, -14], seed=6, s=1.5)], "focus": [0, 1.4, 0], "dist": 11},
   "cam": {"type": "slide"}, "in": {"type": "fade", "dur": 0.4}, "gfx": [kin("ART • FAMILY • LEARNING • TRAVEL", ["FAMILY"], size=84)], "sfx": [S("art", "pop", -10), S("travel", "shimmer", -10)], "amb": {"name": "crickets", "gain": -28}},
  {"line": 8, "scene": "Dim room: a lonely man slumped, no purpose", "world": "room", "w": {"kind": "dark", "props": [P("desk", at=[0, 0.2], o={"computer": False}), P("person", at=[0, -0.6], ry=0, anim={"slump": 1})], "focus": [0, 1.3, 0], "dist": 6, "height": 2.2},
   "cam": {"type": "push", "from": 1.2, "to": 0.85}, "in": {"type": "cut"}, "gfx": [kin("NO MEANING?", ["MEANING"], at="meaning", color="#ff3b3b")], "sfx": [S("struggle", "slowmo", -12), S("meaning", "music_sad", -14)]},
  {"line": 9, "scene": "People and robots side by side in the factory; camera cranes up", "world": "room", "w": FACT(kind="lab", props=[P("robot", row={"n": 3, "dx": 3}, at=[-1.5, -2], anim={"wave": 1}, seed=1), crowd(3, [6, 1], (1.5, 1.5), seed=4, anim={"cheer": 1}), P("conveyor", at=[0, -6], ry=1.57, o={"len": 24})], focus=[0, 1.2, 0], dist=10),
   "cam": {"type": "crane", "from": 0.8, "to": 6}, "in": {"type": "flash", "dur": 0.4}, "gfx": [kin("HOW WE SHARE WHAT THEY MAKE", ["SHARE"], size=96, at="how")], "sfx": [S("machines", "whoosh", -10), S("share", "stinger", -8)]},
 ]}

# ---------------------------------------------------------------- 78 FOUR DAY WEEK
OFFICE = lambda extra=(), **k: {"kind": "office", "props": [P("desk", row={"n": 3, "dx": 2.7}, at=[0, 0], ry=3.14), P("person", row={"n": 3, "dx": 2.7}, at=[0, -0.9], seed=k.pop("seed", 2), anim=k.pop("anim", {"talk": 1}))] + list(extra), "focus": [0, 1.4, 0], "dist": 10, "height": 2.2, **k}
PLANS["what-if-four-day-week"] = {"hook": {"line": "WE WORKED", "hi": "4 DAYS A WEEK?"}, "style": "cosmic",
 "highlight": ["keep", "same", "two", "thirds", "burnout", "40", "weekend", "traffic", "staff", "better"],
 "music": [{"at": 0, "mood": "playful", "intensity": 0.55}, {"at": 5, "mood": "triumph", "intensity": 0.6}, {"at": 6, "mood": "hopeful", "intensity": 0.6}, {"at": 8, "mood": "mystery", "intensity": 0.55}, {"at": 9, "mood": "triumph", "intensity": 0.6}],
 "shots": [
  {"line": 0, "scene": "A giant week calendar: Friday flips from work to day off", "world": "room", "w": {"kind": "office", "props": [P("calendar", at=[0, -2], y=1.0, call={"setWork": ["four", 5, 4]}, name="cal")], "focus": [0, 2.2, -2], "dist": 11, "height": 0.4},
   "cam": {"type": "push", "from": 1.15, "to": 0.95}, "events": [{"e": "four", "at": "four", "dur": 0.3}], "sfx": [S(0, "riser", -12, 1.2), S("four", "pop", -6), S("week", "ding", -10)]},
  {"line": 1, "scene": "UK trial: 61 companies, most keep the 4-day week", "world": "room", "w": OFFICE(), "cam": {"type": "slide"}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "chip", "text": "UK TRIAL", "at": "uk", "align": "center", "y": 0.16, "bg": "#2a4aa8"}, {"t": "ct", "from": 0, "to": 61, "label": "COMPANIES", "at": "61", "dur": 0.9, "y": 0.25}, {"t": "check", "at": "keep", "y": 0.42, "r": 80}],
   "sfx": [WH(), S("61", "counter", -10), S("keep", "ding", -8)]},
  {"line": 2, "scene": "Revenue chart holding steady", "world": "room", "w": OFFICE(seed=5), "cam": {"type": "push", "a": -0.3}, "in": {"type": "whip", "dir": 1},
   "gfx": [{"t": "bar", "label": "REVENUE", "value": 1.0, "vt": "SAME", "at": "revenue", "y": 0.24, "color": "#3ddc84"}], "sfx": [S("revenue", "cash", -8)]},
  {"line": 3, "scene": "A sick man in bed; sick-day counter drops", "world": "room", "w": {"kind": "bedroom", "props": [P("bed", at=[0, 0], ry=0), P("person", at=[0, 1.35], y=0.5, anim={"sleep": 1})], "focus": [0, 1, 0], "dist": 6, "height": 2.6},
   "cam": {"type": "orbit", "from": -0.3, "to": 0.3}, "in": {"type": "cut"}, "gfx": [{"t": "ct", "from": 0, "to": 65, "prefix": "−", "suffix": "%", "label": "SICK DAYS", "at": "fell", "dur": 1.0, "y": 0.22, "color": "#3ddc84"}], "sfx": [S("sick", "snore", -12), S("fell", "slide_down", -8)]},
  {"line": 4, "scene": "Relaxed office workers cheer", "world": "room", "w": OFFICE(seed=8, anim={"cheer": 1}), "cam": {"type": "push", "h": 1.6}, "in": {"type": "whip", "dir": -1},
   "gfx": [kin("LESS BURNOUT • FEWER QUIT", ["BURNOUT"], size=96)], "sfx": [S("burnout", "pop", -8), S("quit", "cheer", -12)]},
  {"line": 5, "scene": "Microsoft Japan office: productivity counter jumps", "world": "room", "w": OFFICE(seed=11, anim={"talk": 1}), "cam": {"type": "low", "h": 0.8, "up": 1.2}, "in": {"type": "zoom"},
   "gfx": [{"t": "chip", "text": "MICROSOFT JAPAN", "at": "microsoft", "align": "center", "y": 0.16, "bg": "#ff3b3b"}, {"t": "ct", "from": 0, "to": 40, "prefix": "+", "suffix": "%", "label": "PRODUCTIVITY", "at": "jumped", "dur": 1.0, "y": 0.26}],
   "sfx": [S("microsoft", "whoosh", -10), S("jumped", "powerup", -6)]},
  {"line": 6, "scene": "Family picnic in a sunny park on the three-day weekend", "world": "land", "w": {"time": "golden", "hills": 14, "props": [P("person", at=[-1, 0], ry=0.5, anim={"wave": 1}, seed=1), P("person", at=[1, 0.3], ry=-0.4, anim={"talk": 1}, seed=4, female=True), crowd(2, [3, 2], (0, 1.6), seed=7, kid=True, anim={"jump": 0.4}), P("tree", rep={"n": 10, "area": [40, 14]}, at=[0, -12], seed=3, s=1.5)], "focus": [0, 1.2, 0], "dist": 8},
   "cam": {"type": "orbit"}, "in": {"type": "flash", "dur": 0.35}, "gfx": [kin("3 DAY WEEKEND", ["WEEKEND"], color="#3ddc84", sync=False, at="three"), {"t": "chip", "text": "+ MORE SPENDING", "at": "spend", "align": "center", "y": 0.33, "bg": "#f39c12"}], "sfx": [S("weekend", "shimmer", -8), S("spend", "cash", -8)], "amb": {"name": "crickets", "gain": -28}},
  {"line": 7, "scene": "A quiet road with just a few cars", "world": "land", "w": {"time": "day", "terrain": False, "ground": "#5a7a4a", "road": {"w": 12}, "city": {"blocks": 8, "spacing": 10, "height": 34, "lit": 0.3}, "cityAt": [0, 0, -90], "props": [P("car", at=[-3, 0], drive=[0, 4], wrap=80), P("car", at=[3, -20], ry=3.14, drive=[0, -4], wrap=80, seed=3)], "focus": [0, 1, 0], "dist": 20, "height": 8},
   "cam": {"type": "top", "d": 22}, "in": {"type": "cut"}, "gfx": [kin("LESS TRAFFIC • LESS POLLUTION", ["TRAFFIC", "POLLUTION"], size=92)], "sfx": [S("commutes", "carpass", -10)], "amb": {"name": "city", "gain": -26}},
  {"line": 8, "scene": "Hospital: one nurse for several patients — need more staff", "world": "room", "w": {"kind": "clinic", "props": [P("bed", row={"n": 3, "dx": 3}, at=[0, -1.5]), P("person", at=[0.5, 1], ry=0.4, o={"shirt": "#2a9a8a"}, anim={"walk": 1})], "focus": [0, 1.2, 0], "dist": 8, "height": 2.4},
   "cam": {"type": "slide"}, "in": {"type": "whip", "dir": 1}, "gfx": [kin("NEED MORE STAFF", ["STAFF"], at="need", color="#ff3b3b")], "sfx": [S("hospitals", "hospital", -12), S("staff", "dun_dun", -10)]},
  {"line": 9, "scene": "Happy, focused office; camera pulls back", "world": "room", "w": OFFICE(seed=3, anim={"cheer": 1}), "cam": {"type": "pull"}, "in": {"type": "flash", "dur": 0.35},
   "gfx": [kin("BETTER AT WORK", ["BETTER"], at="better")], "sfx": [S("better", "ding", -6), S("work", "applause", -14)]},
 ]}

# ---------------------------------------------------------------- 79 READ MINDS
def bub(text, at, show, y=3.1, **k): return P("bubble", at=list(at), y=y, o={"text": text, "w": k.pop("w", 2.6)}, show=show, pop=True, **k)
PLANS["what-if-read-minds"] = {"hook": {"line": "YOU COULD", "hi": "READ MINDS?"}, "style": "cosmic",
 "highlight": ["impossible", "exposed", "boss", "survive", "secrets", "thousand", "everyone", "crime", "privacy", "power"],
 "music": [{"at": 0, "mood": "mystery", "intensity": 0.6}, {"at": 1, "mood": "playful", "intensity": 0.55}, {"at": 6, "mood": "tension", "intensity": 0.7}, {"at": 9, "mood": "dark", "intensity": 0.6}],
 "shots": [
  {"line": 0, "scene": "City street: thought bubbles pop up above everyone's head", "world": "land", "w": {"time": "dusk", "terrain": False, "ground": "#5a5a66", "city": {"blocks": 8, "spacing": 10, "height": 36, "lit": 0.6}, "cityAt": [0, 0, -70],
     "props": [crowd(8, [12, 6], seed=2, anim={"walk": 0.4}), P("bubble", rep={"n": 8, "area": [12, 6]}, y=3.2, o={"text": "?"}, show="minds", rnd=True, seed=2, jitter=False)], "focus": [0, 2, 0], "dist": 12},
   "cam": {"type": "push", "from": 1.3, "to": 0.9}, "events": [{"e": "minds", "at": "read", "dur": 0.8}], "sfx": [S(0, "riser", -12, 1.4), S("minds", "pop", -6), S("minds+0.2", "pop", -8)], "amb": {"name": "city", "gain": -24}},
  {"line": 1, "scene": "Two people talking; one's bubble reveals the lie", "world": "room", "w": {"kind": "office", "props": [P("person", at=[-0.9, 0], ry=0.8, anim={"talk": 1}, seed=1), P("person", at=[0.9, 0], ry=-0.8, seed=5), bub("LIE!", [-0.9, 0], "lie", w=2)], "focus": [0, 1.8, 0], "dist": 6},
   "cam": {"type": "push"}, "in": {"type": "flash", "dur": 0.3}, "events": [{"e": "lie", "at": "lying", "dur": 0.4}], "gfx": [kin("LYING: IMPOSSIBLE", ["IMPOSSIBLE"], color="#ff3b3b")], "sfx": [S("lying", "buzz", -8), S("impossible", "record_scratch", -10)]},
  {"line": 2, "scene": "Dinner party: polite smiles, honest bubbles", "world": "room", "w": {"kind": "home", "props": [P("table", at=[0, 0]), P("person", at=[-1.6, 1.2], ry=2.4, anim={"talk": 1}, seed=2), P("person", at=[1.6, 1.2], ry=-2.4, seed=6, female=True), P("person", at=[0, -1.8], ry=0, seed=9), bub("BORING...", [1.6, 1.2], "smile", w=2.8), bub("UGH", [0, -1.8], "white", w=2)], "focus": [0, 1.6, 0], "dist": 7.5, "height": 3},
   "cam": {"type": "orbit"}, "in": {"type": "whip", "dir": 1}, "events": [{"e": "white", "at": "white", "dur": 0.4}, {"e": "smile", "at": "smile", "dur": 0.4}], "gfx": [{"t": "stamp", "text": "EXPOSED", "at": "exposed", "y": 0.22, "size": 100, "color": "#ff3b3b"}], "sfx": [S("white", "pop", -8), S("smile", "pop", -8), S("exposed", "dun_dun", -8)]},
  {"line": 3, "scene": "Boss reads the worker's mind: I HATE THIS JOB", "world": "room", "w": {"kind": "office", "props": [P("desk", at=[0.8, 0.3], ry=3.14), P("person", at=[0.8, -0.5], ry=-0.3, seed=3, anim={"slump": 0.5}), P("person", at=[-1.4, 0.8], ry=1.2, o={"shirt": "#222222"}, s=1.1, seed=7), bub("I HATE THIS JOB", [0.8, -0.5], "think", w=3.6)], "focus": [0, 1.8, 0], "dist": 6.5},
   "cam": {"type": "push", "a": -0.3}, "in": {"type": "cut"}, "events": [{"e": "think", "at": "think", "dur": 0.4}], "gfx": [{"t": "chip", "text": "BOSS", "at": "boss", "bg": "#222", "x": 90, "y": 0.62}], "sfx": [S("boss", "dun_dun", -10), S("think", "pop", -6), S("job", "gasp_man", -10)]},
  {"line": 4, "scene": "A couple in the park; a bubble ends the relationship", "world": "land", "w": {"time": "golden", "hills": 12, "props": [P("person", at=[-0.8, 0], ry=0.9, seed=4, anim={"talk": 1}), P("person", at=[0.8, 0], ry=-0.9, seed=8, female=True), bub("WHO'S SAM?", [-0.8, 0], "truth", w=2.8), P("tree", rep={"n": 8, "area": [30, 10]}, at=[0, -10], seed=2, s=1.4)], "focus": [0, 1.8, 0], "dist": 6.5},
   "cam": {"type": "orbit", "from": 0.4, "to": -0.2}, "in": {"type": "whip", "dir": -1}, "events": [{"e": "truth", "at": "survive", "dur": 0.4}], "gfx": [kin("WOULDN'T SURVIVE THE TRUTH", ["TRUTH"], size=96, at="wouldn't")], "sfx": [S("survive", "gasp_woman", -8), S("truth", "glass_break", -12)]},
  {"line": 5, "scene": "Poker table: the opponent's bubble shows his hand", "world": "room", "w": {"kind": "dark", "props": [P("table", at=[0, 0], o={"color": "#1e7a44"}), P("cards", at=[0, 0]), P("person", at=[0, -2], ry=0, seed=3), P("person", at=[1.8, 0.8], ry=-2.0, seed=10), bub("ROYAL FLUSH!", [0, -2], "poker", w=3.2)], "focus": [0, 1.6, 0], "dist": 6.5, "height": 2.6},
   "cam": {"type": "push"}, "in": {"type": "zoom"}, "events": [{"e": "poker", "at": "poker", "dur": 0.4}], "gfx": [kin("POKER • SURPRISES • SECRETS", ["SECRETS"], size=90)], "sfx": [S("poker", "pop", -8), S("surprise", "doorbell", -12), S("disappear", "zip_away", -8)]},
  {"line": 6, "scene": "One person with a storm of thoughts swirling", "world": "land", "w": {"time": "dusk", "terrain": False, "ground": "#4a4a56", "props": [P("person", at=[0, 0], seed=5, anim={"think": 1}), P("bubble", rep={"n": 14, "area": [6, 3]}, y=3.4, o={"text": "...", "w": 1.4}, show="th", rnd=True, bob=0.4, seed=6, jitter=False)], "focus": [0, 2.4, 0], "dist": 7},
   "cam": {"type": "orbit", "from": -0.5, "to": 0.5}, "in": {"type": "flash", "dur": 0.3}, "events": [{"e": "th", "at": "thousand", "dur": 1.5}], "gfx": [{"t": "ct", "from": 0, "to": 6000, "suffix": "+", "label": "THOUGHTS A DAY", "at": "six", "dur": 1.2, "y": 0.2}], "sfx": [S("six", "counter", -8), S("thoughts", "murmur", -12)]},
  {"line": 7, "scene": "A crowd, every head buzzing with thought bubbles at once", "world": "land", "w": {"time": "dusk", "terrain": False, "ground": "#5a5a66", "city": {"blocks": 8, "spacing": 10, "height": 36, "lit": 0.6}, "cityAt": [0, 0, -70], "props": [crowd(16, [14, 8], seed=8, anim={"walk": 0.3}), P("bubble", rep={"n": 16, "area": [14, 8]}, y=3.2, o={"text": "BLAH", "w": 1.8}, show="all", rnd=True, seed=8, jitter=False)], "focus": [0, 2, 0], "dist": 13, "height": 5},
   "cam": {"type": "crane", "from": 2, "to": 9}, "in": {"type": "cut"}, "events": [{"e": "all", "at": "hearing", "dur": 1.6}], "gfx": [kin("FROM EVERYONE", ["EVERYONE"], at="everyone"), {"t": "glitch", "at": "everyone", "dur": 0.4}], "sfx": [S("hearing", "murmur", -6, 2.5), S("everyone", "glitch", -8)]},
  {"line": 8, "scene": "Night alley: a thief's plan revealed in a bubble", "world": "land", "w": {"time": "dusk", "terrain": False, "ground": "#3a3a44", "props": [P("person", at=[0, 0], ry=0.3, o={"shirt": "#111111", "hat": True}, anim={"sneak": 1}), bub("ROB THE BANK", [0, 0], "plan", w=3), P("house", rep={"n": 4, "area": [16, 2]}, at=[0, -6], o={"lit": True}, seed=3)], "focus": [0, 1.8, 0], "dist": 7},
   "cam": {"type": "low", "h": 0.8, "up": 1.8}, "in": {"type": "whip", "dir": 1}, "events": [{"e": "plan", "at": "plan", "dur": 0.4}], "gfx": [kin("CRIME MIGHT FALL", ["CRIME"], at="crime"), {"t": "xmark", "at": "plan+0.3", "y": 0.42, "r": 90}], "sfx": [S("crime", "sneak", -10), S("plan", "pop", -6), S("plan+0.4", "whistle", -10)]},
  {"line": 9, "scene": "Lone figure under a spotlight, every thought public", "world": "room", "w": {"kind": "dark", "props": [P("person", at=[0, 0], seed=2, anim={"think": 1}), bub("?", [0, 0], "q", w=1.6)], "focus": [0, 1.6, 0], "dist": 6},
   "cam": {"type": "push", "from": 1.4, "to": 0.85}, "in": {"type": "fade", "dur": 0.5}, "events": [{"e": "q", "at": "would", "dur": 0.4}], "gfx": [kin("PRIVACY GONE", ["GONE"], at="privacy", out="would", color="#ff3b3b"), kin("WOULD YOU WANT THIS POWER?", ["POWER"], size=96, at="would")], "sfx": [S("privacy", "glitch", -10), S("power", "stinger", -6)]},
 ]}

# ---------------------------------------------------------------- 80 DOUBLE POPULATION
STREET = lambda n, seed, **k: {"time": k.pop("time", "day"), "terrain": False, "ground": "#6a6a70", "city": {"blocks": 9, "spacing": 10, "height": 44, "lit": 0.5}, "cityAt": [0, 0, -60], "props": [crowd(n, [16, 10], seed=seed, anim={"walk": 0.5}, drive=[0.5, 0], wrap=24)] + k.pop("extra", []), "focus": [0, 1.6, 0], "dist": 14, "height": 5, **k}
PLANS["what-if-double-population"] = {"hook": {"line": "POPULATION", "hi": "DOUBLED?"}, "style": "cosmic",
 "highlight": ["sixteen", "twice", "overwhelmed", "empty", "ten", "water", "explode", "thin"],
 "music": [{"at": 0, "mood": "tension", "intensity": 0.6}, {"at": 3, "mood": "action", "intensity": 0.75}, {"at": 5, "mood": "tension", "intensity": 0.7}, {"at": 8, "mood": "dark", "intensity": 0.6}],
 "shots": [
  {"line": 0, "scene": "City square: a crowd suddenly doubles", "world": "land", "w": STREET(14, 2, extra=[crowd(14, [16, 10], seed=40, anim={"walk": 0.5}, show="double", rnd=True)]), "cam": {"type": "push", "from": 1.3, "to": 0.95}, "events": [{"e": "double", "at": "doubled", "dur": 0.6}],
   "sfx": [S(0, "riser", -12, 1.6), S("doubled", "boom_real", -8), S("doubled", "murmur", -10)], "amb": {"name": "city", "gain": -22}},
  {"line": 1, "scene": "Earth's night lights blaze twice as bright; 8 billion becomes 16", "world": "space", "w": {"lightsUpEv": "up", "phase": 3.4}, "cam": {"type": "orbit", "d": 9, "h": 0.8}, "in": {"type": "flash", "dur": 0.3}, "events": [{"e": "up", "at": "sixteen", "dur": 1.0}],
   "gfx": [{"t": "ct", "from": 8, "to": 16, "suffix": " BILLION", "at": "sixteen", "dur": 1.0, "y": 0.2, "label": "PEOPLE"}], "sfx": [S("eight", "counter", -10), S("sixteen", "impact", -6)]},
  {"line": 2, "scene": "Morning streets packed shoulder to shoulder", "world": "land", "w": STREET(36, 5, time="golden"), "cam": {"type": "crane", "from": 1.5, "to": 8}, "in": {"type": "whip", "dir": 1},
   "gfx": [kin("TWICE AS MANY PEOPLE", ["TWICE"])], "sfx": [S("twice", "whoosh", -8)], "amb": {"name": "murmur", "gain": -18}},
  {"line": 3, "scene": "Gridlocked road, bumper to bumper", "world": "land", "w": {"time": "day", "terrain": False, "ground": "#5a6a4a", "road": {"w": 14}, "city": {"blocks": 8, "spacing": 10, "height": 40, "lit": 0.4}, "cityAt": [0, 0, -80], "props": [P("car", rep={"n": 16, "area": [10, 60]}, at=[0, 0], ry=0, rj=0.1, seed=3, drive=[0, 0.4], wrap=60), P("truck", at=[3, 6], ry=0, drive=[0, 0.4], wrap=60)], "focus": [0, 1, 0], "dist": 20, "height": 9},
   "cam": {"type": "top", "d": 26}, "in": {"type": "cut"}, "gfx": [kin("TRAINS • ROADS • HOSPITALS", size=92), {"t": "banner", "text": "OVERWHELMED  •  ", "at": "overwhelmed", "y": 0.36}], "sfx": [S("roads", "car_horn", -8), S("overwhelmed", "car_horn", -6), S("overwhelmed", "impact", -8)], "amb": {"name": "city", "gain": -16}},
  {"line": 4, "scene": "Supermarket shelves emptying fast", "world": "room", "w": {"kind": "store", "props": [P("shelf", row={"n": 2, "dx": 7}, at=[0, -3], call={"empty": "empty"}), crowd(6, [10, 3], (0, 0.5), seed=7, anim={"walk": 0.6})], "focus": [0, 1.6, 0], "dist": 9},
   "cam": {"type": "push"}, "in": {"type": "zoom"}, "events": [{"e": "empty", "at": "supermarkets", "dur": 1.8}], "gfx": [kin("EMPTY WITHIN DAYS", ["EMPTY"], at="empty", color="#ff3b3b")], "sfx": [S("supermarkets", "murmur", -12, 2), S("empty", "dun_dun", -8)]},
  {"line": 5, "scene": "Farmland: food for 10 billion, not 16", "world": "land", "w": {"time": "golden", "hills": 20, "props": [P("box", rep={"n": 40, "area": [40, 30]}, at=[0, -10], o={"size": [6, 0.6, 3], "color": "#7cb342"}, ry=0, rj=0.05, seed=9), P("house", at=[6, -6], seed=2)], "focus": [0, 1, -4], "dist": 20, "height": 8},
   "cam": {"type": "slide"}, "in": {"type": "flash", "dur": 0.3}, "gfx": [{"t": "bar", "label": "FOOD WE GROW", "value": 0.625, "vt": "10 OF 16 BILLION", "at": "food", "y": 0.22}, {"t": "xmark", "at": "sixteen", "y": 0.4, "r": 80}], "sfx": [S("ten", "counter", -10), S("sixteen", "buzz", -8)]},
  {"line": 6, "scene": "Dry cracked land, dusty sky: water runs short", "world": "land", "w": {"time": "golden", "palette": "desert", "hills": 22, "props": [P("person", at=[0, 0], ry=0.4, anim={"slump": 1}), P("tree", at=[-3, -4], s=1.2)], "focus": [0, 1.2, 0], "dist": 9},
   "cam": {"type": "push"}, "in": {"type": "whip", "dir": -1}, "gfx": [{"t": "tint", "color": "#ff8a20", "at": 0, "a": 0.2}, kin("WATER RUNS SHORT", ["WATER"], at="water")], "sfx": [S("water", "gulp", -8)], "amb": {"name": "wind", "gain": -18}},
  {"line": 7, "scene": "Houses with price tags shooting up", "world": "land", "w": {"time": "day", "hills": 12, "props": [P("house", row={"n": 4, "dx": 6}, at=[0, -2], seed=3), P("tag", row={"n": 4, "dx": 6}, at=[0, -2], y=6, o={"text": "$$$"}, show="prices", pop=True, bob=0.4)], "focus": [0, 3, 0], "dist": 18},
   "cam": {"type": "low", "h": 1, "up": 3}, "in": {"type": "cut"}, "events": [{"e": "prices", "at": "prices", "dur": 0.5}], "gfx": [kin("HOUSE PRICES EXPLODE", ["EXPLODE"], at="house"), {"t": "flash", "at": "explode", "dur": 0.25}], "sfx": [S("prices", "cash", -6), S("explode", "boom_real", -8)]},
  {"line": 8, "scene": "Earth from space, its resources stretched thin; slow pull back", "world": "space", "w": {"phase": 2.0}, "cam": {"type": "pull", "from": 0.8, "to": 1.4}, "in": {"type": "fade", "dur": 0.5},
   "gfx": [kin("SHARED TWICE AS THIN", ["THIN"], y=0.2, at="shared")], "sfx": [S("resource", "slowmo", -10), S("thin", "stinger", -8)]},
 ]}

if __name__ == "__main__":
    only = sys.argv[1:]
    for slug, plan in PLANS.items():
        if only and slug not in only: continue
        p = os.path.join(ROOT, "projects", slug, "story", "plan.json")
        json.dump(plan, open(p, "w"), indent=1, ensure_ascii=False); print("wrote", p)
