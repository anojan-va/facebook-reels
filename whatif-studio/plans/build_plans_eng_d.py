#!/usr/bin/env python3
"""Engineering 'you build it' reels, batch D/E: Eiffel Tower, Tower Bridge, Statue of Liberty, Pisa, Falkirk Wheel,
Sydney Opera House, Gothic cathedral, Colosseum, Space Station, Millau Viaduct. Name revealed only in the last line."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_plans import S, P, ROOT
from build_plans_106_110 import BOX, MUSIC
from build_plans_111_120 import BLUESKY
from build_plans_eng_a import CHIP, EV, KIT, shot, plan
STAMP = lambda text, at, color="#ffd23f", y=0.3, size=100: {"t": "stamp", "text": text, "at": at, "y": y, "size": size, "color": color}

PLANS = {}
WIND = {"name": "wind", "gain": -26}
GREEN = "#6a9e48"
K = lambda kind, base: (lambda done=None, active=None, **k: KIT(kind, {**base, **(done or {})}, active, **{"pos": [0, 0, 0], **k}))
PUSH = lambda a=0.5, fr=1.05, to=0.92, **k: {"type": "push", "a": a, "from": fr, "to": to, **k}
ORB = lambda a=0.4, fr=0, to=0.35: {"type": "orbit", "a": a, "from": fr, "to": to}
FIN = {"type": "pull", "a": 0.5, "from": 0.85, "to": 1.0}
FADE = {"type": "fade", "dur": 0.4}
END = lambda name, word, col="#d0a000": ([CHIP(name, word, col)], [S("congratulations", "applause", -12), S(word, "stinger", -8)])

def PARK(extra=(), time="day", **k):
    return {"time": time, **(BLUESKY if time == "day" else {}), "hills": 30, "flat": 120, "groundY": -0.6, "ground": GREEN, "groundSize": 240,
            "city": {"blocks": 9, "spacing": 9, "height": 14, "lit": 0.5}, "cityAt": [0, 0, -120],
            "props": [P("tree", rep={"n": 24, "area": [70, 70]}, at=[0, 0], seed=4, s=1.1, jitter=True)] + list(extra), "focus": [0, 10, 0], "dist": 50, "height": 8, **k}

# ======================= EIFFEL TOWER =======================
EF = K("eiffel", {"found": 0, "legs": 0, "props": 0, "plat": 0, "upper": 0, "solid": 0, "top": 1, "plan": 0, "pile": 0, "lights": 0})
EFT = lambda **kw: {"found": 1, "legs": 1, "plat": 1, "upper": 1, **kw}
CROWD = P("person", rep={"n": 14, "area": [26, 10]}, at=[0, 18], ry=3.1416, seed=3, s=0.8)
PLANS["eng-eiffel"] = plan(MUSIC("wonder", "playful", "tension", "triumph"),
 ["tallest", "two", "iron", "eighteen", "hand", "tenth", "legs", "leaning", "fall", "wooden", "sixty", "platform", "lattice", "holes", "through", "curve", "rivets", "hundred", "Eiffel"], [
 shot(0, "An empty park in a big city; crowds look up at the open sky where something huge will rise",
      PARK([EF(), CROWD], focus=[0, 6, 6], dist=30, height=3), {"type": "crane", "a": 0.4, "from": 1, "to": 10}, EV(),
      [CHIP("TALLEST IN THE WORLD?", "tallest", "#2a6aff"), CHIP("ONLY 2 YEARS", "two", "#d0302a", y=0.22)], [S("tallest", "riser", -10), S("two", "clock", -10)], amb=WIND),
 shot(1, "A pile of thousands of small iron pieces stacks up on the empty site",
      PARK([EF(active={"pile": ["iron", 0, 1]})], focus=[0, 1, 0], dist=16, height=6), PUSH(0.6), EV(("iron", "iron", 3.0)),
      [CHIP("STONE: TOO HEAVY ✕", "heavy", "#5a5a6a"), CHIP("18,000 IRON PIECES", "eighteen", "#8a5a2a", y=0.22)], [S("heavy", "dun_dun", -10), S("iron", "knock", -8), S("pieces", "pop", -8)], amb=WIND),
 shot(2, "A blueprint board: white lines of the plan draw themselves on blue paper",
      PARK([EF(active={"plan": ["drawn", 0, 1]})], focus=[0, 9, 0], dist=22, height=0), {"type": "push", "a": 0, "from": 1.0, "to": 0.9}, EV(("drawn", "drawn", 3.4)),
      [CHIP("DRAWN BY HAND", "hand", "#1d4e9e"), CHIP("± 0.1 MM", "tenth", "#2a9a4a", y=0.22)], [S("drawn", "tick", -10), S("perfectly", "ding", -10)], amb=WIND, inn={"type": "zoom"}),
 shot(3, "Four concrete foundations appear; four lattice legs rise from them, leaning inward",
      PARK([EF(active={"found": ["First", 0, 1], "legs": ["legs", 0, 0.6]})], focus=[0, 3, 0], dist=30, height=10), ORB(0.6), EV(("First", "First", 0.6), ("legs", "legs", 3.0)),
      [CHIP("4 LEGS", "legs", "#8a5a2a"), CHIP("LEANING IN", "leaning", "#d08a00", y=0.22)], [S("First", "impact", -8), S("legs", "slide_up", -8), S("leaning", "slide_down", -10)], amb=WIND),
 shot(4, "Wooden scaffold towers prop up the leaning legs until they reach each other",
      PARK([EF({"found": 1}, {"props": ["prop", 0, 1], "legs": ["until", 0.6, 1]})], focus=[0, 3, 0], dist=24, height=6), PUSH(0.8), EV(("prop", "prop", 1.4), ("until", "until", 1.6)),
      [STAMP("FALLING?", "fall", "#ff5a3a"), CHIP("WOODEN SUPPORTS", "wooden", "#a8783e", y=0.22)], [S("fall", "dun_dun", -10), S("prop", "knock", -8), S("meet", "ding", -10)], amb=WIND),
 shot(5, "A giant iron platform joins the four legs together high above the park",
      PARK([EF({"found": 1, "legs": 1, "props": 1}, {"plat": ["platform", 0, 1]})], focus=[0, 5, 0], dist=26, height=4), ORB(0.3, -0.2, 0.2), EV(("platform", "platform", 1.2)),
      [CHIP("57 M UP", "sixty", "#2a6aff"), CHIP("FIRST PLATFORM", "platform", "#2a9a4a", y=0.22)], [S("sixty", "blip", -8), S("platform", "impact", -6)], amb=WIND),
 shot(6, "The tower climbs higher; solid walls melt away into an open lattice and wind streaks straight through",
      PARK([EF({"found": 1, "legs": 1, "plat": 1, "solid": 1}, {"upper": ["higher", 0, 0.75], "solid": ["lattice", 1, 0]}),
            P("jet", pos=[-16, 14, 0], o={"n": 260, "spread": [0.5, 10, 6], "vel": [14, 0, 0], "g": 0, "life": 2.2, "size": 0.22, "color": "#e8f4ff"}, call={"amount": ["through", 0, 1]})], focus=[0, 13, 0], dist=40, height=4),
      {"type": "crane", "a": 0.6, "from": 6, "to": 14}, EV(("higher", "higher", 3.0), ("lattice", "lattice", 1.6), ("through", "through", 0.8)),
      [CHIP("NOT SOLID", "solid", "#d0302a"), CHIP("LATTICE = WIND GOES THROUGH", "lattice", "#2a9a4a", y=0.22)], [S("higher", "slide_up", -8), S("lattice", "swish", -8), S("through", "whoosh", -6)], amb={"name": "wind", "gain": -18}),
 shot(7, "Low angle up one curving leg; arrows trace the curve the wind pushes along",
      PARK([EF(EFT(), {"upper": ["curve", 0.75, 1]}), *[P("arrow", pos=[-12, y, 6], rz=-1.5708, o={"len": 2.4, "color": "#ff8a3a", "r": 0.16}, show="push", pop=True) for y in (4, 9, 15, 21)]], focus=[0, 12, 0], dist=22, height=-6),
      {"type": "orbit", "a": 0.7, "from": 0, "to": 0.4}, EV(("curve", "curve", 2.0), ("push", "push", 0.8)),
      [CHIP("THE CURVE = WIND'S SHAPE", "curve", "#d08a00")], [S("curve", "swish", -8), S("push", "whoosh", -8), S("demands", "ding", -10)], amb={"name": "wind", "gain": -18}),
 shot(8, "Camera rises up the finished tower to its tip three hundred metres above the city",
      PARK([EF(EFT())], focus=[0, 18, 0], dist=34, height=2), {"type": "crane", "a": 0.35, "from": 0, "to": 16}, EV(),
      [CHIP("2,500,000 RIVETS", "rivets", "#5a5a6a"), CHIP("300 M · TALLEST ON EARTH", "hundred", "#d0a000", y=0.22)], [S("rivets", "knock", -8), S("hundred", "riser", -10), S("tallest", "impact", -8)], amb=WIND),
 shot(9, "Dusk: the tower glows gold over the city lights",
      PARK([EF(EFT(lights=1)), CROWD], time="dusk", focus=[0, 14, 0], dist=56, height=4), FIN, EV(), *END("EIFFEL TOWER", "Eiffel"), amb=WIND, inn=FADE),
])

# ======================= TOWER BRIDGE =======================
def RIVER(extra=(), time="day", **k):
    return {"time": time, **(BLUESKY if time == "day" else {}), "water": "#3a6a8a", "amp": 0.15, "hills": 20, "flat": 120, "groundY": -2,
            "city": {"blocks": 8, "spacing": 8, "height": 16, "lit": 0.5}, "cityAt": [0, 0, -90],
            "props": [BOX([40, 4, 60], "#8a8478", pos=[-42, 1, 0]), BOX([40, 4, 60], "#8a8478", pos=[42, 1, 0])] + list(extra), "focus": [0, 5, 0], "dist": 40, "height": 8, **k}
TB = K("tbridge", {"towers": 0, "xray": 0, "leaves": 0, "weights": 0, "open": 0, "walk": 0, "sides": 0})
TBF = lambda **kw: {"towers": 1, "leaves": 1, "walk": 1, "sides": 1, **kw}
SHIP = lambda z=-26, **k: P("cship", pos=[0, 0.2, z], ry=-1.5708, s=0.55, **k)
PLANS["eng-towerbridge"] = plan(MUSIC("playful", "wonder", "tension", "triumph"),
 ["city", "ships", "ramps", "swallow", "low", "move", "towers", "steel", "halves", "pivot", "counterweight", "seesaw", "push", "swing", "foot", "walkways", "wait", "through", "down", "traffic", "Tower"], [
 shot(0, "A wide city river; a tall ship sails up toward the spot where a bridge is needed",
      RIVER([TB(), SHIP(-30, drive=[0, 1.6], wrap=80)], focus=[0, 3, 0], dist=40, height=10), PUSH(0.6), EV(),
      [CHIP("NEW BRIDGE NEEDED", "bridge", "#2a6aff"), CHIP("BUT SHIPS MUST PASS", "ships", "#d0302a", y=0.22)], [S("city", "whoosh", -10), S("ships", "car_horn", -14)], amb=WIND),
 shot(1, "A ghost high bridge appears with enormously long ramps stretching deep into the city",
      RIVER([BOX([60, 0.6, 3.4], "#d06a5a", pos=[0, 16, 0], show="high", pop=True), BOX([70, 0.6, 3.4], "#d06a5a", pos=[-62, 8, 0], rz=0.23, show="ramps", pop=True), BOX([70, 0.6, 3.4], "#d06a5a", pos=[62, 8, 0], rz=-0.23, show="ramps", pop=True)], focus=[0, 8, 0], dist=130, height=34),
      PUSH(0.35, 1.0, 0.92), EV(("high", "high", 0.6), ("ramps", "ramps", 1.0)), [CHIP("RAMPS TOO LONG", "ramps", "#d0302a"), STAMP("✕", "swallow", "#ff5a3a")], [S("high", "slide_up", -8), S("ramps", "slide_down", -8), S("swallow", "sad_trombone", -14)], amb=WIND),
 shot(2, "A low road across the river gives a little upward wiggle at its middle",
      RIVER([TB({"leaves": 1, "sides": 1}, {"open": ["move", 0, 0.18]})], focus=[0, 3, 0], dist=22, height=5), ORB(0.5), EV(("move", "move", 0.8)),
      [CHIP("KEEP IT LOW", "low", "#2a6aff"), STAMP("MAKE IT MOVE!", "move", "#ffd23f")], [S("low", "blip", -8), S("move", "idea", -8)], amb=WIND),
 shot(3, "Two stone towers rise from the river; the stone turns see-through to show a steel frame inside",
      RIVER([TB(active={"towers": ["towers", 0, 1], "xray": ["steel", 0, 1]})], focus=[0, 6, 0], dist=28, height=6), PUSH(0.5), EV(("towers", "towers", 1.4), ("steel", "steel", 1.0)),
      [CHIP("2 STONE TOWERS", "towers", "#8a7a5a"), CHIP("STEEL INSIDE", "steel", "#2a6aff", y=0.22)], [S("towers", "slide_up", -8), S("steel", "shimmer", -8)], amb=WIND),
 shot(4, "The road deck appears in two halves, each hinged on a big pivot at its tower",
      RIVER([TB({"towers": 1, "sides": 1}, {"leaves": ["halves", 0, 1]}), *[P("glow", pos=[x, 3, 1.8], o={"color": "#ffd23f", "size": 2.2}, show="pivot") for x in (-4.3, 4.3)]], focus=[0, 3.5, 0], dist=20, height=4), ORB(0.6, -0.1, 0.2), EV(("halves", "halves", 1.2), ("pivot", "pivot", 0.4)),
      [CHIP("2 HALVES", "halves", "#2a6aff"), CHIP("GIANT PIVOT", "pivot", "#d0a000", y=0.22)], [S("halves", "knock", -8), S("pivot", "ding", -8)], amb=WIND),
 shot(5, "X-ray of a tower: a heavy counterweight sits behind the road like the far end of a seesaw",
      RIVER([TB(TBF(walk=0, xray=0.85), {"weights": ["counterweight", 0, 1], "open": ["seesaw", 0, 0.3]})], focus=[5, 3, 0], dist=13, height=1.5), {"type": "push", "a": 0.25, "from": 1.0, "to": 0.9}, EV(("counterweight", "counterweight", 0.6), ("seesaw", "seesaw", 1.4)),
      [CHIP("COUNTERWEIGHT", "counterweight", "#d0302a"), CHIP("LIKE A SEESAW", "seesaw", "#2a9a4a", y=0.22)], [S("counterweight", "impact", -8), S("seesaw", "slide_down", -8)], amb=WIND, inn={"type": "zoom"}),
 shot(6, "A tall ship approaches; both halves of the road swing up into the sky",
      RIVER([TB(TBF(walk=0), {"open": ["swing", 0, 1]}), SHIP(-26, move=["swing", [0, 0, 12]])], focus=[0, 5, 0], dist=30, height=6), ORB(0.55, 0, 0.3), EV(("swing", "swing", 3.0)),
      [CHIP("A GENTLE PUSH", "push", "#5a5a6a"), STAMP("UP!", "swing", "#ffd23f")], [S("ship", "car_horn", -12), S("push", "blip", -8), S("swing", "slide_up", -6)], amb=WIND),
 shot(7, "High walkways bridge the tower tops; tiny people walk across while the road is up",
      RIVER([TB(TBF(walk=0, open=1), {"walk": ["walkways", 0, 1]}), SHIP(-14), P("person", row={"n": 5, "dx": 1.6}, pos=[0, 11.9, 0], ry=1.5708, s=0.35, show="walkways")], focus=[0, 10, 0], dist=20, height=2), PUSH(0.4), EV(("walkways", "walkways", 1.4)),
      [CHIP("ON FOOT?", "foot", "#2a6aff"), CHIP("HIGH WALKWAYS", "walkways", "#2a9a4a", y=0.22)], [S("foot", "blip", -8), S("walkways", "swish", -8), S("wait", "ding", -10)], amb=WIND),
 shot(8, "The ship sails through the gap, the halves lower, and cars roll across again",
      RIVER([TB(TBF(open=1), {"open": ["down", 1, 0]}), SHIP(-12, move=["through", [0, 0, 30]]), P("car", rep={"n": 6, "area": [30, 1.6]}, at=[0, 0], y=3.2, ry=1.5708, s=0.5, seed=3, show="traffic")], focus=[0, 4, 0], dist=34, height=8),
      ORB(0.2, -0.2, 0.2), EV(("through", "through", 2.4), ("down", "down", 2.0), ("traffic", "traffic", 0.5)), [CHIP("SHIP THROUGH ✓", "through", "#2a9a4a"), CHIP("TRAFFIC ROLLS", "traffic", "#2a6aff", y=0.22)], [S("through", "swish", -8), S("down", "slide_down", -8), S("traffic", "car_horn", -14)], amb=WIND),
 shot(9, "Golden hour: the twin-towered bridge over the river with the city behind",
      RIVER([TB(TBF())], time="golden", focus=[0, 6, 0], dist=46, height=6), FIN, EV(), *END("TOWER BRIDGE", "Tower", "#2a6aff"), amb=WIND, inn=FADE),
])

# ======================= STATUE OF LIBERTY =======================
def HARBOR(extra=(), time="day", **k):
    return {"time": time, **(BLUESKY if time == "day" else {}), "water": "#2a6a9a", "amp": 0.3, "hills": 20, "flat": 120, "groundY": -3,
            "city": {"blocks": 9, "spacing": 8, "height": 30, "lit": 0.5}, "cityAt": [40, 0, -110],
            "props": [BOX([34, 1.2, 34], GREEN, pos=[0, 0.2, 0]), P("tree", rep={"n": 10, "area": [30, 30]}, at=[0, 0], y=0.8, seed=5, s=0.8)] + list(extra), "focus": [0, 12, 0], "dist": 38, "height": 6, **k}
LB = K("liberty", {"ped": 0, "skel": 0, "skin": 0, "xray": 0, "straps": 0, "flex": 0, "green": 0, "torch": 0, "shop": 0})
LBF = lambda **kw: {"ped": 1, "skel": 1, "skin": 1, "torch": 1, **kw}
PLANS["eng-liberty"] = plan(MUSIC("wonder", "playful", "tension", "triumph"),
 ["statue", "ten", "island", "heavy", "copper", "coins", "hammered", "hand", "crush", "iron", "skeleton", "straps", "springs", "move", "tearing", "pedestal", "green", "torch", "Liberty"], [
 shot(0, "An empty green island in a busy harbour, a ship gliding past",
      HARBOR([LB(pos=[0, 0.8, 0]), P("cship", pos=[-30, 0.2, 20], ry=0, s=0.6, drive=[1.5, 0], wrap=90)], focus=[0, 4, 0], dist=44, height=10), PUSH(0.5), EV(),
      [CHIP("GIANT STATUE?", "statue", "#2a6aff"), CHIP("TALLER THAN 10 FLOORS", "ten", "#d08a00", y=0.22)], [S("statue", "riser", -10), S("island", "whoosh", -10)], amb=WIND),
 shot(1, "In a workshop, a thin curved copper sheet lies on a wooden mold",
      HARBOR([LB({"shop": 1}, pos=[-14, 0.8, 0], o={"shop": [14, 0, 0]})], focus=[0, 2, 0], dist=8, height=3), ORB(0.6, -0.1, 0.2), EV(),
      [CHIP("SOLID: TOO HEAVY ✕", "heavy", "#5a5a6a"), CHIP("COPPER SKIN ≈ 2 COINS THICK", "coins", "#b87333", y=0.22)], [S("heavy", "dun_dun", -10), S("copper", "shimmer", -8), S("coins", "cash", -8)], amb=WIND),
 shot(2, "Close: a hammer beats the copper sheet against the mold, piece by piece",
      HARBOR([LB({"shop": 1}, pos=[-14, 0.8, 0], o={"shop": [14, 0, 0]})], focus=[0.5, 2.2, 0], dist=5, height=1.2), PUSH(0.9, 1.0, 0.9), EV(),
      [CHIP("HAMMERED BY HAND", "hammered", "#8a5a2a")], [S("hammered", "knock", -6), S("hand", "knock", -6), S("piece", "knock", -6)], amb=WIND, inn={"type": "zoom"}),
 shot(3, "The hollow copper figure wobbles and dents in a strong sea wind",
      HARBOR([LB({"ped": 1, "skin": 1, "torch": 1}, {"flex": ["crush", 0, 3]}, pos=[0, 0.8, 0]), P("jet", pos=[-14, 14, 0], o={"n": 220, "spread": [0.5, 8, 6], "vel": [12, 0, 0], "g": 0, "life": 2, "size": 0.2, "color": "#e8f4ff"})], focus=[0, 14, 0], dist=26, height=2),
      PUSH(0.6, 1.0, 0.9, shake=[{"at": "crush", "amp": 0.3, "dur": 0.8}]), EV(("crush", "crush", 0.8)), [CHIP("TOO THIN", "thin", "#d0302a"), STAMP("CRUSH!", "crush", "#ff5a3a")], [S("wind", "whoosh", -6), S("crush", "glass_break", -10)], amb={"name": "wind", "gain": -16}),
 shot(4, "An iron tower skeleton rises from the pedestal, bar by bar",
      HARBOR([LB({"ped": 1}, {"skel": ["iron", 0, 1]}, pos=[0, 0.8, 0])], focus=[0, 12, 0], dist=24, height=2), ORB(0.5), EV(("iron", "iron", 2.0)),
      [CHIP("IRON SKELETON", "skeleton", "#4a4a52")], [S("iron", "slide_up", -8), S("skeleton", "knock", -8)], amb=WIND),
 shot(5, "See-through copper skin: flat iron straps reach from the skeleton to the skin",
      HARBOR([LB(LBF(xray=0.85), {"straps": ["straps", 0, 1]}, pos=[0, 0.8, 0])], focus=[0, 13, 0], dist=16, height=1), ORB(0.8, 0, 0.4), EV(("straps", "straps", 2.0)),
      [CHIP("FLAT IRON STRAPS", "straps", "#c8a040"), CHIP("LIKE SPRINGS", "springs", "#2a9a4a", y=0.22)], [S("straps", "pop", -8), S("springs", "boing", -8)], amb=WIND),
 shot(6, "The skin flexes gently in wind and heat but holds together",
      HARBOR([LB(LBF(straps=1), {"xray": ["move", 0.85, 0], "flex": ["move", 0, 1]}, pos=[0, 0.8, 0]), P("jet", pos=[-14, 14, 0], o={"n": 160, "spread": [0.5, 8, 6], "vel": [10, 0, 0], "g": 0, "life": 2, "size": 0.18, "color": "#e8f4ff"})], focus=[0, 13, 0], dist=22, height=2),
      ORB(0.3, -0.1, 0.2), EV(("move", "move", 1.4)), [CHIP("FLEXES, NEVER TEARS ✓", "tearing", "#2a9a4a")], [S("move", "slide_down", -10), S("tearing", "ding", -8)], amb={"name": "wind", "gain": -18}),
 shot(7, "On its stone pedestal, the shiny copper slowly turns sea-green",
      HARBOR([LB(LBF(straps=1), {"green": ["green", 0, 1]}, pos=[0, 0.8, 0])], focus=[0, 10, 0], dist=34, height=4), PUSH(0.5, 1.0, 0.9), EV(("green", "green", 2.4)),
      [CHIP("STONE PEDESTAL", "pedestal", "#8a7a5a"), CHIP("GREEN = PROTECTION", "green", "#2a9a7a", y=0.22)], [S("pedestal", "impact", -8), S("green", "shimmer", -8)], amb=WIND),
 shot(8, "Close on the raised torch blazing against the sky",
      HARBOR([LB(LBF(straps=1, green=1), pos=[0, 0.8, 0])], focus=[1.4, 20, 0.2], dist=9, height=0), {"type": "orbit", "a": 0.4, "from": -0.2, "to": 0.3}, EV(),
      [CHIP("TORCH HELD HIGH", "torch", "#d08a00")], [S("torch", "whoosh", -10), S("ship", "car_horn", -16)], amb=WIND),
 shot(9, "Golden hour: the green statue on its island with the city skyline behind",
      HARBOR([LB(LBF(straps=1, green=1), pos=[0, 0.8, 0])], time="golden", focus=[0, 12, 0], dist=48, height=6), FIN, EV(), *END("STATUE OF LIBERTY", "Liberty", "#2a9a7a"), amb=WIND, inn=FADE),
])

# ======================= LEANING TOWER OF PISA =======================
def FIELD(extra=(), time="day", **k):
    return {"time": time, **(BLUESKY if time == "day" else {}), "terrain": False, "props": [P("tree", rep={"n": 8, "area": [30, 4]}, at=[0, -6], y=0.15, seed=4, s=0.9), P("house", pos=[-14, 0.15, -6], ry=0, s=0.9)] + list(extra),
            "focus": [0, 7, 0], "dist": 34, "height": 2, **k}
PI = K("pisa", {"floors": 0, "tilt": 0, "bend": 0, "cables": 0, "lead": 0, "drill": 0})
PLANS["eng-pisa"] = plan(MUSIC("playful", "mystery", "tension", "triumph"),
 ["bell", "soft", "wet", "three", "lean", "hundred", "firmer", "bent", "tilting", "Centuries", "four", "fall", "cables", "lead", "drill", "soil", "back", "half", "Safe", "leaning", "Pisa"], [
 shot(0, "Cut-away ground: soft wet soil layers under a green field by a river",
      FIELD([PI(), BOX([40, 0.1, 6], "#2a8ac0", pos=[0, 0.2, -12])], focus=[0, 1, 0], dist=26, height=2), PUSH(0.15), EV(),
      [CHIP("BELL TOWER", "bell", "#2a6aff"), CHIP("SOFT, WET GROUND", "soft", "#8a5a2a", y=0.22)], [S("bell", "ding", -10), S("soft", "gulp", -10)], amb=WIND),
 shot(1, "Three marble floors go up, then the whole tower starts to tip",
      FIELD([PI(active={"floors": ["After", 0, 0.375], "tilt": ["lean", 0, 0.8]})], focus=[0, 3, 0], dist=20, height=1.5), PUSH(0.1, 1.0, 0.92), EV(("After", "After", 1.6), ("lean", "lean", 1.2)),
      [CHIP("3 FLOORS", "three", "#2a6aff"), STAMP("LEANING!", "lean", "#ff5a3a")], [S("floors", "slide_up", -8), S("lean", "slide_down", -6)], amb=WIND),
 shot(2, "Time-lapse: the unfinished tower waits while the soil slowly firms up",
      FIELD([PI({"floors": 0.375, "tilt": 0.8})], focus=[0, 2, 0], dist=20, height=1.5), ORB(0.2, -0.2, 0.2), EV(),
      [CHIP("WAIT ~100 YEARS", "hundred", "#5a5a6a"), CHIP("SOIL GETS FIRMER", "firmer", "#2a9a4a", y=0.22)], [S("stops", "record_scratch", -12), S("hundred", "clock", -10), S("firmer", "ding", -10)], amb=WIND),
 shot(3, "Work resumes: new floors are added with a slight bend back the other way",
      FIELD([PI({"tilt": 0.8}, {"floors": ["start", 0.375, 1], "bend": ["bent", 0, 1]})], focus=[0, 7, 0], dist=30, height=2), PUSH(0.1), EV(("start", "start", 2.6), ("bent", "bent", 1.2)),
      [CHIP("BENT BACK", "bent", "#2a6aff")], [S("start", "slide_up", -8), S("bent", "swish", -8)], amb=WIND),
 shot(4, "Year after year the tower tilts further",
      FIELD([PI({"floors": 1, "bend": 1}, {"tilt": ["tilting", 0.8, 3.0]})], focus=[0, 7, 0], dist=30, height=2), PUSH(0.0), EV(("tilting", "tilting", 2.4)),
      [CHIP("STILL TILTING", "tilting", "#d08a00")], [S("tilting", "slide_down", -8)], amb=WIND),
 shot(5, "Centuries later the top hangs far out over the base, on the brink of toppling",
      FIELD([PI({"floors": 1, "bend": 1}, {"tilt": ["Centuries", 3.0, 5.5]}), P("arrow", pos=[-4.2, 17.8, 3], rz=1.5708, o={"len": 3.2, "color": "#ff5a3a", "r": 0.14}, show="four", pop=True)], focus=[0, 8, 0], dist=30, height=2),
      PUSH(0.0, 1.0, 0.9, shake=[{"at": "fall", "amp": 0.3, "dur": 0.8}]), EV(("Centuries", "Centuries", 2.0), ("four", "four", 0.6)), [CHIP("4+ M OVER", "four", "#d0302a"), STAMP("ABOUT TO FALL!", "fall", "#ff5a3a")], [S("Centuries", "clock", -12), S("fall", "dun_dun", -6)], amb=WIND),
 shot(6, "Steel cables pull back from the high side; lead weights stack at its foot",
      FIELD([PI({"floors": 1, "bend": 1, "tilt": 5.5}, {"cables": ["cables", 0, 1], "lead": ["lead", 0, 1]})], focus=[2, 6, 0], dist=34, height=4), ORB(0.4, 0, 0.3), EV(("cables", "cables", 1.2), ("lead", "lead", 1.6)),
      [CHIP("STEEL CABLES", "cables", "#3a3a40"), CHIP("LEAD WEIGHTS", "lead", "#5a5e66", y=0.22)], [S("cables", "swish", -8), S("lead", "impact", -8)], amb=WIND),
 shot(7, "Drills slant under the high side and soil is carried out bit by bit",
      FIELD([PI({"floors": 1, "bend": 1, "tilt": 5.5, "cables": 1, "lead": 1}, {"drill": ["drill", 0, 1]})], focus=[3, 0, 0], dist=16, height=0.5), PUSH(0.0, 1.0, 0.92), EV(("drill", "drill", 0.6)),
      [CHIP("DRILL UNDER THE HIGH SIDE", "drill", "#d0a020"), CHIP("A LITTLE SOIL AT A TIME", "soil", "#8a5a2a", y=0.22)], [S("drill", "buzz", -8), S("soil", "gulp", -10)], amb=WIND, inn={"type": "zoom"}),
 shot(8, "The tower slowly settles back, still clearly leaning, but safe",
      FIELD([PI({"floors": 1, "bend": 1, "cables": 1, "lead": 1, "drill": 1}, {"tilt": ["back", 5.5, 4.0]})], focus=[0, 7, 0], dist=30, height=2), PUSH(0.15, 1.0, 0.92), EV(("back", "back", 2.4)),
      [CHIP("−45 CM", "half", "#2a9a4a"), CHIP("SAFE ✓  STILL LEANING", "Safe", "#2a6aff", y=0.22)], [S("back", "slide_down", -8), S("Safe", "ding", -8), S("leaning", "boing", -12)], amb=WIND),
 shot(9, "Golden hour: the leaning white tower on its green lawn",
      FIELD([PI({"floors": 1, "bend": 1, "tilt": 4.0})], time="golden", focus=[0, 8, 0], dist=34, height=4), FIN, EV(), *END("LEANING TOWER OF PISA", "Pisa"), amb=WIND, inn=FADE),
])

# ======================= FALKIRK WHEEL =======================
def CANAL(extra=(), time="day", **k):
    return {"time": time, **(BLUESKY if time == "day" else {}), "hills": 30, "flat": 120, "groundY": -0.6, "ground": GREEN, "groundSize": 240,
            "props": [P("tree", rep={"n": 16, "area": [60, 20]}, at=[-10, -24], seed=4, s=1.0)] + list(extra), "focus": [6, 9, 0], "dist": 50, "height": 4, **k}
FK = K("falkirk", {"arms": 0, "tanks": 0, "boats": 0, "turn": 0, "aq": 1, "basin": 1, "glow": 0})
FKF = lambda **kw: {"arms": 1, "tanks": 1, "boats": 1, **kw}
PLANS["eng-falkirk"] = plan(MUSIC("playful", "wonder", "tension", "triumph"),
 ["canals", "higher", "eleven", "day", "new", "arms", "axe", "axle", "tank", "boats", "bottom", "top", "clever", "weight", "same", "balanced", "kettles", "level", "swap", "Falkirk"], [
 shot(0, "Two canals: a high aqueduct ending in mid-air above a low basin",
      CANAL([FK()], focus=[10, 8, 0], dist=50, height=6), PUSH(0.3), EV(),
      [CHIP("2 CANALS", "canals", "#2a8ad8"), CHIP("24 M HIGHER", "higher", "#d0302a", y=0.22)], [S("canals", "whoosh", -10), S("higher", "slide_up", -8)], amb=WIND),
 shot(1, "A long staircase of locks, a boat inching up step by step",
      CANAL([P("locks", pos=[-16, 0, 0], call={"prog": ["staircase", 0, 3.4]})], focus=[0, 3, 0], dist=34, height=10), PUSH(0.5), EV(("staircase", "staircase", 4.0)),
      [CHIP("11 LOCKS", "eleven", "#5a5a6a"), CHIP("ALMOST A WHOLE DAY", "day", "#d0302a", y=0.22)], [S("staircase", "blip", -8), S("day", "clock", -10)], amb=WIND),
 shot(2, "Back at the gap between the canals; an idea sparks",
      CANAL([FK()], focus=[4, 8, 0], dist=34, height=4), ORB(0.15, -0.1, 0.2), EV(), [STAMP("SOMETHING NEW!", "new", "#ffd23f")], [S("new", "idea", -6)], amb=WIND),
 shot(3, "Two giant curved steel arms rise on a single huge axle",
      CANAL([FK(active={"arms": ["arms", 0, 1]})], focus=[3, 10, 0], dist=46, height=4), ORB(0.15, -0.1, 0.25), EV(("arms", "arms", 2.0)),
      [CHIP("2 ARMS", "arms", "#2a6aff"), CHIP("ONE AXLE", "axle", "#5a5a6a", y=0.22)], [S("arms", "slide_up", -8), S("axle", "impact", -8)], amb=WIND),
 shot(4, "Water tanks pop on at both ends of the arms",
      CANAL([FK({"arms": 1}, {"tanks": ["tank", 0, 1]})], focus=[3, 10, 0], dist=44, height=4), ORB(0.25, 0.1, -0.1), EV(("tank", "tank", 0.8)),
      [CHIP("WATER TANKS", "tank", "#2a8ad8")], [S("tank", "pop", -6)], amb=WIND),
 shot(5, "One boat sails into the bottom tank as another sails into the top",
      CANAL([FK({"arms": 1, "tanks": 1}, {"boats": ["boat", 0, 1]})], focus=[3, 10, 0], dist=44, height=4), PUSH(0.2), EV(("boat", "boat", 3.0)),
      [CHIP("BOTTOM ⬇", "bottom", "#2a9a4a"), CHIP("TOP ⬆", "top", "#d0302a", y=0.22)], [S("boat", "swish", -8), S("top", "car_horn", -16)], amb=WIND),
 shot(6, "Close on a tank: the water glows; balance scales show both tanks weigh the same",
      CANAL([FK(FKF(), {"glow": ["clever", 0, 1]})], focus=[0, 19, 0], dist=16, height=5), PUSH(0.6, 1.0, 0.9), EV(("clever", "clever", 0.8)),
      [CHIP("BOAT PUSHES OUT ITS OWN WEIGHT", "weight", "#2a8ad8"), CHIP("⚖ ALWAYS THE SAME", "same", "#2a9a4a", y=0.22)], [S("clever", "idea", -8), S("weight", "gulp", -10), S("same", "ding", -8)], amb=WIND, inn={"type": "zoom"}),
 shot(7, "Perfectly balanced, the wheel starts to turn",
      CANAL([FK(FKF(), {"turn": ["turns", 0, 0.5]})], focus=[3, 10, 0], dist=46, height=4), ORB(0.2, -0.15, 0.2), EV(("turns", "turns", 3.6)),
      [CHIP("BALANCED", "balanced", "#2a9a4a"), CHIP("≈ A FEW KETTLES OF POWER", "kettles", "#d08a00", y=0.22)], [S("balanced", "blip", -8), S("turns", "hum", -8), S("kettles", "whistle", -10)], amb=WIND),
 shot(8, "The wheel completes its half-turn; tanks stay level and the boats swap places",
      CANAL([FK(FKF(), {"turn": ["Gears", 0.5, 1]})], focus=[4, 9, 0], dist=48, height=5), PUSH(0.2), EV(("Gears", "Gears", 4.0)),
      [CHIP("TANKS STAY LEVEL", "level", "#2a6aff"), STAMP("SWAP!", "swap", "#ffd23f")], [S("Gears", "hum", -8), S("swap", "ding", -6)], amb=WIND),
 shot(9, "Golden hour: the elegant wheel between the two canals",
      CANAL([FK(FKF(turn=1))], time="golden", focus=[8, 9, 0], dist=52, height=6), FIN, EV(), *END("FALKIRK WHEEL", "Falkirk", "#2a6aff"), amb=WIND, inn=FADE),
])

# ======================= SYDNEY OPERA HOUSE =======================
def BAYO(extra=(), time="day", **k):
    return {"time": time, **(BLUESKY if time == "day" else {}), "water": "#1a7ab0", "amp": 0.3, "hills": 20, "flat": 120, "groundY": -3,
            "city": {"blocks": 9, "spacing": 8, "height": 30, "lit": 0.5}, "cityAt": [-30, 0, -90],
            "props": list(extra), "focus": [0, 6, 0], "dist": 34, "height": 8, **k}
OP = K("opera", {"podium": 1, "wire": 0, "sphere": 0, "slice": 0, "peel": 0, "ribs": 0, "tiles": 0, "glow": 0})
OPF = lambda **kw: {"ribs": 1, "tiles": 1, **kw}
PLANS["eng-opera"] = plan(MUSIC("wonder", "mystery", "playful", "triumph"),
 ["concert", "sails", "different", "Nobody", "years", "mold", "breakthrough", "ball", "sphere", "Slice", "curve", "repeating", "ribs", "fan", "tiles", "rain", "halls", "sunset", "Sydney"], [
 shot(0, "An empty stone podium on a harbour point with boats sailing by",
      BAYO([OP(o={"sphereAt": [0, 22, -6]}), P("boat", pos=[-10, 0.1, 22], ry=0, drive=[1.6, 0], wrap=90, s=1.4)], focus=[0, 3, 0], dist=36, height=8), PUSH(0.5), EV(),
      [CHIP("CONCERT HALL", "concert", "#2a6aff"), CHIP("ROOF LIKE SAILS ⛵", "sails", "#2a8ad8", y=0.22)], [S("concert", "ding", -10), S("sails", "whoosh", -10)], amb=WIND),
 shot(1, "Red wireframe sails, every one a different odd shape, hover over the podium",
      BAYO([OP({"wire": 1})], focus=[0, 6, 0], dist=36, height=8), ORB(0.5), EV(), [CHIP("EVERY SHELL DIFFERENT", "different", "#d0302a"), STAMP("??", "Nobody", "#ff5a3a")], [S("different", "blip", -8), S("Nobody", "dun_dun", -10)], amb=WIND),
 shot(2, "The wireframes linger as calendar years tick by",
      BAYO([OP({"wire": 1})], focus=[0, 5, 0], dist=30, height=4), PUSH(0.3, 1.0, 0.92), EV(), [CHIP("YEARS...", "years", "#5a5a6a"), CHIP("1 MOLD PER SHELL ✕", "mold", "#d0302a", y=0.22)], [S("years", "clock", -10), S("mold", "sad_trombone", -14)], amb=WIND),
 shot(3, "A giant glassy sphere appears over the harbour",
      BAYO([OP({"podium": 1}, {"sphere": ["What", 0, 1]}, o={"sphereAt": [0, 14, -4]})], focus=[0, 12, -4], dist=34, height=2), ORB(0.4), EV(("What", "What", 1.0)),
      [STAMP("IDEA!", "breakthrough", "#ffd23f"), CHIP("ONE BALL", "ball", "#2a8ad8", y=0.22)], [S("breakthrough", "idea", -6), S("ball", "pop", -6)], amb=WIND),
 shot(4, "Colourful slices peel off the sphere's surface, all sharing the same curve",
      BAYO([OP({"sphere": 1}, {"slice": ["Slice", 0, 1], "peel": ["curve", 0, 1]}, o={"sphereAt": [0, 14, -4]})], focus=[0, 14, -4], dist=26, height=1), ORB(0.6, 0, 0.5), EV(("Slice", "Slice", 1.6), ("curve", "curve", 1.4)),
      [CHIP("SLICE THE SPHERE", "Slice", "#d0a000"), CHIP("SAME CURVE ✓", "curve", "#2a9a4a", y=0.22)], [S("Slice", "swish", -6), S("curve", "ding", -8)], amb=WIND),
 shot(5, "The peeled slices hover around the sphere like identical building blocks",
      BAYO([OP({"sphere": 1, "slice": 1, "peel": 1}, o={"sphereAt": [0, 14, -4]})], focus=[0, 14, -4], dist=30, height=4), ORB(0.2, -0.3, 0.3), EV(),
      [CHIP("REPEATING PARTS", "repeating", "#2a6aff")], [S("repeating", "pop", -8), S("parts", "pop", -8)], amb=WIND),
 shot(6, "Concrete ribs rise one by one on the podium, fanning out into shell frames",
      BAYO([OP(active={"ribs": ["ribs", 0, 1]})], focus=[0, 5, 0], dist=34, height=8), ORB(0.6, 0, 0.3), EV(("ribs", "ribs", 4.0)),
      [CHIP("CONCRETE RIBS", "ribs", "#8a8478"), CHIP("LIKE A FAN", "fan", "#d08a00", y=0.22)], [S("ribs", "slide_up", -8), S("crane", "slide_down", -10), S("fan", "swish", -8)], amb=WIND),
 shot(7, "Gleaming white tiles sweep over the shells while rain washes them clean",
      BAYO([OP({"ribs": 1}, {"tiles": ["tiles", 0, 1]})], rain=True, focus=[0, 6, 0], dist=30, height=6), PUSH(0.7), EV(("tiles", "tiles", 2.0)),
      [CHIP("1,000,000+ TILES", "tiles", "#d0a000"), CHIP("SELF-CLEANING IN RAIN", "rain", "#2a8ad8", y=0.22)], [S("tiles", "shimmer", -8), S("rain", "rain", -10)], amb={"name": "rain", "gain": -20}),
 shot(8, "Sunset: the sails glow warm over the water",
      BAYO([OP(OPF(), {"glow": ["sunset", 0, 1]})], time="dusk", focus=[0, 6, 0], dist=40, height=4), ORB(0.4, 0.3, 0.0), EV(("sunset", "sunset", 1.2)),
      [CHIP("2 GREAT HALLS", "halls", "#5a5a6a")], [S("halls", "ding", -10), S("sunset", "shimmer", -8)], amb=WIND),
 shot(9, "Golden hour: the sail-roofed concert hall on its harbour point",
      BAYO([OP(OPF(glow=0.6)), P("boat", pos=[-10, 0.1, 20], ry=0, drive=[1.4, 0], wrap=90, s=1.4)], time="golden", focus=[0, 6, 0], dist=48, height=8), FIN, EV(), *END("SYDNEY OPERA HOUSE", "Sydney"), amb=WIND, inn=FADE),
])

# ======================= GOTHIC CATHEDRAL =======================
def TOWN(extra=(), time="day", **k):
    return {"time": time, **(BLUESKY if time == "day" else {}), "hills": 30, "flat": 120, "groundY": -0.6, "ground": "#8a9a6a", "groundSize": 240,
            "props": [P("house", rep={"n": 14, "area": [80, 20]}, at=[0, 26], ry=3.1416, seed=3, s=1.2), P("house", rep={"n": 10, "area": [80, 14]}, at=[0, -28], ry=0, seed=6, s=1.2), P("tree", rep={"n": 10, "area": [80, 60]}, at=[0, 0], seed=2)] + list(extra),
            "focus": [0, 7, 0], "dist": 44, "height": 10, **k}
CT = K("cathedral", {"walls": 0, "roof": 0, "push": 0, "arches": 0, "vault": 0, "butt": 0, "windows": 0, "towers": 0, "arrows": 0, "light": 0})
CTF = lambda **kw: {"walls": 1, "roof": 1, "arches": 1, "vault": 1, "butt": 1, "windows": 1, "towers": 1, **kw}
PLANS["eng-cathedral"] = plan(MUSIC("mystery", "tension", "wonder", "triumph"),
 ["taller", "light", "walls", "windows", "weaker", "roof", "outward", "fall", "pointed", "less", "ribs", "pillars", "still", "arms", "back", "Flying", "stained-glass", "floods", "color", "towers", "Gothic", "Notre-Dame"], [
 shot(0, "A medieval town square with an empty plot in the middle",
      TOWN([CT()], focus=[0, 4, 0], dist=40, height=12), PUSH(0.6), EV(),
      [CHIP("TALLER THAN EVERYTHING", "taller", "#2a6aff"), CHIP("FULL OF LIGHT ☀", "light", "#d0a000", y=0.22)], [S("taller", "riser", -10), S("light", "shimmer", -8)], amb=WIND),
 shot(1, "Tall stone walls rise with pillars; they are thick and nearly windowless",
      TOWN([CT(active={"walls": ["walls", 0, 1]})], focus=[0, 6, 0], dist=34, height=6), ORB(0.6), EV(("walls", "walls", 1.6)),
      [CHIP("STONE WALLS", "walls", "#8a7a5a"), CHIP("BIG WINDOWS = WEAKER", "weaker", "#d0302a", y=0.22)], [S("walls", "slide_up", -8), S("weaker", "dun_dun", -10)], amb=WIND),
 shot(2, "A heavy roof lands; red arrows show it shoving the wall tops outward as they lean",
      TOWN([CT({"walls": 1, "roof": 1, "arrows": 1}, {"push": ["outward", 0, 1]})], focus=[0, 8, 0], dist=40, height=6), {"type": "push", "a": 1.5708, "from": 1.0, "to": 0.92, "shake": [{"at": "fall", "amp": 0.3, "dur": 0.8}]}, EV(("outward", "outward", 1.6)),
      [CHIP("ROOF PUSHES OUT", "outward", "#d0302a"), STAMP("FALLING!", "fall", "#ff5a3a")], [S("roof", "impact", -6), S("outward", "slide_down", -6), S("fall", "dun_dun", -8)], amb=WIND),
 shot(3, "Pointed arches outline every bay of the walls",
      TOWN([CT({"walls": 1, "roof": 1}, {"arches": ["pointed", 0, 1]})], focus=[0, 7, 4], dist=22, height=2), ORB(0.4, -0.1, 0.2), EV(("pointed", "pointed", 0.8)),
      [CHIP("POINTED ARCHES", "pointed", "#2a6aff"), CHIP("PUSH DOWN, NOT OUT", "less", "#2a9a4a", y=0.22)], [S("pointed", "pop", -8), S("less", "ding", -8)], amb=WIND),
 shot(4, "Roof lifted away: stone ribs criss-cross the ceiling and run down into the pillars",
      TOWN([CT({"walls": 1, "arches": 1}, {"vault": ["ribs", 0, 1]})], focus=[0, 8, 0], dist=22, height=16), ORB(0.5, 0, 0.4), EV(("ribs", "ribs", 2.4)),
      [CHIP("RIB VAULT", "ribs", "#d08a00"), CHIP("WEIGHT → PILLARS", "pillars", "#2a6aff", y=0.22)], [S("ribs", "slide_up", -8), S("pillars", "impact", -8)], amb=WIND),
 shot(5, "With the roof back on, arrows still push the walls outward",
      TOWN([CT({"walls": 1, "roof": 1, "arches": 1, "vault": 1, "arrows": 1}, {"push": ["still", 0, 0.6]})], focus=[0, 8, 0], dist=40, height=6), {"type": "push", "a": 1.5708, "from": 1.0, "to": 0.92}, EV(("still", "still", 1.0)),
      [CHIP("STILL PUSHED OUT", "still", "#d0302a")], [S("still", "slide_down", -8)], amb=WIND),
 shot(6, "Flying buttresses spring up outside, stone arms bracing the walls back in",
      TOWN([CT({"walls": 1, "roof": 1, "arches": 1, "vault": 1}, {"butt": ["arms", 0, 1]})], focus=[0, 6, 0], dist=34, height=10), ORB(0.7, 0, 0.3), EV(("arms", "arms", 2.0)),
      [CHIP("STONE ARMS PUSH BACK", "back", "#2a9a4a"), STAMP("FLYING BUTTRESSES", "Flying", "#ffd23f", size=84)], [S("arms", "slide_up", -8), S("back", "impact", -8), S("Flying", "whoosh", -8)], amb=WIND),
 shot(7, "The stone panels become giant stained-glass windows",
      TOWN([CT({"walls": 1, "roof": 1, "arches": 1, "vault": 1, "butt": 1}, {"windows": ["stained-glass", 0, 1]})], focus=[0, 6, 2], dist=24, height=2), PUSH(0.5), EV(("stained-glass", "stained-glass", 0.6)),
      [CHIP("WALLS FREE OF WEIGHT", "weight", "#5a5a6a"), CHIP("STAINED GLASS", "stained-glass", "#8a3ad0", y=0.22)], [S("weight", "blip", -8), S("stained-glass", "shimmer", -6)], amb=WIND),
 shot(8, "Coloured light glows in the windows; two tall towers rise at the front",
      TOWN([CT({"walls": 1, "roof": 1, "arches": 1, "vault": 1, "butt": 1, "windows": 1}, {"light": ["floods", 0, 1], "towers": ["towers", 0, 1]})], time="dusk", focus=[-6, 8, 0], dist=38, height=4), ORB(-0.9, 0, -0.3), EV(("floods", "floods", 1.2), ("towers", "towers", 1.6)),
      [CHIP("LIGHT IN EVERY COLOR", "color", "#d0302a"), CHIP("2 FRONT TOWERS", "towers", "#8a7a5a", y=0.22)], [S("floods", "shimmer", -8), S("towers", "slide_up", -8)], amb=WIND),
 shot(9, "Golden hour: the finished cathedral towering over the town",
      TOWN([CT(CTF(light=0.6))], time="golden", focus=[0, 8, 0], dist=52, height=8), {"type": "pull", "a": -0.8, "from": 0.85, "to": 1.0}, EV(),
      [CHIP("GOTHIC CATHEDRAL", "Gothic", "#d0a000"), CHIP("LIKE NOTRE-DAME", "Notre-Dame", "#2a6aff", y=0.22)], [S("congratulations", "applause", -12), S("Gothic", "stinger", -8)], amb=WIND, inn=FADE),
])

# ======================= COLOSSEUM =======================
def ROME(extra=(), time="day", **k):
    return {"time": time, **(BLUESKY if time == "day" else {}), "hills": 30, "flat": 120, "groundY": -0.6, "ground": "#b8a878", "groundSize": 240,
            "props": [P("pine", rep={"n": 14, "area": [90, 90]}, at=[0, 0], seed=4, s=1.0)] + list(extra), "focus": [0, 4, 0], "dist": 50, "height": 18, **k}
CO = K("colosseum", {"tier1": 0, "tier2": 0, "tier3": 0, "inner": 0, "seats": 0, "gates": 0, "hypo": 0, "lifts": 0, "vel": 0, "demo": 0, "attic": 1})
COF = lambda **kw: {"tier1": 1, "tier2": 1, "tier3": 1, "inner": 1, "seats": 1, **kw}
PLANS["eng-colosseum"] = plan(MUSIC("wonder", "playful", "tension", "triumph"),
 ["fifty", "thousand", "steel", "arches", "weight", "ground", "stack", "three", "top", "concrete", "seats", "see", "Eighty", "minutes", "tunnels", "lifts", "animals", "cloth", "sailors", "standing", "Colosseum"], [
 shot(0, "An open plain of an ancient city; a crowd waits at an empty building site",
      ROME([CO(), P("person", rep={"n": 20, "area": [30, 8]}, at=[0, 24], ry=3.1416, seed=3, s=0.7)], focus=[0, 2, 10], dist=36, height=8), PUSH(0.4), EV(),
      [CHIP("50,000 PEOPLE", "thousand", "#2a6aff"), CHIP("NO STEEL", "steel", "#d0302a", y=0.22)], [S("fifty", "murmur", -12), S("steel", "dun_dun", -10)], amb=WIND),
 shot(1, "A single stone arch; glowing dots flow around its curve and down into the ground",
      ROME([CO({"demo": 1}, o={"demoAt": [0, 0, 26]})], focus=[0, 3.5, 26], dist=12, height=1), ORB(0.5, -0.1, 0.2), EV(),
      [CHIP("ARCH", "arches", "#d08a00"), CHIP("WEIGHT → GROUND", "ground", "#2a9a4a", y=0.22)], [S("arches", "pop", -8), S("ground", "impact", -8)], amb=WIND, inn={"type": "zoom"}),
 shot(2, "Rings of arches stack up: one tier, two, three",
      ROME([CO(active={"tier1": ["stack", 0, 1], "tier2": ["three", 0, 1], "tier3": ["top", 0, 1]})], focus=[0, 5, 0], dist=44, height=12), ORB(0.6, 0, 0.35), EV(("stack", "stack", 1.4), ("three", "three", 1.4), ("top", "top", 1.2)),
      [CHIP("RINGS OF ARCHES", "stack", "#d08a00"), CHIP("3 FLOORS", "three", "#2a6aff", y=0.22)], [S("stack", "slide_up", -8), S("three", "slide_up", -8), S("top", "impact", -8)], amb=WIND),
 shot(3, "Inside the ring, radial concrete walls fill in toward the arena",
      ROME([CO({"tier1": 1, "tier2": 1, "tier3": 1}, {"inner": ["concrete", 0, 1]})], focus=[0, 3, 0], dist=36, height=26), ORB(0.3, 0, 0.3), EV(("concrete", "concrete", 2.0)),
      [CHIP("SECRET WEAPON", "secret", "#5a5a6a"), CHIP("ROMAN CONCRETE", "concrete", "#8a7a62", y=0.22)], [S("secret", "dun_dun", -10), S("concrete", "slide_up", -8)], amb=WIND),
 shot(4, "Tiered seating slopes down toward the oval arena",
      ROME([CO({"tier1": 1, "tier2": 1, "tier3": 1, "inner": 1}, {"seats": ["seats", 0, 1]})], focus=[0, 3, 0], dist=34, height=22), ORB(0.6, 0, 0.3), EV(("seats", "seats", 1.6)),
      [CHIP("SLOPING SEATS", "seats", "#d08a00"), CHIP("EVERYONE CAN SEE", "see", "#2a9a4a", y=0.22)], [S("seats", "slide_up", -8), S("see", "ding", -8)], amb=WIND),
 shot(5, "Ground-floor archways light up all around: dozens of numbered entrances",
      ROME([CO(COF(), {"gates": ["Eighty", 0, 1]}), P("person", rep={"n": 26, "area": [44, 36]}, at=[0, 0], y=0, seed=8, s=0.6, show="minutes", rnd=True)], focus=[0, 2, 0], dist=40, height=10), ORB(0.4, 0, 0.3), EV(("Eighty", "Eighty", 1.0), ("minutes", "minutes", 1.0)),
      [CHIP("80 ENTRANCES", "Eighty", "#d0a000"), CHIP("EMPTY IN MINUTES", "minutes", "#2a9a4a", y=0.22)], [S("out", "murmur", -12), S("Eighty", "pop", -6), S("minutes", "ding", -8)], amb=WIND),
 shot(6, "The arena floor vanishes to reveal a maze of tunnels; rope lifts rise toward the arena",
      ROME([CO(COF(), {"hypo": ["tunnels", 0, 1], "lifts": 1})], focus=[0, -1, 0], dist=8, height=16), ORB(0.4, 0, 0.3), EV(("tunnels", "tunnels", 0.6)),
      [CHIP("TUNNELS UNDER THE FLOOR", "tunnels", "#5a5a6a"), CHIP("ROPE LIFTS", "lifts", "#8a5a2a", y=0.22)], [S("tunnels", "slide_down", -8), S("lifts", "slide_down", -8), S("animals", "dun_dun", -10)], amb=WIND),
 shot(7, "A huge cloth awning stretches in from the top ring over the seats",
      ROME([CO(COF(), {"vel": ["cloth", 0, 1]})], focus=[0, 6, 0], dist=40, height=20), ORB(0.3, 0, 0.3), EV(("cloth", "cloth", 2.4)),
      [CHIP("CLOTH ROOF", "cloth", "#d08a00"), CHIP("PULLED BY SAILORS", "sailors", "#2a6aff", y=0.22)], [S("cloth", "swish", -6), S("sailors", "slide_down", -8)], amb=WIND),
 shot(8, "Time sweeps: the great oval still stands under a moving sky",
      ROME([CO(COF())], time="dusk", focus=[0, 5, 0], dist=48, height=10), {"type": "orbit", "a": 0.2, "from": -0.4, "to": 0.4}, EV(),
      [CHIP("~2,000 YEARS LATER", "Almost", "#5a5a6a"), CHIP("STILL STANDING", "standing", "#2a9a4a", y=0.22)], [S("Almost", "clock", -10), S("standing", "impact", -8)], amb=WIND),
 shot(9, "Golden hour: the three-tiered amphitheatre glowing warm",
      ROME([CO(COF())], time="golden", focus=[0, 5, 0], dist=50, height=10), FIN, EV(), *END("COLOSSEUM", "Colosseum"), amb=WIND, inn=FADE),
])

# ======================= SPACE STATION =======================
def ORBIT(extra=(), **k):
    return {"r": 40, "sunDir": [0.7, 0.45, 0.8], "phase": k.pop("phase", 2.2), "props": list(extra), "focus": [0, 46, 0], "dist": 30, "height": 4, **k}
ST = lambda done=None, active=None, **k: KIT("iss", {**{"m1": 0, "dock": 0, "more": 0, "truss": 0, "solar": 0, "rads": 0, "heat": 0, "lights": 0}, **(done or {})}, active, **{"pos": [0, 46, 0], **k})
STF = {"m1": 1, "dock": 1, "more": 1, "truss": 1, "solar": 1, "rads": 1}
def sp(*a, **k):
    s = shot(*a, **k); s["world"] = "space"; return s
PLANS["eng-iss"] = plan(MUSIC("mystery", "wonder", "playful", "triumph"),
 ["house", "four", "pieces", "rocket", "sixteen", "docks", "slowly", "Astronauts", "hand", "power", "solar", "football", "boiling", "freezing", "radiators", "ten", "tons", "floating", "sunrises", "International"], [
 sp(0, "Earth glowing below the black sky; an empty orbit where a house will be built",
    ORBIT([ST()], focus=[0, 44, 0], dist=34, height=2), {"type": "push", "a": 0.3, "from": 1.05, "to": 0.92}, EV(),
    [CHIP("A HOUSE IN SPACE?", "house", "#2a6aff"), CHIP("400 KM UP", "four", "#d0a000", y=0.22)], [S("house", "shimmer", -10), S("four", "riser", -10)]),
 sp(1, "The station's parts float apart like a kit, waiting to be joined",
    ORBIT([ST({"m1": 1, "dock": 0.5}, {"more": ["pieces", 0, 1]})], focus=[0, 46, -2], dist=30, height=6), ORB(0.6, 0, 0.3), EV(("pieces", "pieces", 1.4)),
    [CHIP("TOO BIG FOR ONE ROCKET", "big", "#d0302a"), CHIP("BUILD IT IN PIECES", "pieces", "#2a9a4a", y=0.22)], [S("big", "dun_dun", -10), S("pieces", "pop", -8)]),
 shot(2, "A rocket blasts off from the launch pad carrying the first module",
      {"time": "day", **BLUESKY, "hills": 20, "flat": 120, "groundY": -0.6, "ground": "#8a8a7a", "groundSize": 200, "props": [P("rocketup", pos=[0, 0, 0], call={"lift": ["rocket", 0, 0.5]}), BOX([6, 1, 6], "#5a5a60", pos=[0, -0.4, 0]), P("smoke", pos=[0, 0, 0], o={"n": 200})], "focus": [0, 8, 0], "dist": 34, "height": 2},
      {"type": "crane", "a": 0.5, "from": 2, "to": 12}, EV(("rocket", "rocket", 3.0)), [CHIP("FIRST MODULE", "module", "#2a6aff"), CHIP("16 ORBITS A DAY", "sixteen", "#d0a000", y=0.22)], [S("rocket", "thunder", -4), S("sixteen", "whoosh", -10)]),
 sp(3, "Close: a second module glides in and docks onto the first, very slowly",
    ORBIT([ST({"m1": 1}, {"dock": ["docks", 0, 1]})], focus=[0, 46, -2], dist=12, height=2), {"type": "push", "a": 0.9, "from": 1.0, "to": 0.92}, EV(("docks", "docks", 3.0)),
    [CHIP("DOCKING...", "docks", "#2a6aff"), CHIP("VERY SLOWLY", "slowly", "#5a5a6a", y=0.22)], [S("docks", "hum", -10), S("slowly", "tick", -8)]),
 sp(4, "A spacewalking astronaut floats beside the modules, connecting cables by hand",
    ORBIT([ST({"m1": 1, "dock": 1, "more": 0.3}), P("astronaut", pos=[1.6, 46.9, -1.8], rz=0.4, s=0.45, bob=0.08)], focus=[1, 46.5, -1.6], dist=7, height=1), ORB(0.9, -0.1, 0.25), EV(),
    [CHIP("SPACEWALK", "Astronauts", "#2a6aff"), CHIP("BY HAND", "hand", "#d08a00", y=0.22)], [S("Astronauts", "hum", -8), S("hand", "tick", -8)], inn={"type": "zoom"}),
 sp(5, "The long truss extends and giant solar wings unfold from its ends",
    ORBIT([ST({"m1": 1, "dock": 1, "more": 0.6}, {"truss": ["power", 0, 1], "solar": ["unfold", 0, 1]})], focus=[0, 47, -3], dist=36, height=8), ORB(0.5, 0, 0.3), EV(("power", "power", 1.0), ("unfold", "unfold", 2.4)),
    [CHIP("SOLAR WINGS", "solar", "#2a4a9a"), CHIP("AS WIDE AS A FOOTBALL FIELD", "football", "#2a9a4a", y=0.22)], [S("power", "powerup", -8), S("unfold", "slide_up", -8)]),
 sp(6, "Glowing orange heat streams away from white radiator panels into space",
    ORBIT([ST({**STF, "more": 0.7}, {"heat": ["radiators", 0, 1]})], focus=[0, 46.5, -2], dist=20, height=-3), ORB(0.3, 0, 0.3), EV(("radiators", "radiators", 1.0)),
    [CHIP("+120°C / −150°C", "boiling", "#d0302a"), CHIP("RADIATORS DUMP HEAT", "radiators", "#ff8a3a", y=0.22)], [S("boiling", "whoosh", -10), S("freezing", "freeze", -10), S("radiators", "hum", -8)]),
 sp(7, "Module after module snaps on until the station is complete",
    ORBIT([ST({**STF, "more": 0.4}, {"more": ["Piece", 0.4, 1]})], focus=[0, 46.5, -3], dist=40, height=10), ORB(0.6, 0, 0.4), EV(("Piece", "Piece", 3.0)),
    [CHIP("10+ YEARS", "ten", "#5a5a6a"), CHIP("400+ TONS", "tons", "#d0a000", y=0.22)], [S("Piece", "pop", -8), S("tons", "impact", -8)]),
 sp(8, "Windows glow as the station sweeps over the sunrise line of the Earth",
    ORBIT([ST({**STF, "lights": 1})], phase=1.2, focus=[0, 45, 0], dist=34, height=3), {"type": "orbit", "a": 0.2, "from": -0.2, "to": 0.3}, EV(),
    [CHIP("PEOPLE LIVE HERE", "live", "#2a6aff"), CHIP("16 SUNRISES A DAY", "sunrises", "#d0a000", y=0.22)], [S("floating", "shimmer", -8), S("sunrises", "ding", -8)]),
 sp(9, "The finished station gleaming above the blue planet",
    ORBIT([ST({**STF, "lights": 1})], focus=[0, 45, -3], dist=44, height=6), FIN, EV(), *END("INTERNATIONAL SPACE STATION", "International", "#2a6aff"), inn=FADE),
])

# ======================= MILLAU VIADUCT =======================
def GORGE(extra=(), time="day", **k):
    return {"time": time, **(BLUESKY if time == "day" else {}), "hills": 50, "flat": 110, "groundY": -2, "terrain": True,
            "props": [BOX([6, 0.1, 40], "#2a8ac0", pos=[4, 0.05, 0]), P("tree", rep={"n": 18, "area": [40, 36]}, at=[0, 0], seed=3, s=0.8),
                      P("tree", rep={"n": 14, "area": [24, 36]}, at=[-38, 0], y=14.2, seed=5), P("tree", rep={"n": 14, "area": [24, 36]}, at=[38, 0], y=14.2, seed=6)] + list(extra),
            "focus": [0, 9, 0], "dist": 60, "height": 10, **k}
MI = K("millau", {"piers": 0, "temps": 0, "launch": 0, "jacks": 0, "masts": 0, "cables": 0, "screens": 0, "cars": 0})
MIF = lambda **kw: {"piers": 1, "launch": 1, "masts": 1, "cables": 1, "screens": 1, "cars": 1, **kw}
PLANS["eng-millau"] = plan(MUSIC("wonder", "tension", "playful", "triumph"),
 ["highway", "valley", "kilometers", "traffic", "straight", "seven", "Eiffel", "lift", "push", "jacks", "sixty", "temporary", "meet", "mast", "harp", "screens", "seventy", "Millau"], [
 shot(0, "A deep green valley with a river; a highway ends at the cliff edge on each side",
      GORGE([MI()], focus=[0, 7, 0], dist=64, height=14), PUSH(0.4), EV(), [CHIP("HIGHWAY ACROSS?", "highway", "#2a6aff"), CHIP("2+ KM WIDE", "kilometers", "#d0302a", y=0.22)], [S("highway", "whoosh", -10), S("valley", "whoosh", -10)], amb=WIND),
 shot(1, "Cars crawl in a traffic jam along the valley floor",
      GORGE([MI(), BOX([4, 0.06, 60], "#3a3c40", pos=[-6, 0.06, 0]), P("car", row={"n": 9, "dz": 2.4}, pos=[-6, 0.1, 0], ry=0, s=0.6, seed=2)], focus=[-6, 1, 0], dist=20, height=6), PUSH(0.6), EV(),
      [CHIP("HOURS OF TRAFFIC", "traffic", "#d0302a"), CHIP("GO STRAIGHT ACROSS ➜", "straight", "#2a9a4a", y=0.22)], [S("traffic", "car_horn", -12), S("straight", "swish", -8)], amb=WIND),
 shot(2, "Seven slender concrete piers rise from the valley floor",
      GORGE([MI(active={"piers": ["seven", 0, 1]})], focus=[0, 7, 0], dist=56, height=8), ORB(0.6, 0, 0.3), EV(("seven", "seven", 2.6)),
      [CHIP("7 PIERS", "seven", "#8a8478"), CHIP("TALLEST > EIFFEL TOWER", "Eiffel", "#d08a00", y=0.22)], [S("seven", "slide_up", -8), S("Eiffel", "riser", -10)], amb=WIND),
 shot(3, "Looking up from the river at the bare piers towering overhead",
      GORGE([MI({"piers": 1})], focus=[0, 10, 0], dist=16, height=-8), {"type": "orbit", "a": 0.6, "from": -0.2, "to": 0.2}, EV(),
      [CHIP("CAN'T LIFT IT ✕", "lift", "#d0302a")], [S("road", "blip", -8), S("lift", "dun_dun", -10)], amb=WIND),
 shot(4, "The steel deck starts sliding out over the gap from the cliff edge",
      GORGE([MI({"piers": 1, "jacks": 1}, {"launch": ["push", 0, 0.3]})], focus=[-18, 13, 0], dist=34, height=6), PUSH(0.6), EV(("push", "push", 2.4)),
      [CHIP("BUILT ON LAND", "land", "#5a5a6a"), CHIP("PUSHED OUT", "push", "#d0a000", y=0.22)], [S("land", "knock", -8), S("push", "slide_up", -8)], amb=WIND),
 shot(5, "Yellow jacks pulse on the piers; temporary towers support the deck as it inches out",
      GORGE([MI({"piers": 1, "jacks": 1}, {"temps": ["temporary", 0, 1], "launch": ["Giant", 0.3, 0.7]})], focus=[-8, 12, 0], dist=24, height=3), ORB(0.6, 0, 0.3), EV(("Giant", "Giant", 4.0), ("temporary", "temporary", 0.8)),
      [CHIP("60 CM AT A TIME", "sixty", "#d0a000"), CHIP("TEMPORARY TOWERS", "temporary", "#d0a020", y=0.22)], [S("jacks", "knock", -8), S("sixty", "tick", -8), S("temporary", "pop", -8)], amb=WIND),
 shot(6, "The two halves creep toward each other and meet in the middle",
      GORGE([MI({"piers": 1, "temps": 1, "jacks": 1}, {"launch": ["halves", 0.7, 1]})], focus=[0, 14, 0], dist=30, height=4), PUSH(0.4), EV(("halves", "meet", 3.0)),
      [STAMP("MEET!", "meet", "#ffd23f")], [S("halves", "slide_up", -8), S("meet", "impact", -6)], amb=WIND),
 shot(7, "Tall white masts rise on every pier; cables fan down to the deck like harp strings",
      GORGE([MI({"piers": 1, "launch": 1}, {"masts": ["mast", 0, 1], "cables": ["cables", 0, 1]})], focus=[0, 16, 0], dist=40, height=6), ORB(0.5, 0, 0.3), EV(("mast", "mast", 1.4), ("cables", "cables", 2.0)),
      [CHIP("MASTS", "mast", "#5a5a6a"), CHIP("LIKE A HARP", "harp", "#2a6aff", y=0.22)], [S("mast", "slide_up", -8), S("cables", "shimmer", -8)], amb=WIND),
 shot(8, "Glass wind screens line the deck as cars glide across high above the river",
      GORGE([MI({"piers": 1, "launch": 1, "masts": 1, "cables": 1, "cars": 1}, {"screens": ["screens", 0, 1]})], focus=[4, 14.5, 0], dist=12, height=1.5), {"type": "slide", "a": 0.9, "from": -1, "to": 1}, EV(("screens", "screens", 1.0)),
      [CHIP("WIND SCREENS", "screens", "#2a8ad8"), CHIP("270 M ABOVE THE RIVER", "seventy", "#d0a000", y=0.22)], [S("screens", "swish", -8), S("cars", "car_drive", -10), S("seventy", "whoosh", -8)], amb={"name": "wind", "gain": -18}),
 shot(9, "Golden hour: the cable-stayed bridge skimming over the valley",
      GORGE([MI(MIF())], time="golden", focus=[0, 12, 0], dist=70, height=10), FIN, EV(), *END("MILLAU VIADUCT", "Millau"), amb=WIND, inn=FADE),
])

if __name__ == "__main__":
    only = sys.argv[1:] or list(PLANS)
    for name in only:
        out = os.path.join(ROOT, "projects", name, "story", "plan.json"); os.makedirs(os.path.dirname(out), exist_ok=True)
        json.dump(PLANS[name], open(out, "w"), indent=1, ensure_ascii=False); print("wrote", out)
