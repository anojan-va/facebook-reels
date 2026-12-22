#!/usr/bin/env python3
"""Engineering 'you build it' reels, batch C: Panama Canal, Suez Canal, Channel Tunnel, Delta Works, Palm Jumeirah."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_plans import S, P, ROOT
from build_plans_106_110 import BOX, MUSIC
from build_plans_111_120 import G, BLUESKY
from build_plans_eng_a import CHIP, STAMP, EV, KIT, shot, plan

PLANS = {}
WAVES = {"name": "wind", "gain": -26}

# ======================= PANAMA CANAL =======================
def ISTH(extra=(), time="day", **k):
    return {"time": time, **(BLUESKY if time == "day" else {}), "water": "#2a7ab0", "amp": 0.3, "hills": 40, "flat": 70, "groundY": -3,
            "props": list(extra),
            "focus": [12, 3, 0], "dist": 40, "height": 14, **k}
LK = lambda prog, **k: KIT("locks", {"prog": prog}, None, **{"pos": [0, 0, 0], **k})
PLANS["eng-panama"] = plan(MUSIC("wonder", "tension", "playful", "triumph"),
 ["ocean", "another", "hills", "digging", "channel", "high", "sea", "lift", "chamber", "gates", "close", "pour", "floats", "elevator", "front", "higher", "twenty", "lake", "millions", "dam", "rain", "reverse", "down", "Panama", "continent"], [
 shot(0, "A cargo ship on one ocean; green hills block the way to the other",
      ISTH([P("cship", pos=[-14, 0.25, 6], ry=0, drive=[1.5, 0], wrap=50, s=0.9), P("headland", pos=[22, 0, 0], o={"size": [30, 40], "h": 6.6, "grass": "#5f9a3e", "rock": "#7a6a52"})], focus=[4, 3, 0], dist=42, height=14),
      {"type": "push", "a": 0.5, "from": 1.05, "to": 0.92}, EV(), [CHIP("OCEAN → OCEAN?", "another", "#2a8ad8"), CHIP("HILLS!", "hills", "#2a9a4a", y=0.22)], [S("ocean", "whoosh", -10), S("hills", "dun_dun", -10)], amb=WAVES),
 shot(1, "A trench is cut into the hill, but the hills are far too high to dig down to sea level",
      ISTH([P("headland", pos=[22, 0, 0], o={"size": [30, 40], "h": 6.6, "grass": "#5f9a3e", "rock": "#7a6a52"}), BOX([12, 1.5, 4], "#6a5040", pos=[13, 6.0, 0], show="channel", grow=["channel", 1.0]), *[P("arrow", pos=[14, y, 3], rz=-1.5708, o={"len": 1.4, "color": "#ff5a3a", "r": 0.14}, show="high", pop=True) for y in (5.5,)]], focus=[12, 3, 0], dist=30, height=6),
      {"type": "push", "a": 0.6, "from": 1.0, "to": 0.92}, EV(("channel", "digging", 1.4), ("high", "high", 0.6)), [CHIP("TOO HIGH", "high", "#d0302a")], [S("digging", "punch", -10), S("high", "sad_trombone", -14)], amb=WAVES),
 shot(2, "The idea: a staircase of water chambers will lift the ship over the hills",
      ISTH([LK(0, show="lift", pop=True)], focus=[14, 3, 0], dist=40, height=14), {"type": "orbit", "a": 0.4, "from": -0.1, "to": 0.3}, EV(("lift", "lift", 1.0)), [STAMP("LIFT IT!", "lift", "#ffd23f")], [S("lift", "idea", -8), S("hills", "slide_up", -10)], amb=WAVES),
 shot(3, "The ship sails into the first concrete chamber; the gate swings shut behind it",
      ISTH([LK(["chamber", 0, 0.42])], focus=[3, 1, 0], dist=18, height=11), {"type": "push", "a": 0.7, "from": 1.05, "to": 0.92}, EV(("chamber", "sails", 3.4)),
      [CHIP("CHAMBER", "chamber", "#5a5a6a"), CHIP("GATES CLOSE", "close", "#2a6aff", y=0.22)], [S("chamber", "knock", -10), S("sails", "swish", -10), S("close", "impact", -8)], amb=WAVES),
 shot(4, "Water pours in; the ship floats up like an elevator",
      ISTH([LK(["pour", 0.42, 0.86]), P("jet", pos=[5, 3.0, 2.0], o={"n": 160, "spread": [6, 0.2, 0.2], "vel": [0, 0.5, -1.4], "g": 6, "life": 0.6, "size": 0.25, "color": "#bfe6ff"}, call={"amount": ["pour", 0, 1]})], focus=[5, 2, 0], dist=15, height=9),
      {"type": "push", "a": 0.6, "from": 1.0, "to": 0.9}, EV(("pour", "pour", 3.0)), [CHIP("WATER IN", "pour", "#2a8ad8"), CHIP("LIKE AN ELEVATOR", "elevator", "#d0a000", y=0.22)], [S("pour", "swish", -6), S("floats", "slide_up", -8), S("elevator", "ding", -8)], amb={"name": "rain", "gain": -22}),
 shot(5, "The front gate opens and the ship moves into the next, higher chamber",
      ISTH([LK(["front", 0.86, 1.4])], focus=[10, 3, 0], dist=20, height=12), {"type": "orbit", "a": 0.5, "from": 0, "to": 0.3}, EV(("front", "Open", 2.6)),
      [CHIP("ONE STEP HIGHER", "higher", "#2a9a4a")], [S("Open", "swish", -8), S("higher", "slide_up", -8)], amb=WAVES),
 shot(6, "Step by step the ship climbs to a huge man-made lake 26 metres above the sea",
      ISTH([LK(["twenty", 1.4, 3.5])], focus=[20, 4, 0], dist=38, height=12), {"type": "slide", "a": 0.5, "from": -1, "to": 1}, EV(("twenty", "Repeat", 5.0)),
      [CHIP("26 M ABOVE THE SEA", "twenty", "#d0a000"), CHIP("MAN-MADE LAKE", "lake", "#2a8ad8", y=0.22)], [S("Repeat", "blip", -8), S("twenty", "riser", -10), S("lake", "shimmer", -10)], amb=WAVES),
 shot(7, "Every lift drains water; rain and a dammed river refill the lake",
      ISTH([LK(3.6), BOX([3, 3, 14], "#c8c2b6", pos=[52, 7.4, 0], show="dam", pop=True), P("jet", pos=[46, 14, 0], o={"n": 160, "spread": [20, 1, 20], "vel": [0, -6, 0], "g": 4, "life": 1.0, "size": 0.18, "color": "#cfe8ff"}, call={"amount": ["rain", 0, 1]})], time="dusk", focus=[40, 6, 0], dist=34, height=10),
      {"type": "push", "a": 0.4, "from": 1.0, "to": 0.92}, EV(("dam", "dam", 0.6), ("rain", "rain", 1.0)), [CHIP("MILLIONS OF LITERS", "millions", "#d0302a"), CHIP("RAIN REFILLS IT", "rain", "#2a8ad8", y=0.22)],
      [S("millions", "gulp", -10), S("dam", "impact", -8), S("rain", "rain", -10)], amb={"name": "rain", "gain": -18}),
 shot(8, "On the far side, a mirrored staircase steps the ship back down to the other ocean",
      ISTH([LK(["down", 0.0, 2.6], ry=3.1416, pos=[74, 0, 0])], focus=[56, 3, 0], dist=34, height=10), {"type": "push", "a": -0.6, "from": 1.0, "to": 0.92}, EV(("down", "reverse", 4.0)),
      [CHIP("IN REVERSE ↓", "reverse", "#2a6aff")], [S("reverse", "record_scratch", -14), S("down", "slide_down", -8)], amb=WAVES),
 shot(9, "Golden hour: ships cross the lake between the two lock staircases",
      ISTH([LK(3.9), LK(0.2, ry=3.1416, pos=[74, 0, 0])], time="golden", focus=[37, 4, 0], dist=70, height=20),
      {"type": "pull", "a": 0.4, "from": 0.85, "to": 1.0}, EV(), [CHIP("PANAMA CANAL", "Panama", "#d0a000"), CHIP("NO TRIP AROUND A CONTINENT", "continent", "#2a9a4a", y=0.22)],
      [S("congratulations", "applause", -12), S("Panama", "stinger", -8)], amb=WAVES, inn={"type": "fade", "dur": 0.4}),
])

# ======================= SUEZ CANAL =======================
def ISTHD(extra=(), time="golden", **k):
    return {"time": time, "sun": [15, 60, 30], "water": "#2a7ab0", "amp": 0.3, "hills": 30, "flat": 80, "groundY": -4, "props": list(extra), "focus": [0, 0, 0], "dist": 40, "height": 18, **k}
SC = lambda done, active=None, **k: KIT("scanal", done, active, **{"pos": [0, 0, 0], **k})
C0 = {"dig": 0, "slump": 0, "banks": 0, "water": 0, "bypass": 0}
C = lambda **kw: {**C0, **kw}
SHIP = lambda z, ry=-1.5708, **k: P("cship", pos=[0, 0.25, z], ry=ry, s=0.55, **k)
PLANS["eng-suez"] = plan(MUSIC("wonder", "tension", "playful", "triumph"),
 ["Europe", "Asia", "desert", "trench", "sand", "sliding", "slope", "stone", "sea", "flow", "lock", "narrow", "pass", "lanes", "convoys", "dredgers", "night", "thousands", "Africa", "Suez"], [
 shot(0, "Two seas separated by a strip of desert; a ship waits at the edge",
      ISTHD([SC(C()), SHIP(-26)], focus=[0, 0, -4], dist=44, height=22), {"type": "push", "a": 0.3, "from": 1.05, "to": 0.92}, EV(),
      [CHIP("EUROPE → ASIA", "Asia", "#2a6aff"), CHIP("DESERT IN THE WAY", "desert", "#d08a00", y=0.22)], [S("Europe", "whoosh", -10), S("desert", "dun_dun", -10)], amb=WAVES),
 shot(1, "A trench is dug straight through the sand from sea to sea",
      ISTHD([SC(C(), {"dig": ["trench", 0, 1]})], focus=[0, 0, 0], dist=30, height=16), {"type": "push", "a": 0.25, "from": 1.0, "to": 0.92}, EV(("trench", "trench", 2.0)),
      [CHIP("TRENCH", "trench", "#8a5a2a")], [S("dig", "punch", -10), S("trench", "slide_down", -8)], amb=WAVES),
 shot(2, "The sand keeps sliding back into the trench",
      ISTHD([SC(C(dig=1), {"slump": ["sliding", 0, 1]})], focus=[0, 0, 2], dist=16, height=6), {"type": "push", "a": 0.4, "from": 1.0, "to": 0.92, "shake": [{"at": "sliding", "amp": 0.25, "dur": 0.8}]}, EV(("sliding", "sliding", 1.2)),
      [STAMP("SLIDING BACK!", "sliding", "#ff5a3a")], [S("sand", "slide_down", -8), S("sliding", "glass_break", -16)], amb=WAVES, inn={"type": "zoom"}),
 shot(3, "The banks are sloped gently and lined with stone",
      ISTHD([SC(C(dig=1, slump=1), {"banks": ["slope", 0, 1]})], focus=[0, 0, 2], dist=16, height=6), {"type": "orbit", "a": 0.3, "from": 0, "to": 0.3}, EV(("slope", "slope", 1.2)),
      [CHIP("GENTLE SLOPE", "slope", "#2a6aff"), CHIP("STONE LINING", "stone", "#5a5a6a", y=0.22)], [S("slope", "swish", -8), S("stone", "knock", -8)], amb=WAVES),
 shot(4, "The sea flows in from both ends at the same level: no locks needed",
      ISTHD([SC(C(dig=1, slump=1, banks=1), {"water": ["flow", 0, 1]})], focus=[0, 0, 0], dist=30, height=14), {"type": "push", "a": 0.3, "from": 1.0, "to": 0.92}, EV(("flow", "flow", 1.8)),
      [CHIP("SAME HEIGHT", "height", "#2a8ad8"), CHIP("NO LOCKS ✓", "lock", "#2a9a4a", y=0.22)], [S("flow", "swish", -6), S("lock", "ding", -8)], amb=WAVES),
 shot(5, "Two big ships meet head-on in the narrow channel and can't pass",
      ISTHD([SC(C(dig=1, slump=1, banks=1, water=1)), SHIP(-14, ry=-1.5708, move=["narrow", [0, 0, 6]]), SHIP(14, ry=1.5708, move=["narrow", [0, 0, -6]], seed=5)], focus=[0, 0, 0], dist=22, height=10),
      {"type": "push", "a": 0.5, "from": 1.0, "to": 0.92}, EV(("narrow", "narrow", 2.0)), [CHIP("TOO NARROW", "narrow", "#d0302a"), STAMP("STUCK!", "pass", "#ff5a3a")], [S("narrow", "slide_up", -10), S("pass", "car_horn", -12)], amb=WAVES),
 shot(6, "A wide passing lane opens; a convoy of ships files through",
      ISTHD([SC(C(dig=1, slump=1, banks=1, water=1), {"bypass": ["lanes", 0, 1]}), *[SHIP(z, drive=[0, 0], move=["convoys", [0, 0, 10]], seed=i) for i, z in enumerate((-22, -15, -8))]], focus=[2, 0, 0], dist=30, height=16),
      {"type": "push", "a": 0.4, "from": 1.0, "to": 0.92}, EV(("lanes", "lanes", 1.4), ("convoys", "convoys", 3.0)), [CHIP("PASSING LANES", "lanes", "#2a9a4a"), CHIP("CONVOYS", "convoys", "#2a6aff", y=0.22)], [S("lanes", "slide_down", -8), S("convoys", "swish", -8)], amb=WAVES),
 shot(7, "A dredger sucks drifting sand from the canal bed day and night",
      ISTHD([SC(C(dig=1, slump=0.25, banks=1, water=1, bypass=1)), P("cship", pos=[0, 0.25, 4], ry=-1.5708, s=0.5, o={"color": "#d0a020"}), P("jet", pos=[0, 2.6, 6], o={"n": 160, "spread": [0.3, 0.3, 0.3], "vel": [3, 2.5, 0], "g": 6, "life": 0.9, "size": 0.3, "color": "#d8b878"}, call={"amount": ["dredgers", 0, 1]})], time="dusk", focus=[0, 0, 4], dist=16, height=6),
      {"type": "orbit", "a": 0.6, "from": 0, "to": 0.4}, EV(("dredgers", "dredgers", 0.8)), [CHIP("DREDGERS", "dredgers", "#d0a000"), CHIP("DAY + NIGHT", "night", "#2a2a6a", y=0.22)], [S("dredgers", "hum", -8), S("night", "crickets", -14)], amb=WAVES),
 shot(8, "Ships stream through the finished canal, saving a huge trip around Africa",
      ISTHD([SC(C(dig=1, banks=1, water=1, bypass=1)), *[SHIP(z, drive=[0, 2.2], wrap=44, seed=i) for i, z in enumerate((-20, -6, 8))]], focus=[0, 0, 0], dist=40, height=20),
      {"type": "orbit", "a": 0.1, "from": -0.2, "to": 0.3}, EV(), [CHIP("SKIP AFRICA", "Africa", "#2a9a4a"), CHIP("THOUSANDS OF KM SAVED", "thousands", "#d0a000", y=0.22)], [S("skip", "swish", -8), S("Africa", "ding", -8)], amb=WAVES),
 shot(9, "Golden hour: the long straight canal slices the desert between two seas",
      ISTHD([SC(C(dig=1, banks=1, water=1, bypass=1)), *[SHIP(z, drive=[0, 2.2], wrap=44, seed=i) for i, z in enumerate((-16, 2))]], focus=[0, 0, 0], dist=56, height=26),
      {"type": "pull", "a": 0.4, "from": 0.85, "to": 1.0}, EV(), [CHIP("SUEZ CANAL", "Suez", "#d0a000")], [S("congratulations", "applause", -12), S("Suez", "stinger", -8)], amb=WAVES, inn={"type": "fade", "dur": 0.4}),
])

# ======================= CHANNEL TUNNEL =======================
def SECTION(extra=(), time="day", **k):
    return {"time": time, **(BLUESKY if time == "day" else {}), "terrain": False, "props": [BOX([200, 4, 60], "#2a6a9a", pos=[0, -2.05, -34])] + list(extra), "focus": [0, -6, 0], "dist": 52, "height": 0, **k}
CH = lambda done, active=None, **k: KIT("chunnel", done, active, **{"pos": [0, 0, 0], **k})
K0 = {"dig": 0, "flood": 0, "marl": 0, "meet": 0, "train": 0}
K = lambda **kw: {**K0, **kw}
T3 = lambda **call: P("tunnels3", pos=[0, 0, 0], call=call)
DARK = {"time": "night", "terrain": False, "skyCols": ["#1a1410", "#2a2018", "#3a2a1e"], "fogColor": "#2a2018"}
PLANS["eng-chunnel"] = plan(MUSIC("mystery", "tension", "wonder", "triumph"),
 ["England", "France", "thirty", "sea", "bridge", "shipping", "under", "wrong", "rock", "floods", "chalky", "soft", "water", "boring", "spin", "rings", "meet", "half", "three", "service", "trains", "air", "ducts", "cars", "thirty-five", "Channel"], [
 shot(0, "Side cutaway: England's white cliffs, the sea, France's cliffs",
      SECTION([CH(K()), P("cship", pos=[-8, 0.25, 0], ry=0, s=0.6, drive=[1.5, 0], wrap=60)], focus=[0, -2, 0], dist=62, height=4), {"type": "push", "a": 0, "from": 1.05, "to": 0.92}, EV(),
      [CHIP("ENGLAND", "England", "#2a6aff", y=0.2), CHIP("FRANCE", "France", "#d0302a", y=0.27), CHIP("38 KM OF SEA", "thirty", "#2a8ad8", y=0.13)], [S("England", "blip", -8), S("France", "blip", -8), S("sea", "whoosh", -10)], amb=WAVES),
 shot(1, "Busy ships cross where a bridge would stand; the camera dives under the seabed",
      SECTION([CH(K()), *[P("cship", pos=[x, 0.25, 0], ry=0, s=0.5, drive=[d, 0], wrap=60, seed=i) for i, (x, d) in enumerate(((-18, 1.4), (4, -1.2), (18, 1.6)))]], focus=[0, -4, 0], dist=40, height=0), {"type": "crane", "a": 0, "from": 12, "to": -2}, EV(),
      [CHIP("SHIPPING LANES", "shipping", "#5a5a6a"), STAMP("GO UNDER ↓", "under", "#ffd23f")], [S("shipping", "car_horn", -16), S("under", "slide_down", -8)], amb=WAVES),
 shot(2, "A test tunnel in cracked rock: seawater gushes in",
      SECTION([CH(K(), {"flood": ["wrong", 0, 1]})], focus=[-12, -7, 0], dist=18, height=0), {"type": "push", "a": 0, "from": 1.0, "to": 0.9, "shake": [{"at": "floods", "amp": 0.35, "dur": 0.8}]}, EV(("wrong", "wrong", 0.6)),
      [CHIP("WRONG ROCK", "rock", "#d0302a"), STAMP("FLOOD!", "floods", "#3fd0ff")], [S("wrong", "dun_dun", -10), S("floods", "glass_break", -8)], inn={"type": "zoom"}),
 shot(3, "A soft chalky rock layer lights up along the route",
      SECTION([CH(K(), {"marl": ["chalky", 0, 1]})], focus=[0, -9, 0], dist=40, height=0), {"type": "push", "a": 0, "from": 1.0, "to": 0.92}, EV(("chalky", "chalky", 1.0)),
      [CHIP("CHALK MARL", "chalky", "#2a8ad8"), CHIP("SOFT + WATERTIGHT", "water", "#2a9a4a", y=0.22)], [S("chalky", "shimmer", -8), S("soft", "blip", -8), S("water", "ding", -10)]),
 shot(4, "Giant boring machines launch from both coasts, lining the tunnel with rings as they go",
      SECTION([CH(K(marl=1), {"dig": ["boring", 0, 0.75]})], focus=[0, -10, 0], dist=44, height=0), {"type": "push", "a": 0, "from": 1.0, "to": 0.92}, EV(("boring", "boring", 5.5)),
      [CHIP("TUNNEL BORING MACHINES", "boring", "#d0a000"), CHIP("CONCRETE RINGS", "rings", "#5a5a6a", y=0.22)], [S("boring", "powerup", -8), S("spin", "buzz", -12), S("rings", "knock", -10)]),
 shot(5, "Years later the two machines meet in the middle with a flash",
      SECTION([CH(K(marl=1), {"dig": ["meet", 0.75, 1.0], "meet": ["half", 0, 1]})], focus=[0, -11, 0], dist=16, height=0), {"type": "push", "a": 0, "from": 1.05, "to": 0.9}, EV(("meet", "Years", 2.0), ("half", "half", 0.8)),
      [CHIP("< HALF A METER OFF", "half", "#2a9a4a"), STAMP("🤝", "meet", "#ffffff")], [S("Years", "clock", -10), S("meet", "impact", -6), S("half", "cheer", -12)], inn={"type": "zoom"}),
 shot(6, "End-on view: three tunnels side by side, two for trains and a service tunnel between",
      {**DARK, "props": [T3(), BOX([30, 14, 1], "#4a3a2c", pos=[-16, 0, 0])], "focus": [6, 0, 0], "dist": 18, "height": 1.5},
      {"type": "push", "a": 1.5708, "from": 1.05, "to": 0.92}, EV(), [CHIP("3 TUNNELS", "three", "#2a6aff"), CHIP("SERVICE TUNNEL", "service", "#2a9a4a", y=0.22)], [S("three", "pop", -6), S("service", "blip", -8)]),
 shot(7, "Pressure relief ducts arc over the service tunnel, air flowing between the rail tunnels",
      {**DARK, "props": [P("tunnels3", pos=[0, 0, 0], call={"ducts": ["ducts", 0, 1]})], "focus": [0, 0.5, 0], "dist": 16, "height": 6},
      {"type": "orbit", "a": 1.0, "from": 0, "to": 0.5}, EV(("ducts", "ducts", 0.8)), [CHIP("AIR PUSHED AHEAD", "air", "#5a5a6a"), CHIP("RELIEF DUCTS", "ducts", "#d08a00", y=0.22)], [S("air", "whoosh", -8), S("ducts", "pop", -8)]),
 shot(8, "A lit shuttle train carrying cars races through the rail tunnel",
      {**DARK, "props": [P("tunnels3", pos=[0, 0, 0], call={"train": 1})], "focus": [4, 0, 3.2], "dist": 10, "height": 0.6},
      {"type": "slide", "a": 1.3, "from": -1, "to": 1}, EV(), [CHIP("CARS + TRUCKS", "cars", "#2a6aff"), CHIP("35 MINUTES", "minutes", "#2a9a4a", y=0.22)], [S("trains", "car_drive", -8), S("minutes", "ding", -10)]),
 shot(9, "Golden hour cutaway: ships above, the finished tunnel glowing beneath the sea",
      SECTION([CH(K(marl=0.4, dig=1)), P("cship", pos=[-4, 0.25, 0], ry=0, s=0.6, drive=[1.4, 0], wrap=60)], time="golden", focus=[0, -4, 0], dist=64, height=3),
      {"type": "pull", "a": 0, "from": 0.85, "to": 1.0}, EV(), [CHIP("CHANNEL TUNNEL", "Channel", "#2a6aff")], [S("congratulations", "applause", -12), S("Channel", "stinger", -8)], amb=WAVES, inn={"type": "fade", "dur": 0.4}),
])

# ======================= DELTA WORKS =======================
def LOWLAND(extra=(), time="day", sea=0.0, **k):
    props = [BOX([200, 4, 100], "#6a9a48", pos=[0, -4, 52]), P("pool", pos=[0, -6, -50], o={"size": [200, 96], "level": 6 + sea})]
    return {"time": time, **(BLUESKY if time == "day" else {}), "terrain": False, "props": props + list(extra), "focus": [0, -1, 4], "dist": 34, "height": 12, **k}
def SECT(extra=(), time="day", **k):  # cross-section, looking at the cut face
    return {"time": time, **(BLUESKY if time == "day" else {}), "terrain": False, "props": list(extra), "focus": [0, -1.5, 0], "dist": 48, "height": 3, **k}
PO = lambda done, active=None: KIT("polder", {**{"build": 1, "high": 0, "surge": 0, "breach": 0, "flood": 0}, **done}, active, pos=[0, 0, 0])
HOMES = [P("house", pos=[x, -1.8, z], ry=0, s=0.8, seed=i) for i, (x, z) in enumerate(((10, -4), (16, 2), (22, -6), (26, 3)))] + [P("tree", pos=[x, -1.8, -7], s=0.8, seed=i) for i, x in enumerate((8, 14, 20))]
def MAP(extra=(), time="day", **k):
    return {"time": time, **(BLUESKY if time == "day" else {}), "water": "#2a7ab0", "amp": 0.25, "hills": 20, "flat": 90, "groundY": -6, "props": list(extra), "focus": [0, 0, 6], "dist": 56, "height": 50, **k}
CM = lambda done, active=None: KIT("coastmap", done, active, pos=[0, 0, 0])
PLANS["eng-delta"] = plan(MUSIC("tension", "wonder", "playful", "triumph"),
 ["below", "sea", "dikes", "walls", "earth", "stormy", "higher", "break", "rebuild", "stronger", "river", "mouths", "forever", "shorten", "damming", "kill", "life", "barrier", "sliding", "gates", "tides", "storm", "slam", "port", "arms", "football", "Delta", "Netherlands"], [
 shot(0, "Cross-section: the sea on one side sits higher than the green farmland on the other",
      SECT([PO({"build": 0}), *HOMES, P("arrow", pos=[2, -1.8, 11.2], rz=1.5708, o={"len": 1.8, "color": "#d0302a", "r": 0.16}, show="below", pop=True)], focus=[2, -1.5, 0]), {"type": "push", "a": 0, "from": 1.05, "to": 0.92}, EV(("below", "below", 0.6)),
      [CHIP("SEA LEVEL", "sea", "#2a8ad8"), CHIP("LAND BELOW IT", "below", "#d0302a", y=0.22)], [S("below", "dun_dun", -10), S("sea", "whoosh", -10)], amb=WAVES),
 shot(1, "An earth dike rises between the sea and the land",
      SECT([PO({}, {"build": ["dikes", 0, 1]}), *HOMES]), {"type": "push", "a": 0.25, "from": 1.0, "to": 0.92}, EV(("dikes", "dikes", 1.6)),
      [CHIP("DIKES", "dikes", "#2a9a4a")], [S("dikes", "slide_up", -8), S("earth", "knock", -8)], amb=WAVES),
 shot(2, "A storm surge rises, breaks through the dike and floods the farmland",
      SECT([PO({}, {"surge": ["higher", 0, 1], "breach": ["break", 0, 1], "flood": ["break", 0, 1]}), *HOMES, P("jet", pos=[0, 1.2, 0], o={"n": 300, "spread": [0.5, 0.4, 7], "vel": [5, 1, 0], "g": 7, "life": 0.8, "size": 0.3, "color": "#bfe6ff"}, call={"amount": ["break", 0, 1]})], time="dusk", rain=True),
      {"type": "push", "a": 0.3, "from": 1.0, "to": 0.9, "shake": [{"at": "break", "amp": 0.4, "dur": 1.0}]}, EV(("higher", "higher", 1.2), ("break", "break", 1.6)), [CHIP("STORM SURGE", "higher", "#5a5a6a"), STAMP("BREACH!", "break", "#ff5a3a")],
      [S("stormy", "thunder", -6), S("break", "impact", -4), S("through", "whoosh", -6)], amb={"name": "rain", "gain": -16}),
 shot(3, "The dike is rebuilt much higher; then a map of a coast cut by river mouths",
      SECT([PO({}, {"high": ["rebuild", 0, 1]}), *HOMES]), {"type": "push", "a": 0.2, "from": 1.0, "to": 0.92}, EV(("rebuild", "rebuild", 1.4)),
      [CHIP("HIGHER + STRONGER", "stronger", "#2a9a4a"), CHIP("BUT: MANY RIVER MOUTHS", "mouths", "#2a8ad8", y=0.22)], [S("rebuild", "slide_up", -8), S("mouths", "blip", -8), S("forever", "clock", -12)], amb=WAVES),
 shot(4, "Map: dams snap across two river mouths, shortening the coastline",
      MAP([CM({"barrier": 0}, {"dams": ["damming", 0, 1]})], dist=100), {"type": "top"}, EV(("damming", "damming", 0.8)),
      [CHIP("SHORTER COASTLINE", "shorten", "#2a6aff")], [S("shorten", "swish", -8), S("damming", "impact", -6)], amb=WAVES),
 shot(5, "Dolphins and sea life in the last open estuary fade if it is sealed",
      MAP([CM({"dams": 1, "barrier": 0}), P("dolphin", rep={"n": 5, "area": [8, 10]}, at=[0, -2], y=-0.2, seed=2, hide="kill", rnd=True, bob=0.3)], focus=[0, 0, 4], dist=40, height=30), {"type": "push", "a": 0.4, "from": 1.0, "to": 0.92}, EV(("kill", "kill", 0.8)),
      [CHIP("SEA LIFE WOULD DIE", "life", "#d0302a")], [S("kill", "sad_trombone", -12)], amb=WAVES),
 shot(6, "A storm-surge barrier of huge sliding gates; normally open, the tide flows freely through",
      LOWLAND([P("sgate", pos=[0, -2, -4], call={"gates": 0}), P("stream", pos=[0, -1.2, -4], o={"size": [30, 12], "speed": 1.2}, call={"amount": ["tides", 0, 1]})], sea=0.6, focus=[0, 1, -4], dist=28, height=6),
      {"type": "orbit", "a": 0.5, "from": 0, "to": 0.3}, EV(("tides", "tides", 0.8)), [CHIP("SLIDING GATES", "gates", "#2a6aff"), CHIP("OPEN: TIDES FLOW", "tides", "#2a8ad8", y=0.22)], [S("barrier", "impact", -8), S("gates", "knock", -8), S("tides", "swish", -8)], amb=WAVES),
 shot(7, "A storm hits and the gates slam shut",
      LOWLAND([P("sgate", pos=[0, -2, -4], call={"gates": ["slam", 0, 1]})], time="dusk", rain=True, sea=1.6, focus=[0, 1, -4], dist=26, height=5), {"type": "push", "a": 0.5, "from": 1.0, "to": 0.9, "shake": [{"at": "slam", "amp": 0.45, "dur": 0.7}]}, EV(("slam", "slam", 0.8)),
      [STAMP("SLAM!", "slam", "#ffd23f")], [S("storm", "thunder", -6), S("slam", "impact", -3)], amb={"name": "rain", "gain": -16}),
 shot(8, "At the busy port, two giant floating arms swing in from the banks to seal the river",
      MAP([BOX([20, 2, 70], "#7a9a5a", pos=[-25, -0.5, 0]), BOX([20, 2, 70], "#7a9a5a", pos=[25, -0.5, 0]), P("marms", pos=[0, 0, 0], o={"r": 15}, call={"swing": ["arms", 0, 1]}), P("cship", pos=[0, 0.25, 22], ry=-1.5708, s=0.6)], focus=[0, 0, 2], dist=40, height=34),
      {"type": "push", "a": 0.35, "from": 1.0, "to": 0.9}, EV(("arms", "arms", 3.0)), [CHIP("FLOATING ARMS", "arms", "#d0302a"), CHIP("LONGER THAN 2 FOOTBALL FIELDS", "football", "#2a9a4a", y=0.22)], [S("port", "car_horn", -16), S("arms", "slide_up", -8), S("seal", "impact", -6)], amb=WAVES),
 shot(9, "Golden hour: the high dike guards dry farmland below the sea",
      SECT([PO({"high": 1}), *HOMES], time="golden", focus=[2, -1, 0], dist=40, height=6),
      {"type": "pull", "a": 0.4, "from": 0.85, "to": 1.0}, EV(), [CHIP("DELTA WORKS", "Delta", "#d08a00"), CHIP("THE NETHERLANDS 🇳🇱", "Netherlands", "#2a6aff", y=0.22)], [S("congratulations", "applause", -12), S("Delta", "stinger", -8)], amb=WAVES, inn={"type": "fade", "dur": 0.4}),
])

# ======================= PALM JUMEIRAH =======================
def GULF(extra=(), time="day", **k):
    props = [BOX([200, 3, 40], "#e8d4a0", pos=[0, -0.9, 52]), P("palm", pos=[0, 0, 0], o={"z0": 26}, **k.pop("palmk", {"call": {"blob": 0}}))]
    return {"time": time, **(BLUESKY if time == "day" else {}), "water": "#1a8ab8", "amp": 0.25, "hills": 30, "flat": 90, "groundY": -6,
            "city": {"blocks": 7, "spacing": 7, "height": 18, "lit": 0.3}, "cityAt": [0, 0, 60], "props": props + list(extra), "focus": [0, 0, 6], "dist": 60, "height": 50, **k}
PM = lambda done, active=None: {"call": {**{"blob": 0, "wash": 0, "shape": 0, "crescent": 0, "homes": 0, "probes": 0}, **done, **(active or {})}}
DREDGE = lambda amt: [P("cship", pos=[-14, 0.25, 6], ry=0.4, s=0.6, o={"color": "#d0a020"}), P("jet", pos=[-12, 2.4, 5], o={"n": 400, "spread": [0.3, 0.3, 0.3], "vel": [6, 7, 1.5], "g": 5, "life": 1.6, "size": 0.35, "color": "#e8d0a0"}, call={"amount": amt})]
PLANS["eng-palm"] = plan(MUSIC("playful", "wonder", "tension", "triumph"),
 ["beachfront", "full", "land", "sea", "dredge", "spray", "arc", "rainbowing", "washed", "waves", "wall", "rock", "trunk", "fronds", "beach", "liquid", "earthquake", "shake", "vibrating", "homes", "hotels", "train", "tree", "Palm"], [
 shot(0, "A packed beachfront lined with towers; not a free metre of sand",
      GULF([P("person", rep={"n": 14, "area": [40, 4]}, at=[0, 34], y=0.6, s=0.6, seed=3)], focus=[0, 2, 34], dist=26, height=10), {"type": "push", "a": 0.3, "from": 1.05, "to": 0.92}, EV(),
      [CHIP("NO BEACH LEFT", "full", "#d0302a")], [S("beachfront", "murmur", -12), S("full", "dun_dun", -10)], amb=WAVES),
 shot(1, "Looking out at the empty open sea",
      GULF(focus=[0, 0, 0], dist=40, height=24), {"type": "push", "a": 0, "from": 1.05, "to": 0.95}, EV(), [CHIP("BUILD LAND IN THE SEA", "land", "#2a8ad8")], [S("land", "idea", -8)], amb=WAVES),
 shot(2, "A dredger ship sprays a huge arc of sand that piles up into a mound",
      GULF(DREDGE(["spray", 0, 1]), palmk=PM({}, {"blob": ["arc", 0, 1]}), focus=[0, 2, 10], dist=36, height=14), {"type": "orbit", "a": 0.5, "from": 0, "to": 0.3}, EV(("spray", "dredge", 1.0), ("arc", "spray", 3.0)),
      [CHIP("DREDGE THE SEABED", "dredge", "#5a5a6a"), CHIP("RAINBOWING 🌈", "rainbowing", "#d0a000", y=0.22)], [S("dredge", "hum", -8), S("spray", "whoosh", -6), S("rainbowing", "shimmer", -8)], amb=WAVES),
 shot(3, "Waves eat away at the bare sand mound",
      GULF([P("jet", pos=[0, 0.4, -6], o={"n": 260, "spread": [24, 0.2, 2], "vel": [0, 1.2, 2], "g": 5, "life": 0.6, "size": 0.3, "color": "#e8f6ff"})], palmk=PM({"blob": 1}, {"wash": ["washed", 0, 1]}), amp=0.8, focus=[0, 0, 8], dist=34, height=14),
      {"type": "push", "a": 0.3, "from": 1.0, "to": 0.92, "shake": [{"at": "waves", "amp": 0.25, "dur": 0.6}]}, EV(("washed", "washed", 1.6)), [STAMP("WASHED AWAY", "waves", "#3fd0ff")], [S("washed", "swish", -6), S("waves", "sad_trombone", -14)], amb={"name": "wind", "gain": -20}),
 shot(4, "A long curved breakwater of rock rises around the site",
      GULF(palmk=PM({"blob": 0.5, "wash": 1}, {"crescent": ["wall", 0, 1]}), focus=[0, 0, 6], dist=60, height=52), {"type": "push", "a": 0.2, "from": 1.0, "to": 0.92}, EV(("wall", "wall", 2.6)),
      [CHIP("ROCK BREAKWATER", "rock", "#5a5a6a")], [S("wall", "knock", -8), S("rock", "impact", -8)], amb=WAVES),
 shot(5, "From above, the sand is shaped into a trunk and long fronds",
      GULF(palmk=PM({"crescent": 1, "blob": 0.5, "wash": 1}, {"shape": ["trunk", 0, 1]}), focus=[0, 0, 6], dist=66, height=60), {"type": "top"}, EV(("trunk", "trunk", 3.2)),
      [CHIP("TRUNK + FRONDS", "fronds", "#d0a000"), CHIP("A BEACH FOR EVERY HOUSE", "beach", "#2a9a4a", y=0.22)], [S("trunk", "slide_up", -8), S("fronds", "swish", -8), S("beach", "ding", -8)], amb=WAVES),
 shot(6, "Giant vibrating probes shake the loose sand tight",
      GULF(palmk=PM({"crescent": 1, "shape": 1}, {"probes": ["vibrating", 0, 1]}), focus=[0, 1, 10], dist=20, height=8), {"type": "push", "a": 0.5, "from": 1.0, "to": 0.9, "shake": [{"at": "shake", "amp": 0.3, "dur": 1.2}]}, EV(("vibrating", "shake", 0.6)),
      [CHIP("EARTHQUAKE RISK", "earthquake", "#d0302a"), CHIP("VIBRO-COMPACTION", "vibrating", "#2a6aff", y=0.22)], [S("liquid", "dun_dun", -10), S("shake", "buzz", -8), S("tight", "ding", -10)], amb=WAVES),
 shot(7, "Homes, hotels and a train line fill the island",
      GULF(palmk=PM({"crescent": 1, "shape": 1}, {"homes": ["homes", 0, 1]}), focus=[0, 1, 8], dist=30, height=16), {"type": "orbit", "a": 0.3, "from": 0, "to": 0.4}, EV(("homes", "homes", 2.4)),
      [CHIP("HOMES + HOTELS", "hotels", "#d0a000"), CHIP("TRAIN", "train", "#5a5a6a", y=0.22)], [S("homes", "pop", -8), S("hotels", "pop", -8), S("train", "car_drive", -12)], amb=WAVES),
 shot(8, "Straight down: a giant palm tree floating on the turquoise sea",
      GULF(palmk=PM({"crescent": 1, "shape": 1, "homes": 1}), focus=[0, 0, 4], dist=74, height=70), {"type": "top"}, EV(), [CHIP("A TREE ON THE SEA 🌴", "tree", "#2a9a4a")], [S("tree", "shimmer", -8)], amb=WAVES),
 shot(9, "Golden hour: the palm island with the city skyline behind",
      GULF(palmk=PM({"crescent": 1, "shape": 1, "homes": 1}), time="golden", focus=[0, 0, 6], dist=64, height=30),
      {"type": "pull", "a": 0.6, "from": 0.85, "to": 1.0}, EV(), [CHIP("PALM JUMEIRAH", "Palm", "#d0a000")], [S("congratulations", "applause", -12), S("Palm", "stinger", -8)], amb=WAVES, inn={"type": "fade", "dur": 0.4}),
])

if __name__ == "__main__":
    only = sys.argv[1:] or list(PLANS)
    for name in only:
        out = os.path.join(ROOT, "projects", name, "story", "plan.json"); os.makedirs(os.path.dirname(out), exist_ok=True)
        json.dump(PLANS[name], open(out, "w"), indent=1, ensure_ascii=False); print("wrote", out)
