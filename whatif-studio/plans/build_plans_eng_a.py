#!/usr/bin/env python3
"""Engineering 'you build it' reels, batch A: suspension bridge, wind turbine, lighthouse, water tower, Burj Khalifa.
No hook title, no progress bar; the name is revealed only in the last line."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_plans import S, P, ROOT
from build_plans_106_110 import BOX, MUSIC
from build_plans_111_120 import G, BLUESKY

PLANS = {}
SEA = {"name": "wind", "gain": -26}
CHIP = lambda text, at, bg="#2a6aff", y=0.15, **k: {"t": "chip", "text": text, "at": at, "align": "center", "y": y, "bg": bg, **k}
STAMP = lambda text, at, color="#ffd23f", y=0.2, size=110: {"t": "stamp", "text": text, "at": at, "y": y, "size": size, "color": color}
EV = lambda *xs: [{"e": e, "at": w, "dur": d} for e, w, d in xs]


def KIT(kind, done, active=None, **k):
    """One staged kit prop: `done` = fixed stage values, `active` = {stage: [event, from, to]}."""
    return P(kind, call={**done, **(active or {})}, **k)


def shot(line, scene, w, cam, events=(), gfx=(), sfx=(), inn=None, amb=None):
    s = {"line": line, "scene": scene, "world": "land", "w": w, "cam": cam, "in": inn or {"type": "cut"}, "events": list(events), "gfx": list(gfx), "sfx": list(sfx)}
    if amb: s["amb"] = amb
    return s


def plan(music, hl, shots):
    for i, s in enumerate(shots):
        if i == 0: s["in"] = {"type": "fade", "dur": 0.3}
    return {"hook": None, "progress": False, "style": "cosmic", "highlight": hl, "music": music, "shots": shots}


# ======================= SUSPENSION BRIDGE =======================
def BAY(extra=(), time="day", **k):
    props = [P("headland", pos=[-35, 0, 0], o={"size": [18, 34], "h": 4.0}, seed=2), P("headland", pos=[35, 0, 0], o={"size": [18, 34], "h": 4.0, "seed": 9}),
             P("pine", rep={"n": 10, "area": [12, 26]}, at=[-37, 0], y=4.2, seed=3, s=1.0), P("pine", rep={"n": 10, "area": [12, 26]}, at=[37, 0], y=4.2, seed=6, s=1.0)] + list(extra)
    return {"time": time, **(BLUESKY if time == "day" else {}), "water": "#2a7ab0", "amp": 0.35, "hills": 60, "flat": 90, "groundY": -4, "props": props,
            "focus": [0, 6, 0], "dist": 52, "height": 14, **k}

BR = lambda done, active=None, **k: KIT("sbridge", done, active, pos=[0, 0, 0], **k)
B0 = {"towers": 0, "cables": 0, "hangers": 0, "deck": 0, "truss": 0, "paint": 0, "cars": 0, "twist": 0}
B = lambda **kw: {**B0, **kw}
OBL = lambda fr=1.05, to=0.92, a=0.75, **k: {"type": "push", "a": a, "from": fr, "to": to, **k}
PLANS["eng-bridge"] = plan(MUSIC("wonder", "tension", "playful", "triumph"),
 ["bay", "deep", "pillars", "towers", "cables", "anchor", "hundreds", "road", "weight", "carry", "winds", "twist", "sway", "ribbon", "stiffen", "frame", "fog", "orange", "cars", "three", "suspension", "golden"], [
 shot(0, "An empty bay between two rocky shores; a pillar tries to stand in the deep water and sinks",
      BAY([BR(B()), P("boat", pos=[6, 0.1, 18], ry=1.5708, drive=[1.2, 0], wrap=90, s=1.2), BOX([2.4, 10, 2.4], "#b8b2a6", pos=[0, 2, 0], show="pillars", sink="pillars", sinkBy=14)]),
      OBL(1.12, 0.96), EV(("pillars", "pillars", 1.6)), [CHIP("TOO DEEP", "deep", "#d0302a")], [S("bay", "whoosh", -12), S("deep", "dun_dun", -10), S("pillars", "slide_down", -8)], amb=SEA),
 shot(1, "Two tall steel towers rise out of the water near each shore",
      BAY([BR(B(), {"towers": ["towers", 0, 1]})], focus=[0, 7, 0], dist=46), OBL(1.0, 0.9, a=0.55), EV(("towers", "towers", 1.6)),
      [CHIP("2 TOWERS", "towers", "#2a6aff")], [S("towers", "slide_up", -8), S("shore", "impact", -8)], amb=SEA),
 shot(2, "Huge main cables drape over the towers and anchor into concrete blocks on land",
      BAY([BR(B(towers=1), {"cables": ["drape", 0, 1]})], focus=[0, 7, 0], dist=48, height=16), OBL(1.0, 0.93, a=0.9), EV(("drape", "drape", 2.4)),
      [CHIP("MAIN CABLES", "cables", "#d08a00"), CHIP("ANCHORS", "anchor", "#5a5a6a", y=0.22)], [S("drape", "swish", -8), S("anchor", "impact", -6), S("rock", "knock", -10)], amb=SEA),
 shot(3, "Close on the main cable: hundreds of thin vertical cables drop down from it",
      BAY([BR(B(towers=1, cables=1), {"hangers": ["hundreds", 0, 1]})], focus=[-6, 8, 0], dist=20, height=3), {"type": "orbit", "a": 0.4, "from": -0.15, "to": 0.15}, EV(("hundreds", "hundreds", 2.2)),
      [CHIP("HANGING CABLES", "thin", "#2a9a4a")], [S("alone", "blip", -10), S("hundreds", "slide_down", -8), S("straight", "tick", -10)], amb=SEA, inn={"type": "zoom"}),
 shot(4, "The flat road deck is hung piece by piece from the thin cables; the main cables carry the weight to the towers",
      BAY([BR(B(towers=1, cables=1, hangers=1), {"deck": ["road", 0, 1]}), *[P("arrow", pos=[x, 3.2, 2.4], rz=-1.5708, o={"len": 1.6, "color": "#ff5a3a", "r": 0.14}, show="weight", pop=True) for x in (-6, 0, 6)]], focus=[0, 6, 0], dist=40),
      OBL(1.02, 0.92, a=0.6), EV(("road", "road", 2.4), ("weight", "weight", 0.5)), [CHIP("WEIGHT", "weight", "#d0302a"), CHIP("TO THE TOWERS", "carry", "#2a6aff", y=0.22)],
      [S("road", "slide_up", -8), S("weight", "impact", -8), S("carry", "swish", -10)], amb=SEA),
 shot(5, "A storm wind hits; the long deck twists and ripples like a ribbon",
      BAY([BR(B(towers=1, cables=1, hangers=1, deck=1), {"twist": ["winds", 0, 1]}), P("wind", pos=[-30, 3, 0], o={"area": [60, 10, 14], "n": 90}, call={"mess": 0.6, "amount": ["winds", 0, 1]})], time="dusk", focus=[0, 5, 0], dist=34, height=9),
      OBL(1.0, 0.92, a=0.8, shake=[{"at": "twist", "amp": 0.3, "dur": 1.2}]), EV(("winds", "winds", 1.0)), [CHIP("TWIST", "twist", "#d0302a"), CHIP("SWAY", "sway", "#d0302a", y=0.22)],
      [S("problem", "dun_dun", -10), S("winds", "wind", -6), S("twist", "glitch", -12), S("ribbon", "swish", -10)], amb={"name": "wind", "gain": -18}),
 shot(6, "A deep steel truss is added under the deck; the wind passes through and the deck goes still",
      BAY([BR(B(towers=1, cables=1, hangers=1, deck=1), {"truss": ["stiffen", 0, 1], "twist": ["passes", 0.7, 0]}), P("wind", pos=[-30, 3, 0], o={"area": [60, 8, 14], "n": 90}, call={"mess": ["passes", 0.6, 0], "amount": 1})], focus=[-4, 3.5, 0], dist=16, height=-1.5),
      {"type": "slide", "a": 0.55, "from": -2, "to": 2}, EV(("stiffen", "stiffen", 2.0), ("passes", "passes", 1.0)), [CHIP("STEEL TRUSS", "frame", "#2a6aff")],
      [S("stiffen", "slide_up", -8), S("frame", "knock", -8), S("passes", "whoosh", -10)], amb={"name": "wind", "gain": -22}, inn={"type": "zoom"}),
 shot(7, "Sea fog rolls in; the grey steel is painted bright orange, glowing through the fog",
      BAY([BR(B(towers=1, cables=1, hangers=1, deck=1, truss=1), {"paint": ["orange", 0, 1]})], fogColor="#c8d4dc", fog=[8, 70], skyCols=None, focus=[0, 7, 0], dist=34, height=8),
      OBL(1.05, 0.95, a=0.5), EV(("orange", "orange", 1.6)), [CHIP("SALT FOG = RUST", "eats", "#7a6a5a"), CHIP("ORANGE PAINT", "orange", "#e0602a", y=0.22)],
      [S("fog", "wind", -14), S("eats", "dun_dun", -12), S("orange", "shimmer", -8)], amb={"name": "wind", "gain": -22}),
 shot(8, "Cars stream across the finished bridge over open water",
      BAY([BR(B(towers=1, cables=1, hangers=1, deck=1, truss=1, paint=1), {"cars": ["cars", 0, 1]})], focus=[6, 5, 0], dist=14, height=3),
      {"type": "orbit", "a": 0.3, "from": 0.2, "to": -0.2}, EV(("cars", "cars", 0.3)), [CHIP("≈ 3 KM", "three", "#2a9a4a")], [S("cars", "carpass", -8), S("open", "car_horn", -16)], amb={"name": "city", "gain": -24}, inn={"type": "whip", "dir": 1}),
 shot(9, "Golden hour: the finished orange suspension bridge spans the bay",
      BAY([BR(B(towers=1, cables=1, hangers=1, deck=1, truss=1, paint=1, cars=1))], time="golden", focus=[0, 7, 0], dist=56, height=13),
      {"type": "pull", "a": 0.7, "from": 0.88, "to": 1.02}, EV(), [CHIP("SUSPENSION BRIDGE", "suspension", "#e0602a"), CHIP("GOLDEN GATE", "golden", "#d0a000", y=0.22)],
      [S("congratulations", "applause", -12), S("suspension", "stinger", -8), S("golden", "angelic", -12)], amb=SEA, inn={"type": "fade", "dur": 0.4}),
])

# ======================= WIND TURBINE =======================
def FIELD(extra=(), time="day", **k):
    return {"time": time, **(BLUESKY if time == "day" else {}), "hills": 22, "flat": 40, "ground": "#6a9e48", "groundSize": 260, "props": [P("tree", rep={"n": 10, "area": [60, 30]}, at=[0, -25], seed=4, s=1.3)] + list(extra),
            "focus": [0, 8, 0], "dist": 26, "height": 3, **k}
TB = lambda done, active=None, **k: KIT("wturbine", done, active, pos=k.pop("pos", [0, 0, 0]), ry=k.pop("ry", 0.5), **k)
WIND = lambda mess=0, amt=1, y=1, **k: P("wind", pos=[-22, y, 0], o={"area": [44, k.pop("hgt", 16), 12], "n": 80}, call={"mess": mess, "amount": amt}, **k)
T0 = {"height": 1, "shape": 1, "spin": 1, "xray": 0, "feather": 0, "yaw": 0}
T = lambda **kw: {**T0, **kw}
PLANS["eng-turbine"] = plan(MUSIC("wonder", "playful", "tension", "triumph"),
 ["electricity", "wind", "blades", "pole", "slow", "messy", "raise", "hundred", "strong", "smooth", "flat", "pushed", "wings", "lift", "twist", "tip", "root", "slowly", "generator", "gearbox", "fast", "storm", "sideways", "stops", "head", "face", "turbine"], [
 shot(0, "Wind streaks race across an empty green field",
      FIELD([WIND(0.2, 1, y=0.5, hgt=10)], focus=[0, 4, 0], dist=20, height=2), {"type": "push", "a": 0.6, "from": 1.1, "to": 0.95}, EV(),
      [CHIP("WIND → ⚡", "electricity", "#d0a000")], [S("electricity", "powerup", -10), S("wind", "whoosh", -8)], amb={"name": "wind", "gain": -20}),
 shot(1, "A short pole with flat blades pops up; near the ground the wind tumbles and swirls",
      FIELD([TB(T(height=0, shape=0, spin=0.25), show="mount", pop=True), WIND(["messy", 0, 1], 1, y=0.3, hgt=7)], focus=[0, 3, 0], dist=14, height=1.5),
      {"type": "push", "a": 0.5, "from": 1.05, "to": 0.92}, EV(("mount", "mount", 0.6), ("messy", "messy", 0.8)), [CHIP("SLOW + MESSY", "messy", "#d0302a")],
      [S("mount", "pop", -6), S("slow", "slide_down", -10), S("messy", "wind", -10)], amb={"name": "wind", "gain": -20}),
 shot(2, "The pole telescopes high into smooth, fast wind",
      FIELD([TB(T(shape=0, spin=["raise", 0.25, 0.6]), {"height": ["raise", 0, 1]}), WIND(["smooth", 1, 0], 1, y=0.3, hgt=18)], focus=[0, 9, 0], dist=30, height=2),
      {"type": "crane", "a": 0.5, "from": 1.0, "to": 6.0}, EV(("raise", "raise", 2.2), ("smooth", "smooth", 1.0)), [CHIP("100+ M UP", "hundred", "#2a6aff"), CHIP("STRONG + SMOOTH", "smooth", "#2a9a4a", y=0.22)],
      [S("raise", "slide_up", -8), S("hundred", "riser", -12), S("smooth", "shimmer", -10)], amb={"name": "wind", "gain": -20}),
 shot(3, "Flat paddles just get shoved; they reshape into wing-like blades and lift spins them up",
      FIELD([TB(T(spin=["lift", 0.15, 1.2]), {"shape": ["shape", 0, 1]}), WIND(0, 1, y=7, hgt=10)], focus=[0, 14, 0], dist=14, height=0.5),
      {"type": "orbit", "a": -0.4, "from": -0.2, "to": 0.35}, EV(("shape", "shape", 1.4), ("lift", "lift", 1.4)), [CHIP("PUSHED", "pushed", "#d0302a"), CHIP("WING SHAPE", "wings", "#2a6aff", y=0.22), CHIP("LIFT!", "lift", "#2a9a4a", y=0.29)],
      [S("pushed", "punch", -10), S("shape", "swish", -8), S("lift", "powerup", -8)], amb={"name": "wind", "gain": -22}, inn={"type": "zoom"}),
 shot(4, "Close-up along one blade: wide and twisted at the root, thin and flat at the fast tip",
      FIELD([TB(T(spin=0.0), ry=0)], focus=[-1.05, 17.6, 0], dist=10, height=-0.5), {"type": "orbit", "a": -1.15, "from": -0.15, "to": 0.25}, EV(),
      [CHIP("TWIST", "twist", "#2a6aff"), CHIP("FAST TIP", "tip", "#d0302a", y=0.22), CHIP("SLOW ROOT", "root", "#2a9a4a", y=0.29)], [S("twist", "swish", -8), S("tip", "blip", -8), S("root", "blip", -8)], amb={"name": "wind", "gain": -24}),
 shot(5, "The rotor turns lazily; a generator gauge barely moves",
      FIELD([TB(T(spin=0.45))], focus=[0, 14, 0], dist=16, height=1), {"type": "push", "a": 0.9, "from": 1.0, "to": 0.9}, EV(),
      [CHIP("TOO SLOW", "slowly", "#d0302a"), CHIP("15 RPM", "generator", "#5a5a6a", y=0.22)], [S("slowly", "slide_down", -10), S("generator", "sad_trombone", -14)], amb={"name": "wind", "gain": -22}),
 shot(6, "X-ray of the nacelle: a big slow gear drives a small fast gear into the generator",
      FIELD([TB(T(spin=0.45), {"xray": ["gearbox", 0, 1]})], focus=[0.6, 14.3, 0], dist=6.5, height=0.8), {"type": "orbit", "a": 1.1, "from": -0.1, "to": 0.2}, EV(("gearbox", "gearbox", 0.9)),
      [CHIP("GEARBOX", "gearbox", "#d0a000"), CHIP("SLOW → FAST", "fast", "#2a9a4a", y=0.22)], [S("gearbox", "powerup", -8), S("fast", "buzz", -12)], amb={"name": "wind", "gain": -24}, inn={"type": "zoom"}),
 shot(7, "A dark storm: the blades feather sideways and the rotor stops",
      FIELD([TB(T(spin=1.6), {"feather": ["sideways", 0, 1]}), WIND(0.5, 1, y=0.5, hgt=22)], time="dusk", rain=True, focus=[0, 12, 0], dist=24, height=2),
      {"type": "push", "a": 0.5, "from": 1.0, "to": 0.9, "shake": [{"at": "storm", "amp": 0.3, "dur": 0.8}]}, EV(("sideways", "sideways", 1.4)), [CHIP("FEATHERED", "sideways", "#5a5a6a"), CHIP("SAFE", "safe", "#2a9a4a", y=0.22)],
      [S("storm", "thunder", -6), S("sideways", "swish", -8), S("stops", "slide_down", -8)], amb={"name": "rain", "gain": -16}),
 shot(8, "The whole head swivels to face the shifting wind",
      FIELD([TB(T(spin=1.0), {"yaw": ["turns", 0, 1]}), WIND(0, 1, y=7, hgt=12)], focus=[0, 13, 0], dist=18, height=6), {"type": "orbit", "a": 0.3, "from": 0, "to": 0.6}, EV(("turns", "turns", 1.0)),
      [CHIP("YAW", "head", "#2a6aff")], [S("turns", "swish", -8), S("face", "tick", -10)], amb={"name": "wind", "gain": -22}),
 shot(9, "Golden hour: a long row of wind turbines turning on the hills",
      FIELD([TB(T(spin=1.0), pos=[x, 0, z], ry=0.5) for x, z in ((0, 0), (-16, -14), (16, -14), (-32, -30), (32, -30), (0, -40))], time="golden", focus=[0, 9, -10], dist=46, height=6),
      {"type": "pull", "a": 0.4, "from": 0.88, "to": 1.0}, EV(), [CHIP("WIND TURBINE", "turbine", "#2a9a4a")], [S("congratulations", "applause", -12), S("turbine", "stinger", -8)], amb={"name": "wind", "gain": -22}, inn={"type": "fade", "dur": 0.4}),
])

# ======================= LIGHTHOUSE =======================
def COAST(extra=(), time="night", **k):
    return {"time": time, **(BLUESKY if time == "day" else {}), "water": "#1f5f8a", "amp": 0.55, "hills": 50, "flat": 80, "groundY": -5,
            "props": [P("headland", pos=[0, 0, 0], o={"size": [16, 20], "h": 4.0, "seed": 5}), P("boulder", rep={"n": 14, "area": [26, 26]}, at=[0, 0], y=-0.2, o={"r": 1.0}, seed=3)] + list(extra),
            "focus": [0, 7, 0], "dist": 34, "height": 9, **k}
LH = lambda done, active=None, **k: KIT("lhouse", done, active, pos=[0, 4.2, 0], **k)
L0 = {"tower": 1, "light": 1, "fire": 0, "spread": 0, "lens": 1, "beam": 1, "spin": 0, "stripes": 0, "flash": 0}
L = lambda **kw: {**L0, **kw}
PLANS["eng-lighthouse"] = plan(MUSIC("mystery", "tension", "wonder", "triumph"),
 ["ships", "crashing", "rocky", "night", "fire", "dim", "tower", "top", "farther", "spreads", "every", "wasted", "lens", "glass", "rings", "beam", "thirty", "sailor", "which", "spin", "pattern", "signature", "stripes", "daytime", "lighthouse"], [
 shot(0, "Night sea: a ship sails toward the dark rocky headland and crashes",
      COAST([LH(L(tower=0, light=0, lens=0, beam=0)), P("boat", pos=[18, 0.1, 22], ry=-0.9, s=1.6, move=["crashing", [-11, 0, -11]]), G("#ffd88a", 3, 0.95, pos=[18, 2.6, 22], move=["crashing", [-11, 0, -11]]), G("#cfe0ff", 60, 0.25, pos=[-60, 50, -120])], focus=[4, 2, 6], dist=28, height=6),
      {"type": "push", "a": 0.7, "from": 1.05, "to": 0.9, "shake": [{"at": "rocky", "amp": 0.45, "dur": 0.7}]}, EV(("crashing", "ships", 2.6)), [STAMP("CRASH!", "rocky", "#ff5a3a")],
      [S("ships", "whoosh", -10), S("rocky", "impact", -3), S("night", "dun_dun", -12)], amb={"name": "wind", "gain": -18}),
 shot(1, "A small fire flickers on the cliff, tiny against the dark sea",
      COAST([LH(L(tower=0, light=0, lens=0, beam=0), {"fire": ["fire", 0, 1]})], focus=[0, 4, 0], dist=40, height=8), {"type": "pull", "a": 0.4, "from": 0.6, "to": 1.0}, EV(("fire", "fire", 0.8)),
      [CHIP("TOO DIM", "dim", "#d0302a")], [S("fire", "flash", -10), S("dim", "sad_trombone", -14)], amb={"name": "wind", "gain": -18}),
 shot(2, "A tall stone tower rises and the light climbs to its top",
      COAST([LH(L(lens=0, beam=0, light=["light", 0, 1]), {"tower": ["tower", 0, 1]})], focus=[0, 9, 0], dist=30, height=4), {"type": "crane", "a": 0.5, "from": 0.5, "to": 5}, EV(("tower", "tower", 2.0), ("light", "light", 0.6)),
      [CHIP("TALL TOWER", "tower", "#2a6aff"), CHIP("SEEN FARTHER", "farther", "#2a9a4a", y=0.22)], [S("tower", "slide_up", -8), S("light", "shimmer", -10), S("farther", "riser", -12)], amb={"name": "wind", "gain": -18}),
 shot(3, "The bare light glows in every direction, most of it lost into sky and rock",
      COAST([LH(L(lens=0, beam=0), {"spread": ["spreads", 0, 1]})], focus=[0, 14, 0], dist=24, height=2), {"type": "orbit", "a": 0.5, "from": 0, "to": 0.4}, EV(("spreads", "spreads", 1.0)),
      [CHIP("EVERY DIRECTION", "every", "#d08a00"), CHIP("WASTED", "wasted", "#d0302a", y=0.22)], [S("spreads", "whoosh", -10), S("wasted", "sad_trombone", -14)], amb={"name": "wind", "gain": -18}),
 shot(4, "Close-up: glass lens rings close around the flame and squeeze the light into one bright beam",
      COAST([LH(L(beam=["beam", 0, 1]), {"lens": ["lens", 0, 1], "spread": ["beam", 1, 0]})], focus=[0, 15.2, 0], dist=7, height=0.4), {"type": "orbit", "a": 0.9, "from": 0, "to": 0.5}, EV(("lens", "lens", 1.0), ("beam", "beam", 0.8)),
      [CHIP("GLASS RINGS", "rings", "#2a6aff"), CHIP("ONE BEAM", "beam", "#d0a000", y=0.22)], [S("lens", "pop", -6), S("rings", "shimmer", -8), S("beam", "powerup", -6)], amb={"name": "wind", "gain": -20}, inn={"type": "zoom"}),
 shot(5, "Wide: the bright beam reaches far out across the dark sea",
      COAST([LH(L(spin=0.15))], focus=[-6, 8, 6], dist=46, height=6), {"type": "pull", "a": 1.2, "from": 0.8, "to": 1.0}, EV(),
      [CHIP("30+ KM", "thirty", "#2a9a4a")], [S("beam", "whoosh", -10), S("thirty", "ding", -10)], amb={"name": "wind", "gain": -18}),
 shot(6, "From a boat at sea, two distant lights on the coast look the same",
      COAST([LH(L(spin=0.15)), P("boat", pos=[10, 0.1, 30], ry=0.4, s=1.6, bob=0.15), G("#fff2b0", 4, 0.9, pos=[-40, 6, -30])], focus=[5, 4, 14], dist=30, height=3),
      {"type": "orbit", "a": 0.25, "from": 0.2, "to": 0.4}, EV(), [CHIP("WHICH ONE?", "which", "#5a5a6a")], [S("sailor", "thinking", -12), S("which", "blip", -8)], amb={"name": "wind", "gain": -18}),
 shot(7, "The lens rotates: the beam sweeps round, flashing in a pattern",
      COAST([LH(L(flash=1), {"spin": ["spin", 0, 1]})], focus=[0, 9, 0], dist=34, height=6), {"type": "orbit", "a": 0.4, "from": 0, "to": 0.3}, EV(("spin", "spin", 0.8)),
      [CHIP("FLASH • FLASH • PAUSE", "pattern", "#d0a000"), CHIP("ITS SIGNATURE", "signature", "#2a6aff", y=0.22)], [S("spin", "swish", -8), S("pattern", "blip", -8), S("signature", "ding", -10)], amb={"name": "wind", "gain": -18}),
 shot(8, "Daytime: red and white stripes paint up the tower",
      COAST([LH(L(spin=1, light=0.3), {"stripes": ["stripes", 0, 1]})], time="day", focus=[0, 9, 0], dist=24, height=3), {"type": "push", "a": 0.6, "from": 1.05, "to": 0.92}, EV(("stripes", "stripes", 1.6)),
      [CHIP("DAYMARK STRIPES", "stripes", "#d0302a")], [S("stripes", "slide_up", -8), S("daytime", "shimmer", -10)], amb={"name": "wind", "gain": -20}, inn={"type": "whip", "dir": 1}),
 shot(9, "Dusk: the striped lighthouse sweeps its beam as a ship sails safely past",
      COAST([LH(L(spin=1, stripes=1)), P("boat", pos=[30, 0.1, 10], ry=-1.5708, s=1.6, drive=[-1.8, 0], wrap=90)], time="dusk", focus=[0, 8, 0], dist=40, height=8),
      {"type": "pull", "a": 0.6, "from": 0.88, "to": 1.0}, EV(), [CHIP("LIGHTHOUSE", "lighthouse", "#d0302a")], [S("congratulations", "applause", -12), S("lighthouse", "stinger", -8)], amb={"name": "wind", "gain": -20}, inn={"type": "fade", "dur": 0.4}),
])

# ======================= WATER TOWER =======================
HOUSES = [(x, z) for x in (-14, -9, -4, 6, 11, 16) for z in (6, 13)]
def TOWN(extra=(), time="day", lit=False, **k):
    props = [P("house", pos=[x, 0, z], ry=0, s=0.9, seed=i) for i, (x, z) in enumerate(HOUSES)]
    props += [BOX([1.6, 9, 1.6], "#c8c2b8", pos=[-20, 4.5, 2])]  # a tall building (top floor)
    props += [BOX([4, 2.4, 3], "#8a7a6a", pos=[22, 1.2, -8]), BOX([0.8, 1.2, 0.8], "#5a6a78", pos=[22, 3.0, -8])]  # pump house
    if lit: props += [G("#ffcf7a", 2.4, 0.9, pos=[x, 1.6, z + 1.2]) for x, z in HOUSES]
    return {"time": time, **(BLUESKY if time == "day" else {}), "hills": 24, "flat": 50, "ground": "#6a9e48", "groundSize": 260, "props": props + list(extra), "focus": [0, 5, 2], "dist": 34, "height": 12, **k}
WT = lambda done, active=None, **k: KIT("wtower", done, active, pos=[0, 0, -6], **k)
W0 = {"build": 1, "tank": 1, "level": 0.8, "xray": 0, "paintname": 0}
WW = lambda **kw: {**W0, **kw}
UPP = lambda flow, **k: P("piperun", o={"pts": [[22, 0.3, -8], [10, 0.3, -7], [1.2, 0.3, -6], [0.3, 6, -6], [0.3, 10.6, -6]], "r": 0.28, "speed": 0.12}, call={"flow": flow}, **k)
DNP = lambda flow, **k: P("piperun", o={"pts": [[-0.3, 10.6, -6], [-0.3, 0.3, -6], [-1, 0.2, 9.5], [-16, 0.2, 9.5]], "r": 0.28, "speed": 0.2, "n": 90}, call={"flow": flow}, **k)
DNP2 = lambda flow, **k: P("piperun", o={"pts": [[-1, 0.2, 9.5], [18, 0.2, 9.5]], "r": 0.24, "speed": 0.2, "n": 50}, call={"flow": flow}, **k)
TAPS = lambda amt, strong=1.0: [P("jet", pos=[x + 0.9, 0.9, z + 1.2], o={"n": 40, "spread": [0.1, 0.1, 0.1], "vel": [0, 0.4 * strong, 1.6 * strong], "g": 6, "life": 0.5, "size": 0.2, "color": "#7ad0ff"}, call={"amount": amt}, seed=i) for i, (x, z) in enumerate(HOUSES)]
PLANS["eng-watertower"] = plan(MUSIC("playful", "tension", "wonder", "triumph"),
 ["water", "every", "house", "pressure", "pumps", "nonstop", "rush", "keep", "tank", "high", "night", "fill", "morning", "taps", "gravity", "strong", "steady", "ten", "atmosphere", "top", "power", "flows", "thousands", "tons", "legs", "name", "tower"], [
 shot(0, "A small town of houses, each waiting for water",
      TOWN([*TAPS(1.0, 0.5)], focus=[0, 2, 8], dist=26, height=10), {"type": "push", "a": 0.4, "from": 1.1, "to": 0.95}, EV(), [CHIP("GOOD PRESSURE", "pressure", "#2a6aff")],
      [S("water", "whoosh", -12), S("house", "pop", -10), S("pressure", "blip", -8)], amb={"name": "city", "gain": -28}),
 shot(1, "A pump house strains; morning taps only dribble",
      TOWN([UPP(0), DNP(["rush", 1, 0.4]), *TAPS(["rush", 1, 0.25], 0.3), P("jet", pos=[22, 3.6, -8], o={"n": 30, "spread": [0.2, 0.1, 0.2], "vel": [0, 1.2, 0], "g": 1, "life": 0.8, "size": 0.5, "color": "#bbbbbb"})], focus=[6, 2, 2], dist=28, height=9),
      {"type": "push", "a": 0.9, "from": 1.05, "to": 0.92}, EV(("rush", "rush", 1.0)), [CHIP("PUMPS 24/7", "nonstop", "#5a5a6a"), CHIP("CAN'T KEEP UP", "keep", "#d0302a", y=0.22)],
      [S("pumps", "hum", -10), S("rush", "murmur", -12), S("keep", "sad_trombone", -14)], amb={"name": "city", "gain": -28}),
 shot(2, "A steel-legged tower rises and a big tank pops onto its top",
      TOWN([WT(WW(level=0), {"build": ["tank", 0, 1], "tank": ["high", 0, 1]})], focus=[0, 7, -4], dist=30, height=4), {"type": "crane", "a": 0.5, "from": 0.5, "to": 5}, EV(("tank", "tank", 1.6), ("high", "high", 0.8)),
      [CHIP("TANK UP HIGH", "high", "#2a6aff")], [S("tank", "slide_up", -8), S("high", "pop", -6)], amb={"name": "city", "gain": -28}),
 shot(3, "Night: the pump slowly fills the see-through tank",
      TOWN([WT(WW(xray=1), {"level": ["fill", 0.08, 0.92]}), UPP(1)], time="night", lit=True, focus=[4, 7, -5], dist=26, height=4), {"type": "orbit", "a": 0.7, "from": 0, "to": 0.3}, EV(("fill", "fill", 3.0)),
      [CHIP("NIGHT: FILL UP", "night", "#2a2a6a"), CHIP("FILLING", "fill", "#2a6aff", y=0.22)], [S("night", "crickets", -12), S("pumps", "hum", -12), S("fill", "slide_up", -10)], amb={"name": "crickets", "gain": -22}),
 shot(4, "Morning: every tap opens; gravity pushes water down the pipe and out strongly",
      TOWN([WT(WW(xray=1), {"level": ["gravity", 0.92, 0.6]}), DNP(["gravity", 0, 1]), DNP2(["gravity", 0, 1]), *TAPS(["taps", 0, 1], 1.0)], focus=[0, 5, 2], dist=32, height=11),
      {"type": "push", "a": 0.3, "from": 1.05, "to": 0.95}, EV(("taps", "taps", 0.6), ("gravity", "gravity", 1.4)), [CHIP("GRAVITY", "gravity", "#2a6aff"), CHIP("STRONG + STEADY", "steady", "#2a9a4a", y=0.22)],
      [S("morning", "notification", -14), S("taps", "swish", -8), S("gravity", "slide_down", -8), S("steady", "ding", -10)], amb={"name": "city", "gain": -26}),
 shot(5, "Side view: the tank high above the tallest building's top floor, pressure arrows down the pipe",
      TOWN([WT(WW(xray=1)), DNP(1), *[P("arrow", pos=[-1.4, y, -6], rz=-1.5708, o={"len": 1.2, "color": c, "r": 0.12}, show=e, pop=True) for y, c, e in ((9, "#ffd23f", "ten"), (6, "#ffa03a", "atmosphere"), (3, "#ff5a3a", "atmosphere"))]], focus=[-8, 6, -2], dist=26, height=1.5),
      {"type": "push", "a": 1.5708, "from": 1.0, "to": 0.92}, EV(("ten", "ten", 0.4), ("atmosphere", "atmosphere", 0.4)), [CHIP("10 M ≈ 1 ATM", "atmosphere", "#d08a00"), CHIP("TOP FLOOR ✓", "top", "#2a9a4a", y=0.22)],
      [S("ten", "blip", -8), S("atmosphere", "blip", -8), S("top", "ding", -8)], inn={"type": "zoom"}),
 shot(6, "Blackout: the pump house goes dark, but the taps keep flowing",
      TOWN([WT(WW(xray=1, level=0.6)), DNP(1), DNP2(1), *TAPS(1.0, 0.9)], time="night", focus=[0, 4, 4], dist=28, height=10), {"type": "push", "a": 0.2, "from": 1.05, "to": 0.95}, EV(),
      [CHIP("POWER OUT", "power", "#2a2a2a"), CHIP("STILL FLOWS ✓", "flows", "#2a9a4a", y=0.22)], [S("power", "flatline", -16), S("flows", "ding", -8)], amb={"name": "crickets", "gain": -22}),
 shot(7, "Close on the strong steel legs and cross-bracing under the heavy tank",
      TOWN([WT(WW())], focus=[0, 5, -6], dist=12, height=-2), {"type": "orbit", "a": 0.4, "from": 0, "to": 0.6}, EV(), [CHIP("THOUSANDS OF TONS", "thousands", "#d0302a"), CHIP("STEEL LEGS", "legs", "#2a6aff", y=0.22)],
      [S("thousands", "impact", -8), S("legs", "knock", -8)], inn={"type": "whip", "dir": 1}),
 shot(8, "The town's name is painted onto the tank",
      TOWN([WT(WW(), {"paintname": ["name", 0, 1]})], focus=[0, 12.5, -6], dist=12, height=0.5), {"type": "push", "a": 0, "from": 1.05, "to": 0.92}, EV(("name", "name", 1.2)), [],
      [S("paint", "swish", -8), S("name", "shimmer", -8)]),
 shot(9, "Golden hour: the water tower stands over the little town",
      TOWN([WT(WW(paintname=1))], time="golden", focus=[0, 6, 0], dist=36, height=8), {"type": "pull", "a": 0.5, "from": 0.88, "to": 1.0}, EV(),
      [CHIP("WATER TOWER", "tower", "#2a6aff")], [S("congratulations", "applause", -12), S("tower", "stinger", -8)], amb={"name": "city", "gain": -28}, inn={"type": "fade", "dur": 0.4}),
])

# ======================= BURJ KHALIFA =======================
def DESERT(extra=(), time="golden", **k):
    return {"time": time, "palette": "desert", "hills": 18, "flat": 40, "props": list(extra), "focus": [0, 12, 0], "dist": 50, "height": 6, **k}
BJ = lambda done, active=None, **k: KIT("burj", done, active, pos=[0, 0, 0], **k)
J0 = {"piles": 0, "soil": 0, "build": 1, "spire": 0, "sink": 0, "sway": 0, "lights": 0}
J = lambda **kw: {**J0, **kw}
VORT = lambda amt, calm=0: P("vortex", pos=[0, 2, 0], o={"h": 22, "len": 24}, call={"amount": amt, "calm": calm})
BWIND = lambda amt=1, mess=0: P("wind", pos=[-26, 2, 0], o={"area": [26, 24, 12], "n": 70}, call={"amount": amt, "mess": mess})
PLANS["eng-burj"] = plan(MUSIC("wonder", "tension", "epic", "triumph"),
 ["tallest", "desert", "loose", "sand", "sink", "two", "hundred", "piles", "friction", "build", "taller", "wind", "swirls", "shaking", "Y", "three", "wings", "spiral", "organized", "night", "ice", "spire", "eight", "Burj"], [
 shot(0, "An empty golden desert; sand drifts across the dunes",
      DESERT([P("wind", pos=[-20, 0.3, 0], o={"area": [40, 2, 20], "n": 60, "color": "#f0d8a8"}, call={"mess": 0.3, "amount": 1})], focus=[0, 2, 0], dist=24, height=3),
      {"type": "push", "a": 0.5, "from": 1.1, "to": 0.95}, EV(), [CHIP("TALLEST ON EARTH?", "tallest", "#d0a000")], [S("tallest", "riser", -12), S("desert", "wind", -10)], amb={"name": "wind", "gain": -20}),
 shot(1, "A tower stands on loose sand and slowly sinks into it",
      DESERT([BJ(J(build=0.7), {"sink": ["sink", 0, 1]})], focus=[0, 8, 0], dist=40, height=3), {"type": "push", "a": 0.6, "from": 1.0, "to": 0.92, "shake": [{"at": "sink", "amp": 0.3, "dur": 1.2}]}, EV(("sink", "sink", 1.8)),
      [CHIP("LOOSE SAND", "loose", "#c89a5a"), STAMP("SINKING!", "sink", "#ff5a3a")], [S("loose", "blip", -10), S("sink", "slide_down", -6), S("heavy", "dun_dun", -10)], amb={"name": "wind", "gain": -20}),
 shot(2, "Cutaway of the ground: concrete piles drive deep into the sand",
      DESERT([BJ(J(build=0, soil=1), {"piles": ["piles", 0, 1]})], focus=[0, -3, 0], dist=24, height=2), {"type": "push", "a": 0.4, "from": 1.05, "to": 0.95}, EV(("piles", "piles", 2.4)),
      [CHIP("~200 PILES", "hundred", "#5a5a6a"), CHIP("FRICTION HOLDS IT", "friction", "#2a9a4a", y=0.22)], [S("piles", "knock", -6), S("deep", "slide_down", -8), S("friction", "ding", -10)], inn={"type": "zoom"}),
 shot(3, "The tower climbs floor by floor; wind starts to shove it",
      DESERT([BJ(J(piles=1), {"build": ["build", 0.05, 0.6]}), BWIND(["wind", 0, 1])], focus=[0, 9, 0], dist=40, height=3), {"type": "crane", "a": 0.6, "from": 1, "to": 8}, EV(("build", "build", 2.4), ("wind", "wind", 0.6)),
      [CHIP("WIND PUSHES", "wind", "#d0302a")], [S("build", "slide_up", -8), S("taller", "riser", -12), S("wind", "wind", -8)], amb={"name": "wind", "gain": -18}),
 shot(4, "Wind swirls peel off behind the tower, rocking it side to side",
      DESERT([BJ(J(piles=1, build=0.6), {"sway": ["shaking", 0, 1]}), VORT(["swirls", 0, 1]), BWIND(1)], focus=[6, 10, 0], dist=34, height=10),
      {"type": "push", "a": 0.05, "from": 1.0, "to": 0.92, "shake": [{"at": "shaking", "amp": 0.35, "dur": 1.2}]}, EV(("swirls", "swirls", 0.8), ("shaking", "shaking", 0.6)),
      [CHIP("VORTICES", "swirls", "#d08a00"), CHIP("SHAKING", "shaking", "#d0302a", y=0.22)], [S("worse", "dun_dun", -10), S("swirls", "whoosh", -8), S("shaking", "glitch", -12)], amb={"name": "wind", "gain": -16}),
 shot(5, "Looking straight down: the floor plan is a Y of three braced wings",
      DESERT([BJ(J(piles=1, build=0.6))], focus=[0, 10, 0], dist=30, height=30), {"type": "top"}, EV(),
      [CHIP("Y SHAPE", "Y", "#2a6aff"), CHIP("3 WINGS BRACE", "wings", "#2a9a4a", y=0.22)], [S("Y", "pop", -6), S("three", "blip", -8), S("brace", "knock", -8)], inn={"type": "zoom"}),
 shot(6, "The tower keeps rising, wings stepping back in a spiral; the swirls break up",
      DESERT([BJ(J(piles=1, sway=["never", 0.6, 0]), {"build": ["rises", 0.6, 1.0]}), VORT(1, ["never", 0, 1]), BWIND(1)], focus=[0, 14, 0], dist=44, height=4),
      {"type": "orbit", "a": 0.4, "from": 0, "to": 0.9}, EV(("rises", "rises", 2.8), ("never", "never", 1.2)), [CHIP("SPIRAL SETBACKS", "spiral", "#2a6aff"), CHIP("WIND CONFUSED", "organized", "#2a9a4a", y=0.22)],
      [S("rises", "slide_up", -8), S("spiral", "swish", -8), S("organized", "ding", -10)], amb={"name": "wind", "gain": -18}),
 shot(7, "Night: the half-lit tower glows as concrete is pumped up after dark",
      DESERT([BJ(J(piles=1, build=1.0, lights=1))], time="night", focus=[0, 16, 0], dist=40, height=4), {"type": "push", "a": 0.8, "from": 1.05, "to": 0.92}, EV(),
      [CHIP("NIGHT POUR", "night", "#2a2a6a"), CHIP("+ ICE ❄", "ice", "#2a8ad8", y=0.22)], [S("pumping", "hum", -12), S("night", "crickets", -14), S("ice", "glass_break", -16)], amb={"name": "crickets", "gain": -24}),
 shot(8, "A steel spire extends from the top into the sky",
      DESERT([BJ(J(piles=1, build=1.0), {"spire": ["spire", 0, 1]})], focus=[0, 30, 0], dist=26, height=-6), {"type": "crane", "a": 0.6, "from": -4, "to": 4}, EV(("spire", "spire", 1.8)),
      [CHIP("STEEL SPIRE", "spire", "#5a5a6a"), CHIP("800+ M", "eight", "#d0a000", y=0.22)], [S("spire", "slide_up", -6), S("eight", "riser", -10), S("sky", "shimmer", -10)], amb={"name": "wind", "gain": -20}),
 shot(9, "Golden hour: the finished needle-like tower towers over a city in the desert",
      {**DESERT([BJ(J(piles=1, build=1.0, spire=1))], time="golden", focus=[0, 20, 0], dist=70, height=4), "city": {"blocks": 8, "spacing": 7, "height": 12, "lit": 0.4}, "cityAt": [0, 0, 0]},
      {"type": "pull", "a": 0.5, "from": 0.85, "to": 1.0}, EV(), [CHIP("BURJ KHALIFA", "Burj", "#d0a000")], [S("congratulations", "applause", -12), S("Burj", "stinger", -8)], amb={"name": "wind", "gain": -22}, inn={"type": "fade", "dur": 0.4}),
])

if __name__ == "__main__":
    only = sys.argv[1:] or list(PLANS)
    for name in only:
        out = os.path.join(ROOT, "projects", name, "story", "plan.json"); os.makedirs(os.path.dirname(out), exist_ok=True)
        json.dump(PLANS[name], open(out, "w"), indent=1, ensure_ascii=False); print("wrote", out)
