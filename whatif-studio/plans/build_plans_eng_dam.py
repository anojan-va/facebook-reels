#!/usr/bin/env python3
"""Writes story/plan.json for the engineering 'build it step by step' pilot: How a dam makes electricity."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_plans import kin, S, P, ROOT
from build_plans_106_110 import BOX, MUSIC
from build_plans_111_120 import G, BLUESKY

PLANS = {}
CONC = "#cfcac0"
RIV = {"name": "rain", "gain": -24}

def VAL(extra=(), time="day", **k):
    """River valley diorama: canyon banks, riverbed, pines on the banks (river runs along z, downstream = +z)."""
    return {"time": time, **(BLUESKY if time == "day" else {}), "hills": 34, "flat": 34,
            "props": [P("valley", pos=[0, 0, 0], o={"len": 56, "w": 8, "h": 5, "z0": -40}),
                      P("pine", rep={"n": 14, "area": [9, 34]}, at=[-10.5, -22], y=4.85, seed=3, s=1.1),
                      P("pine", rep={"n": 14, "area": [9, 34]}, at=[10.5, -22], y=4.85, seed=5, s=1.1)] + list(extra),
            "focus": [0, 1.2, -3], "dist": 17, "height": 9, **k}

UP = lambda level=0.35, **k: P("pool", pos=[0, -0.4, -20], o={"size": [8.1, 40], "level": level}, **k)
DOWN = lambda amt=1.0, z0=0.0, **k: P("stream", pos=[0, -0.12, z0 + (16 - z0) / 2], o={"size": [8, 16 - z0], "speed": 0.7}, call={"amount": amt} if not isinstance(amt, list) else {"amount": amt}, **k)
ROCKS = lambda pos=(0, -0.4, 0.3), **k: P("boulder", row={"n": 5, "dx": 1.7}, pos=list(pos), o={"r": 0.85}, seed=1, **k)
STONE = lambda w=8.2, x=0.0, **k: P("wall", pos=[x, -0.4, 0], o={"w": w, "h": 2.4, "tb": 0.9, "stone": True}, **k)
PIER = lambda col="#8a7a6a", h=2.3: BOX([1.8, h, 1.3], col, pos=[3.15, -0.4 + h / 2, 0.65])
CHUTE = lambda y=1.8, rx=0.14, ln=14.2, flow=1.0, **k: P("chute", pos=[3.15, y, -1.2], rx=rx, o={"len": ln, "w": 1.6, "water": flow if not isinstance(flow, list) else 0}, **({"call": {"flow": flow}} if isinstance(flow, list) else {}), **k)
CHUTEJET = lambda y=-0.2, z=12.6, amt=1.0: P("jet", pos=[3.15, y, z], o={"n": 160, "spread": [1.2, 0.1, 0.3], "vel": [0, 0.9, 2.2], "g": 6, "life": 0.6, "size": 0.26, "amount": 1}, call={"amount": amt})
FALL = lambda w, y, z, h, amt, **k: P("stream", pos=[0, y, z], rx=1.5708, o={"size": [w, h], "speed": 1.8, "color": "#7ad0f8", "opacity": 0.85}, call={"amount": amt}, **k)
DAM = lambda **k: P("wall", pos=[-0.9, -0.4, 0], o={"w": 6.4, "h": 4.6, "tb": 3.2, "tt": 0.8, "color": CONC}, **k)
PIPE = lambda **k: P("pipe", pos=[-2.2, 0.2, 2.6], o={"len": 3.8, "r": 0.38}, **k)
GEN = lambda on=1.0, **k: P("generator", pos=[-2.2, -0.8, 7.3], ry=-1.5708, ev={"on": on} if isinstance(on, str) else {}, anim={"on": on} if not isinstance(on, str) else {}, **k)
GENJET = lambda amt=1.0: P("jet", pos=[-1.4, 0.0, 8.2], o={"n": 160, "spread": [0.3, 0.2, 0.8], "vel": [2.6, 0.6, 1.2], "g": 8, "life": 0.55, "size": 0.24}, call={"amount": amt})
TOWN = lambda: [P("house", rep={"n": 6, "area": [3.2, 12]}, at=[x, 7], y=4.85, ry=0, jitter=False, s=0.5, seed=sd) for x, sd in ((6.6, 7), (-6.6, 8))]
LIGHTS = lambda ev: [G("#ffcf7a", 3.6, 0.95, rep={"n": 6, "area": [3.2, 12]}, at=[x, 8.3], y=5.6, seed=sd, show=ev, rnd=True) for x, sd in ((6.6, 7), (-6.6, 8))]

def FINAL(extra=(), time="day", gen=1.0, pipe=True, **k):
    """The finished hydro dam: concrete gravity wall, spillway chute, high lake, pipe -> turbine/generator, small river below."""
    base = [UP(4.0), DAM(), PIER(CONC, 3.7), CHUTE(y=3.4, rx=0.25, ln=14.5), CHUTEJET(z=12.6, y=-0.25), DOWN(0.55, z0=0.0)]
    if pipe: base += [PIPE(), GEN(gen), GENJET(1.0 if not isinstance(gen, str) else [gen, 0, 1])]
    return VAL(base + list(extra), time=time, **k)

PLANS["eng-dam"] = {"hook": None, "progress": False, "style": "cosmic",
 "highlight": ["river", "rocks", "gaps", "mud", "stones", "wall", "pushes", "spills", "washes", "channel", "around", "pressure", "depth", "hardest", "concrete", "thick", "thinner", "energy", "pipe", "blasts", "turbine", "generator", "electricity", "hydroelectric"],
 "music": MUSIC("wonder", "tension", "playful", "triumph"),
 "shots": [
  {"line": 0, "scene": "A wild river rushes down a canyon; big boulders drop across it",
   "world": "land", "w": VAL([UP(0.35), DOWN(1.0, z0=-0.2), ROCKS(pos=[0, 6.4, 0.3], show="drop", move=["drop", [0, -6.8, 0]])]),
   "cam": {"type": "push", "from": 1.1, "to": 0.95}, "in": {"type": "fade", "dur": 0.3}, "events": [{"e": "drop", "at": "drop", "dur": 0.7}],
   "sfx": [S("river", "whoosh", -12), S("drop", "slide_down", -12), S("across", "impact", -5)], "amb": RIV},
  {"line": 1, "scene": "Water squirts through the gaps between the boulders",
   "world": "land", "w": VAL([UP(0.6), DOWN(0.8, z0=0.6), ROCKS()] + [P("jet", pos=[x, -0.15, 1.0], o={"n": 90, "spread": [0.45, 0.25, 0.2], "vel": [0, 0.8, 3.4], "g": 4, "life": 0.9, "size": 0.26}, seed=i + 2) for i, x in enumerate((-2.55, -0.85, 0.85, 2.55))], focus=[0, 0.2, 0], dist=10, height=4.6),
   "cam": {"type": "push", "from": 1.05, "to": 0.9}, "in": {"type": "zoom"},
   "gfx": [{"t": "chip", "text": "GAPS", "at": "gaps", "align": "center", "y": 0.3, "bg": "#2a6aff"}], "sfx": [S("simply", "swish", -10), S("gaps", "pop", -8)], "amb": RIV},
  {"line": 2, "scene": "Stones and mud stack up into a wall; the water piles up behind it",
   "world": "land", "w": VAL([UP(call={"level": ["pile", 0.6, 2.2]}), DOWN(["pile", 0.8, 0.12], z0=0.9), STONE(call={"build": "fill"})] + [P("jet", pos=[x, -0.15, 1.0], o={"n": 90, "spread": [0.45, 0.25, 0.2], "vel": [0, 0.8, 3.4], "g": 4, "life": 0.9, "size": 0.26}, call={"amount": ["fill", 1, 0]}, seed=i + 2) for i, x in enumerate((-2.55, -0.85, 0.85, 2.55))], focus=[0, 0.8, -2], dist=14, height=7.5),
   "cam": {"type": "push", "from": 1.05, "to": 0.92}, "in": {"type": "cut"}, "events": [{"e": "fill", "at": "fill", "dur": 2.2}, {"e": "pile", "at": "pile", "dur": 2.4}],
   "gfx": [{"t": "chip", "text": "MUD + STONES", "at": "mud", "align": "center", "y": 0.16, "bg": "#8a5a2a"}], "sfx": [S("fill", "knock", -8), S("stones", "knock", -8), S("pile", "slide_up", -10)], "amb": RIV},
  {"line": 3, "scene": "The water rises, shoves the wall, spills over the top and washes it all away",
   "world": "land", "w": VAL([UP(call={"level": ["rises", 2.2, 2.75]}, hide="washes"), UP(call={"level": ["washes", 2.75, 0.5]}, show="washes"), DOWN(["washes", 0.12, 1.0], z0=0.9), P("stream", pos=[0, -0.1, 0.45], o={"size": [8, 1.2], "speed": 0.7}, show="washes"),
                              STONE(hide="washes"),
                                                            FALL(8.0, 0.8, 1.0, 2.4, ["spills", 0, 1], hide="washes"),
                              P("jet", pos=[0, -0.2, 1.4], o={"n": 260, "spread": [7.8, 0.1, 0.3], "vel": [0, 1.2, 1.2], "g": 6, "life": 0.5, "size": 0.2, "color": "#cfeeff"}, call={"amount": ["spills", 0, 1]}, hide="washes"),
                              P("boulder", rep={"n": 16, "area": [7.4, 0.6]}, pos=[0, 0.1, 0.5], o={"r": 0.42}, seed=4, show="washes", move=["washes", [0, -0.5, 13]], ev={"tumble": "washes"}),
                              P("jet", pos=[0, 0.3, 1.6], o={"n": 380, "spread": [8, 1.2, 1.0], "vel": [0, 1.4, 6.5], "g": 7, "life": 0.9, "size": 0.22, "color": "#a8e0ff"}, call={"amount": ["washes", 0, 1]})], focus=[0, 1.0, -1], dist=13, height=6),
   "cam": {"type": "push", "from": 1.05, "to": 0.95, "shake": [{"at": "washes", "amp": 0.5, "dur": 0.9}]}, "in": {"type": "whip", "dir": 1},
   "events": [{"e": "rises", "at": "rises", "dur": 3.0}, {"e": "spills", "at": "spills", "dur": 0.6}, {"e": "washes", "at": "washes", "dur": 1.6}],
   "gfx": [{"t": "chip", "text": "PUSHES HARDER", "at": "pushes", "align": "center", "y": 0.16, "bg": "#d0302a", "out": "spills"}, {"t": "stamp", "text": "SPLASH!", "at": "washes", "y": 0.2, "size": 120, "color": "#3fd0ff"}], "sfx": [S("pushes", "slide_up", -10), S("spills", "swish", -8), S("washes", "impact", -4), S("away", "sad_trombone", -14)], "amb": RIV},
  {"line": 4, "scene": "A concrete side channel is dug beside the wall; extra water flows around it",
   "world": "land", "w": VAL([UP(2.2), DOWN(0.55, z0=0.9), STONE(w=6.4, x=-0.9), PIER(), CHUTE(show="dig", pop=True, flow=["flows", 0, 1]), CHUTEJET(z=12.6, y=-0.15, amt=["flows", 0, 1])], focus=[1.2, 1.0, 0], dist=16, height=8),
   "cam": {"type": "orbit", "from": -0.3, "to": 0.05}, "in": {"type": "cut"}, "events": [{"e": "dig", "at": "dig", "dur": 0.7}, {"e": "flows", "at": "flows", "dur": 1.0}],
   "gfx": [{"t": "chip", "text": "SIDE CHANNEL", "at": "channel", "align": "center", "y": 0.16, "bg": "#2a9a4a"}], "sfx": [S("dig", "pop", -6), S("flows", "swish", -8), S("around", "ding", -10)], "amb": RIV},
  {"line": 5, "scene": "Cutaway of the wall: arrows of water pressure grow longer with depth",
   "world": "land", "w": {"time": "day", **BLUESKY, "sun": [40, 45, 15], "hills": 30, "flat": 30, "props": [
       BOX([4, 2, 40], "#7a5a3a", pos=[0, -1, -10]), BOX([4.02, 0.25, 12], "#5a9a3a", pos=[0, 0.12, 6.2]),
       P("pool", pos=[0, 0, -15], o={"size": [3, 30], "level": 4.2, "sideOp": 0.8}),
       P("wall", pos=[0, 0, 0], o={"w": 3, "h": 4.6, "tb": 0.7, "stone": True, "seed": 6}),
       *[P("arrow", pos=[1.6, y, -ln - 0.08], ry=-1.5708, o={"len": ln, "color": c, "r": 0.09}, show=ev, pop=True) for y, ln, c, ev in ((3.6, 0.5, "#ffd23f", "pressure"), (2.7, 1.0, "#ffa03a", "increases"), (1.8, 1.5, "#ff6a3a", "depth"), (0.9, 2.1, "#ff2a2a", "bottom"))]],
       "focus": [0, 2.0, -1.2], "dist": 11, "height": 0.8},
   "cam": {"type": "push", "a": 1.5708, "from": 1.08, "to": 0.95, "shake": [{"at": "hardest", "amp": 0.25, "dur": 0.5}]}, "in": {"type": "zoom"},
   "events": [{"e": "pressure", "at": "pressure", "dur": 0.4}, {"e": "increases", "at": "increases", "dur": 0.4}, {"e": "depth", "at": "depth", "dur": 0.4}, {"e": "bottom", "at": "bottom", "dur": 0.4}],
   "gfx": [{"t": "chip", "text": "PRESSURE GROWS WITH DEPTH", "at": "depth", "align": "center", "y": 0.14, "bg": "#d0302a"}], "sfx": [S("problem", "dun_dun", -10), S("pressure", "blip", -8), S("increases", "blip", -8), S("depth", "blip", -6), S("bottom", "impact", -8), S("hardest", "glass_break", -12)]},
  {"line": 6, "scene": "Same cutaway: the thin wall is replaced by a concrete wall, thick at the base, thin at the top",
   "world": "land", "w": {"time": "day", **BLUESKY, "sun": [40, 45, 15], "hills": 30, "flat": 30, "props": [
       BOX([4, 2, 40], "#7a5a3a", pos=[0, -1, -10]), BOX([4.02, 0.25, 12], "#5a9a3a", pos=[0, 0.12, 9.2]),
       P("pool", pos=[0, 0, -15], o={"size": [3, 30], "level": 4.2, "sideOp": 0.8}),
       P("wall", pos=[0, 0, 0], o={"w": 3, "h": 4.6, "tb": 0.7, "stone": True, "seed": 6}, hide="rebuild"),
       P("wall", pos=[0, 0, 0], o={"w": 3, "h": 4.8, "tb": 3.0, "tt": 0.7, "color": CONC}, call={"build": "rebuild"}),
       *[P("arrow", pos=[1.6, y, -ln - 0.08], ry=-1.5708, o={"len": ln, "color": c, "r": 0.09}) for y, ln, c in ((3.6, 0.5, "#ffd23f"), (2.7, 1.0, "#ffa03a"), (1.8, 1.5, "#ff6a3a"), (0.9, 2.1, "#ff2a2a"))]],
       "focus": [0, 2.0, 0.2], "dist": 12, "height": 0.8},
   "cam": {"type": "push", "a": 1.5708, "from": 1.0, "to": 0.92}, "in": {"type": "cut"}, "events": [{"e": "rebuild", "at": "rebuild", "dur": 1.8}],
   "gfx": [{"t": "chip", "text": "THICK BASE", "at": "thick", "align": "center", "y": 0.66, "bg": "#2a6aff"}, {"t": "chip", "text": "THIN TOP", "at": "thinner", "align": "center", "y": 0.16, "bg": "#2a9a4a"}],
   "sfx": [S("concrete", "slide_up", -8), S("thick", "pop", -8), S("thinner", "pop", -8)]},
  {"line": 7, "scene": "The concrete dam holds a deep lake; a pipe at its base fires a powerful jet",
   "world": "land", "w": VAL([UP(4.0), DAM(), PIER("#cfcac0", 3.7), CHUTE(y=3.4, rx=0.25, ln=14.5), CHUTEJET(z=12.6, y=-0.25), DOWN(0.55, z0=0.0),
                              PIPE(show="pipe", pop=True, ev={"open": "blasts"}),
                              P("jet", pos=[-2.2, 0.2, 6.4], o={"n": 360, "spread": [0.3, 0.3, 0.1], "vel": [0, 1.0, 7.5], "g": 6, "life": 0.8, "size": 0.3}, call={"amount": ["blasts", 0, 1]})], focus=[-0.8, 1.4, 1], dist=15, height=7),
   "cam": {"type": "push", "from": 1.2, "to": 0.85, "shake": [{"at": "blasts", "amp": 0.35, "dur": 0.7}]}, "in": {"type": "whip", "dir": -1}, "events": [{"e": "pipe", "at": "pipe", "dur": 0.5}, {"e": "blasts", "at": "blasts", "dur": 0.6}],
   "gfx": [{"t": "chip", "text": "STORED ENERGY", "at": "energy", "align": "center", "y": 0.14, "bg": "#d0a000"}], "sfx": [S("huge", "riser", -12, 1.2), S("pipe", "pop", -6), S("blasts", "whoosh", -4), S("force", "impact", -6)], "amb": RIV},
  {"line": 8, "scene": "Close-up: the water jet spins a turbine and generator, sparks of power",
   "world": "land", "w": FINAL(gen="spin", sun=[40, 50, 30], focus=[-2.2, 0.6, 6.6], dist=6.5, height=2.6),
   "cam": {"type": "orbit", "from": 0.35, "to": 0.85}, "in": {"type": "zoom"}, "events": [{"e": "spin", "at": "spin", "dur": 1.0}],
   "gfx": [{"t": "chip", "text": "TURBINE", "at": "turbine", "align": "center", "y": 0.14, "bg": "#d0a000"}, {"t": "chip", "text": "GENERATOR", "at": "generator", "align": "center", "y": 0.22, "bg": "#2a6aff"}], "sfx": [S("spin", "powerup", -8), S("generator", "buzz", -12, 0.8)], "amb": RIV},
  {"line": 9, "scene": "Dusk: the whole valley town lights up below the dam",
   "world": "land", "w": FINAL(TOWN() + LIGHTS("electricity"), time="golden", focus=[0, 2.5, 2], dist=21, height=10),
   "cam": {"type": "pull", "from": 0.85, "to": 1.05}, "in": {"type": "fade", "dur": 0.4}, "events": [{"e": "electricity", "at": "electricity", "dur": 1.4}],
   "gfx": [{"t": "chip", "text": "HYDROELECTRIC DAM", "at": "hydroelectric", "align": "center", "y": 0.14, "bg": "#2a6aff"}], "sfx": [S("electricity", "powerup", -6), S("congratulations", "applause", -12), S("dam", "stinger", -8)], "amb": RIV},
 ]}

if __name__ == "__main__":
    only = sys.argv[1:] or list(PLANS)
    for name in only:
        out = os.path.join(ROOT, "projects", name, "story", "plan.json"); os.makedirs(os.path.dirname(out), exist_ok=True)
        json.dump(PLANS[name], open(out, "w"), indent=1); print("wrote", out)
