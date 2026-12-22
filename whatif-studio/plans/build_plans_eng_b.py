#!/usr/bin/env python3
"""Engineering 'you build it' reels, batch B: tuned mass damper, Great Pyramid, Roman aqueduct, subway, Hoover Dam."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_plans import S, P, ROOT
from build_plans_106_110 import BOX, MUSIC
from build_plans_111_120 import G, BLUESKY
from build_plans_eng_a import CHIP, STAMP, EV, KIT, shot, plan

PLANS = {}

# ======================= TUNED MASS DAMPER =======================
def CITY(extra=(), time="day", **k):
    return {"time": time, **(BLUESKY if time == "day" else {}), "hills": 30, "flat": 60, "ground": "#7a8a6a", "groundSize": 200,
            "city": {"blocks": 9, "spacing": 9, "height": 14, "lit": 0.3 if time != "night" else 0.8}, "cityAt": [0, 0, -30], "props": list(extra),
            "focus": [0, 16, 0], "dist": 52, "height": 4, **k}
TM = lambda done, active=None, **k: KIT("tmd", done, active, **{"pos": [0, 0, 0], **k})
D0 = {"build": 1, "sway": 0, "ball": 0, "xray": 0, "shocks": 0, "damp": 0, "ballAmp": 1}
D = lambda **kw: {**D0, **kw}
TOPV = dict(focus=[0, 26, 0], dist=16, height=1)
PLANS["eng-damper"] = plan(MUSIC("wonder", "tension", "playful", "triumph"),
 ["tall", "thin", "skyscraper", "windy", "sways", "seasick", "stiffer", "steel", "ball", "six", "hundred", "lags", "pulls", "tune", "rhythm", "opposite", "shock", "typhoon", "barely", "tourist", "damper", "Taipei"], [
 shot(0, "A very tall, very thin skyscraper shoots up above the city",
      CITY([TM(D(), {"build": ["skyscraper", 0, 1]})]), {"type": "crane", "a": 0.5, "from": 0, "to": 10}, EV(("skyscraper", "tall", 2.4)),
      [CHIP("TALL + THIN", "thin", "#2a6aff")], [S("tall", "slide_up", -8), S("skyscraper", "riser", -12)], amb={"name": "city", "gain": -24}),
 shot(1, "Wind gusts; the top of the tower sways back and forth",
      CITY([TM(D(sway=["sways", 0, 1])), P("wind", pos=[-20, 10, 0], o={"area": [40, 22, 10], "n": 70}, call={"mess": 0.3, "amount": 1})], focus=[0, 20, 0], dist=40, height=2),
      {"type": "push", "a": 0.6, "from": 1.0, "to": 0.92}, EV(("sways", "sways", 1.4)), [CHIP("SWAYS", "sways", "#d08a00"), CHIP("SEASICK 🤢", "seasick", "#2a9a4a", y=0.22)],
      [S("windy", "wind", -8), S("sways", "swish", -8), S("seasick", "gulp", -10)], amb={"name": "wind", "gain": -18}),
 shot(2, "Stiffening it would mean piling on huge extra steel",
      CITY([TM(D(sway=1)), *[BOX([0.6, 30, 0.6], "#8d949c", pos=[x, 15, 2.2], show="steel", rnd=True, seed=i) for i, x in enumerate((-1.8, -0.6, 0.6, 1.8))]], focus=[0, 14, 0], dist=34, height=2),
      {"type": "push", "a": 0.3, "from": 1.0, "to": 0.92}, EV(("steel", "steel", 1.0)), [CHIP("+ TONS OF STEEL", "steel", "#d0302a"), STAMP("$$$", "steel", "#2a9a4a")],
      [S("stiffer", "thinking", -12), S("steel", "cash", -8)], amb={"name": "wind", "gain": -22}),
 shot(3, "X-ray of the top floors: a giant golden steel ball appears, hanging on cables",
      CITY([TM(D(sway=0.4, xray=1), {"ball": ["ball", 0, 1]})], **TOPV), {"type": "push", "a": 0.7, "from": 1.05, "to": 0.92}, EV(("ball", "ball", 0.8)),
      [CHIP("STEEL BALL", "ball", "#d0a000"), CHIP("600+ TONS", "six", "#d0302a", y=0.22)], [S("ball", "impact", -6), S("six", "dun_dun", -10)], amb={"name": "wind", "gain": -22}, inn={"type": "zoom"}),
 shot(4, "The building leans one way, the ball lags behind and pulls it back",
      CITY([TM(D(sway=1, xray=1, ball=1)), *[P("arrow", pos=[0, 23, 0], ry=r, o={"len": 2.2, "color": c, "r": 0.14}, show=e, pop=True) for r, c, e in ((0, "#ff5a3a", "sways"), (3.1416, "#2a9a4a", "pulls"))]], **TOPV),
      {"type": "orbit", "a": 0.0, "from": -0.2, "to": 0.2}, EV(("sways", "building", 0.4), ("pulls", "pulls", 0.4)), [CHIP("BALL LAGS", "lags", "#d08a00"), CHIP("PULLS BACK", "pulls", "#2a9a4a", y=0.22)],
      [S("sways", "swish", -8), S("lags", "slide_down", -10), S("pulls", "slide_up", -8)], amb={"name": "wind", "gain": -22}),
 shot(5, "The cables are tuned so the ball swings in perfect opposite rhythm",
      CITY([TM(D(sway=0.8, xray=1, ball=1))], focus=[0, 25, 0], dist=10, height=0.5), {"type": "orbit", "a": 0.4, "from": 0, "to": 0.5}, EV(),
      [CHIP("SAME RHYTHM", "rhythm", "#2a6aff"), CHIP("OPPOSITE", "opposite", "#d0302a", y=0.22)], [S("tune", "tick", -8), S("rhythm", "clock", -10), S("opposite", "ding", -8)], amb={"name": "wind", "gain": -24}, inn={"type": "zoom"}),
 shot(6, "Big red hydraulic shock absorbers appear around the ball",
      CITY([TM(D(sway=0.5, xray=1, ball=1), {"shocks": ["shock", 0, 1]})], focus=[0, 23, 0], dist=9, height=-1), {"type": "orbit", "a": 1.0, "from": 0, "to": 0.4}, EV(("shock", "shock", 1.0)),
      [CHIP("SHOCK ABSORBERS", "shock", "#d0302a")], [S("shock", "pop", -6), S("energy", "powerup", -10)], amb={"name": "wind", "gain": -24}),
 shot(7, "A typhoon lashes the city; the ball swings hard while the tower barely moves",
      CITY([TM(D(sway=1.6, xray=1, ball=1, shocks=1, ballAmp=1.4), {"damp": ["barely", 0, 1]}), P("wind", pos=[-20, 6, 0], o={"area": [40, 26, 12], "n": 90}, call={"mess": 0.6, "amount": 1})], time="dusk", rain=True, focus=[0, 20, 0], dist=36, height=2),
      {"type": "push", "a": 0.5, "from": 1.0, "to": 0.9, "shake": [{"at": "typhoon", "amp": 0.3, "dur": 1.0}]}, EV(("barely", "barely", 1.4)), [CHIP("TYPHOON", "typhoon", "#5a5a6a"), CHIP("BARELY MOVES ✓", "barely", "#2a9a4a", y=0.22)],
      [S("typhoon", "thunder", -6), S("swings", "swish", -8), S("barely", "ding", -8)], amb={"name": "rain", "gain": -16}),
 shot(8, "Inside the tower: tourists crowd round the giant golden ball",
      CITY([TM(D(sway=0.2, xray=1, ball=1, shocks=1)), BOX([3.0, 0.15, 3.0], "#c8b890", pos=[0, 23.3, 0]), P("person", rep={"n": 6, "area": [2.4, 2.4]}, at=[0, 0], y=23.4, s=0.3, seed=4), G("#ffffff", 1.2, 0.9, pos=[0.9, 24.2, 1.2], twinkle=3)], focus=[0, 24.6, 0], dist=9, height=0.6), {"type": "orbit", "a": 0.6, "from": 0, "to": 0.5}, EV(),
      [CHIP("TOURIST ATTRACTION 📸", "tourist", "#d0a000")], [S("tourist", "murmur", -12), S("attraction", "cheer", -14)], inn={"type": "zoom"}),
 shot(9, "Golden hour: the slender tower stands still over the city",
      CITY([TM(D(sway=0.1, xray=0.5, ball=1, shocks=1, damp=1))], time="golden", focus=[0, 15, 0], dist=56, height=6),
      {"type": "pull", "a": 0.4, "from": 0.85, "to": 1.0}, EV(), [CHIP("TUNED MASS DAMPER", "damper", "#d0a000"), CHIP("TAIPEI 101", "Taipei", "#2a6aff", y=0.22)],
      [S("congratulations", "applause", -12), S("damper", "stinger", -8)], amb={"name": "city", "gain": -24}, inn={"type": "fade", "dur": 0.4}),
])

# ======================= GREAT PYRAMID =======================
def NILE(extra=(), time="golden", **k):
    return {"time": time, "sun": [40, 40, 35], "palette": "desert", "hills": 12, "flat": 60, "ground": "#e0c088", "groundSize": 300,
            "props": [P("tree", rep={"n": 8, "area": [60, 8]}, at=[0, -40], seed=3, s=1.2, o={"color": "#4a8a3a"})] + list(extra),
            "focus": [0, 4, 0], "dist": 34, "height": 10, **k}
PY = lambda done, active=None, **k: KIT("pyramid", done, active, **{"pos": [0, 0.02, 0], **k})
Y0 = {"grid": 0, "rise": 0, "cap": 0, "casing": 0, "ramp": 0}
Y = lambda **kw: {**Y0, **kw}
WORKERS = lambda at=(4, 0), n=6, **k: P("person", row={"n": n, "dx": 0.7}, at=list(at), s=0.45, ry=-1.5708, seed=2, **k)
PLANS["eng-pyramid"] = plan(MUSIC("mystery", "wonder", "epic", "triumph"),
 ["forever", "stone", "copper", "muscle", "flat", "channels", "water", "waterline", "limestone", "blocks", "car", "sledges", "pour", "slide", "ramp", "layer", "smaller", "two", "million", "pointed", "white", "shines", "four", "thousand", "Giza"], [
 shot(0, "An empty golden desert beside a green river strip",
      NILE([BOX([1.6, 1.1, 1.2], "#d8c08a", pos=[3, 0.55, 6]), WORKERS(at=(0, 8), n=3)], focus=[0, 1.5, 4], dist=18, height=4), {"type": "push", "a": 0.5, "from": 1.1, "to": 0.95}, EV(),
      [CHIP("LAST FOREVER", "forever", "#d0a000"), CHIP("STONE • COPPER • MUSCLE", "muscle", "#8a5a2a", y=0.22)], [S("forever", "riser", -12), S("stone", "knock", -8), S("muscle", "punch", -12)], amb={"name": "wind", "gain": -22}),
 shot(1, "A grid of water-filled channels is cut across the site to mark a perfect level",
      NILE([PY(Y(), {"grid": ["channels", 0, 1]})], focus=[0, 0, 0], dist=26, height=16), {"type": "push", "a": 0.6, "from": 1.05, "to": 0.92}, EV(("channels", "channels", 1.6)),
      [CHIP("WATER = LEVEL", "waterline", "#2a8ad8")], [S("channels", "swish", -8), S("water", "gulp", -12), S("waterline", "ding", -10)], amb={"name": "wind", "gain": -22}),
 shot(2, "Huge limestone blocks are cut and lined up in the quarry",
      NILE([BOX([1.6, 1.1, 1.2], "#d8c08a", row={"n": 6, "dx": 2.0}, pos=[0, 0.55, 0], show="limestone", rnd=True, seed=3), WORKERS(at=(0, 2.5), n=5)], focus=[0, 1, 0], dist=12, height=4),
      {"type": "orbit", "a": 0.5, "from": -0.2, "to": 0.2}, EV(("limestone", "limestone", 1.4)), [CHIP("2.5 TONS EACH", "car", "#d0302a")], [S("limestone", "knock", -8), S("heavier", "impact", -10), S("car", "car_horn", -18)], amb={"name": "wind", "gain": -22}),
 shot(3, "A block on a wooden sledge is dragged by a team; water poured on the sand makes it slide",
      NILE([P("sledge", pos=[-3, 0, 0], move=["sledges", [5, 0, 0]], call={"wet": ["pour", 0, 1]}), WORKERS(at=(3, 0), n=6, move=["sledges", [5, 0, 0]]),
            P("jet", pos=[1.4, 1.2, 1.0], o={"n": 60, "spread": [0.1, 0.1, 0.1], "vel": [0.6, 0, -0.6], "g": 6, "life": 0.5, "size": 0.2, "color": "#7ad0ff"}, call={"amount": ["pour", 0, 1]}, move=["sledges", [5, 0, 0]])], focus=[0, 1, 0], dist=11, height=3),
      {"type": "slide", "a": 0.2, "from": -1, "to": 1}, EV(("sledges", "drag", 4.0), ("pour", "pour", 0.6)), [CHIP("WET SAND = EASY", "slide", "#2a8ad8")], [S("drag", "slide_up", -10), S("pour", "gulp", -10), S("slide", "swish", -8)], amb={"name": "wind", "gain": -22}),
 shot(4, "A long mud-brick ramp rises; blocks climb it as the first layers go down",
      NILE([PY(Y(grid=1), {"rise": ["ramp", 0.02, 0.4], "ramp": ["ramp", 0, 1]})], focus=[0, 3, 4], dist=34, height=10), {"type": "push", "a": 0.7, "from": 1.0, "to": 0.92}, EV(("ramp", "ramp", 3.0)),
      [CHIP("RAMP", "ramp", "#8a5a2a"), CHIP("LAYER BY LAYER", "layer", "#d0a000", y=0.22)], [S("ramp", "slide_up", -8), S("haul", "punch", -12), S("layer", "knock", -8)], amb={"name": "wind", "gain": -22}),
 shot(5, "Layer after layer, each a little smaller, the stepped core climbs higher",
      NILE([PY(Y(grid=1, ramp=1), {"rise": ["layer", 0.4, 0.8]})], focus=[0, 4, 0], dist=30, height=8), {"type": "orbit", "a": 0.2, "from": -0.2, "to": 0.3}, EV(("layer", "layer", 2.4)),
      [CHIP("SMALLER EACH LAYER", "smaller", "#2a6aff")], [S("layer", "knock", -8), S("smaller", "blip", -8)], amb={"name": "wind", "gain": -22}),
 shot(6, "The last layers go on and a golden capstone drops onto the peak",
      NILE([PY(Y(grid=1, ramp=1), {"rise": ["million", 0.8, 1.0], "cap": ["pointed", 0, 1]})], focus=[0, 7, 0], dist=24, height=6), {"type": "crane", "a": 0.5, "from": 0, "to": 8}, EV(("million", "million", 1.4), ("pointed", "pointed", 0.8)),
      [CHIP("2,300,000 BLOCKS", "million", "#d0302a"), CHIP("CAPSTONE", "pointed", "#d0a000", y=0.22)], [S("million", "counter", -10), S("pointed", "impact", -6)], amb={"name": "wind", "gain": -22}),
 shot(7, "Polished white limestone casing slides over the steps; it gleams in the sun",
      NILE([PY(Y(rise=1, cap=1), {"casing": ["white", 0, 1]}), G("#fffbe8", 10, 0.5, pos=[0, 9, 0], show="shines")], time="day", focus=[0, 5, 0], dist=30, height=6), {"type": "push", "a": 0.4, "from": 1.05, "to": 0.92}, EV(("white", "white", 1.8), ("shines", "shines", 0.5)),
      [CHIP("WHITE CASING", "white", "#8a8a8a"), STAMP("✨", "shines", "#ffffff")], [S("white", "slide_up", -8), S("shines", "shimmer", -6)], amb={"name": "wind", "gain": -22}),
 shot(8, "Time-lapse wide: the brilliant pyramid alone on the plain as centuries pass",
      NILE([PY(Y(rise=1, cap=1, casing=1))], time="day", focus=[0, 5, 0], dist=60, height=10), {"type": "orbit", "a": 0.0, "from": -0.6, "to": 0.6}, EV(),
      [CHIP("TALLEST FOR ~3,800 YEARS", "thousand", "#d0a000")], [S("four", "clock", -10), S("thousand", "riser", -12), S("Earth", "ding", -10)], amb={"name": "wind", "gain": -22}),
 shot(9, "Golden hour: the Great Pyramid with two smaller pyramids behind it",
      NILE([PY(Y(rise=1, cap=1, casing=1)), PY(Y(rise=1, cap=0, casing=1), pos=[-22, 0.02, -24], s=0.85), PY(Y(rise=1, casing=1), pos=[-36, 0.02, -44], s=0.5)], focus=[-8, 5, -10], dist=62, height=8),
      {"type": "pull", "a": 0.5, "from": 0.85, "to": 1.0}, EV(), [CHIP("GREAT PYRAMID OF GIZA", "Giza", "#d0a000")], [S("congratulations", "applause", -12), S("Giza", "stinger", -8)], amb={"name": "wind", "gain": -22}, inn={"type": "fade", "dur": 0.4}),
])

# ======================= ROMAN AQUEDUCT =======================
def ROME(extra=(), time="day", **k):
    props = [P("headland", pos=[-26, 0, 0], o={"size": [28, 24], "h": 7.9, "seed": 4, "rock": "#a89070"}), P("headland", pos=[26, 0, 0], o={"size": [28, 24], "h": 7.4, "seed": 8, "rock": "#a89070"}),
             P("pine", rep={"n": 8, "area": [16, 16]}, at=[-30, -4], y=8.1, seed=3), P("house", rep={"n": 7, "area": [14, 10]}, at=[28, 4], y=7.6, ry=0, s=0.7, seed=5, jitter=False),
             P("stream", pos=[0, 0.05, 0], o={"size": [4, 30], "speed": 0.3}, ry=0.3)]
    return {"time": time, **(BLUESKY if time == "day" else {}), "hills": 26, "flat": 50, "ground": "#7aa04a", "groundSize": 240, "props": props + list(extra), "focus": [0, 5, 0], "dist": 44, "height": 10, **k}
AQ = lambda done, active=None, **k: KIT("aqueduct", done, active, **{"pos": [0, 0, 0], "o": {"len": 64, "cx": 0}, **k})
A0 = {"tier1": 0, "tier2": 0, "channel": 0, "water": 0, "cover": 0}
A = lambda **kw: {**A0, **kw}
FOUNT = lambda amt: P("jet", pos=[26, 8.2, 2], o={"n": 120, "spread": [0.2, 0.1, 0.2], "vel": [0, 3.2, 0], "g": 7, "life": 0.9, "size": 0.25, "color": "#9ad8ff"}, call={"amount": amt})
PLANS["eng-aqueduct"] = plan(MUSIC("wonder", "playful", "tension", "triumph"),
 ["city", "fresh", "water", "spring", "hills", "pumps", "electricity", "gravity", "channel", "slopes", "centimeters", "valley", "climb", "bridge", "arches", "cement", "taller", "cover", "fountains", "baths", "thousand", "Roman"], [
 shot(0, "A thirsty hilltop city with a dry fountain; far across a valley, a spring in the hills",
      ROME([G("#9ad8ff", 3, 0.9, pos=[-34, 8.6, -2]), BOX([1.6, 0.6, 1.6], "#c8b48a", pos=[26, 7.7, 2])], focus=[6, 7, 0], dist=48, height=8), {"type": "push", "a": 0.2, "from": 1.05, "to": 0.92}, EV(),
      [CHIP("FRESH WATER?", "fresh", "#2a8ad8"), CHIP("SPRING: FAR AWAY", "hills", "#2a9a4a", y=0.22)], [S("city", "murmur", -14), S("water", "gulp", -12), S("hills", "whoosh", -10)], amb={"name": "wind", "gain": -24}),
 shot(1, "No pumps, no power: just gravity pulling water downhill",
      ROME([AQ(A(channel=0.3, water=0.3))], focus=[-24, 8, 0], dist=20, height=5), {"type": "push", "a": 0.5, "from": 1.05, "to": 0.95}, EV(),
      [CHIP("NO PUMPS ✕", "pumps", "#d0302a"), CHIP("GRAVITY ↓", "gravity", "#2a9a4a", y=0.22)], [S("pumps", "record_scratch", -12), S("gravity", "slide_down", -8)], amb={"name": "wind", "gain": -24}),
 shot(2, "A stone channel is laid from the spring, sloping very gently downhill, water flowing in it",
      ROME([AQ(A(water=["slopes", 0, 0.3]), {"channel": ["channel", 0, 0.32]})], focus=[-22, 8, 0], dist=16, height=3), {"type": "slide", "a": 0.4, "from": -1, "to": 0.8}, EV(("channel", "channel", 2.2), ("slopes", "slopes", 2.0)),
      [CHIP("TINY SLOPE", "centimeters", "#2a6aff")], [S("channel", "knock", -8), S("slopes", "swish", -10), S("centimeters", "tick", -8)], amb={"name": "wind", "gain": -24}),
 shot(3, "The channel reaches the valley edge; water would just pour down and never climb back",
      ROME([AQ(A(channel=0.32, water=0.32)), P("stream", pos=[-12.2, 4, 0], rx=1.5708, o={"size": [1, 8], "speed": 1.8, "color": "#7ad0f8"}, call={"amount": ["valley", 0, 1]})], focus=[-6, 5, 0], dist=30, height=6),
      {"type": "push", "a": 0.5, "from": 1.0, "to": 0.92}, EV(("valley", "valley", 0.8)), [CHIP("VALLEY!", "valley", "#d0302a"), CHIP("CAN'T CLIMB BACK", "climb", "#5a5a6a", y=0.22)],
      [S("valley", "dun_dun", -10), S("rush", "swish", -8), S("climb", "sad_trombone", -14)], amb={"name": "wind", "gain": -24}),
 shot(4, "Arch after arch, a stone bridge grows across the valley",
      ROME([AQ(A(channel=0.32, water=0.32), {"tier1": ["bridge", 0, 1], "tier2": ["arches", 0, 1]})], focus=[0, 4, 0], dist=40, height=6), {"type": "orbit", "a": 0.3, "from": -0.2, "to": 0.2}, EV(("bridge", "bridge", 1.8), ("arches", "straight", 1.6)),
      [CHIP("STONE ARCHES", "arches", "#8a5a2a")], [S("bridge", "knock", -8), S("arches", "slide_up", -8), S("across", "ding", -10)], amb={"name": "wind", "gain": -24}),
 shot(5, "Close on one arch: force arrows run around the curve and down into the piers",
      ROME([AQ(A(tier1=1, tier2=1, channel=1, water=1)), *[P("arrow", pos=[x, 4.0, 1.0], rz=rz, o={"len": 1.4, "color": "#ff7a2a", "r": 0.12}, show="outward", pop=True) for x, rz in ((-3.2, -2.4), (-0.8, -0.74))]], focus=[-2, 3, 0], dist=10, height=1),
      {"type": "push", "a": 0.15, "from": 1.05, "to": 0.92}, EV(("outward", "outward", 0.6)), [CHIP("OUTWARD + DOWN", "outward", "#d08a00"), CHIP("NO CEMENT", "cement", "#2a9a4a", y=0.22)],
      [S("outward", "swish", -8), S("cement", "ding", -8)], inn={"type": "zoom"}),
 shot(6, "A second row of smaller arches stacks on top, lifting the channel higher",
      ROME([AQ(A(tier1=1, channel=1, water=1), {"tier2": ["taller", 0.2, 1]})], focus=[0, 5, 0], dist=24, height=2), {"type": "crane", "a": 0.6, "from": -1, "to": 4}, EV(("taller", "Stack", 2.0)),
      [CHIP("2 TIERS", "taller", "#2a6aff")], [S("Stack", "knock", -8), S("taller", "slide_up", -8)], amb={"name": "wind", "gain": -24}),
 shot(7, "The channel gets a stone cover; water flows into the city and the fountain springs to life",
      ROME([AQ(A(tier1=1, tier2=1, channel=1, water=1), {"cover": ["cover", 0, 1]}), FOUNT(["fountains", 0, 1]), BOX([1.6, 0.6, 1.6], "#c8b48a", pos=[26, 7.7, 2])], focus=[18, 8, 2], dist=20, height=6),
      {"type": "push", "a": 0.7, "from": 1.05, "to": 0.92}, EV(("cover", "cover", 1.6), ("fountains", "fountains", 0.6)), [CHIP("COVERED = CLEAN", "cover", "#5a5a6a"), CHIP("FOUNTAINS + BATHS", "fountains", "#2a8ad8", y=0.22)],
      [S("cover", "slide_up", -10), S("fountains", "swish", -6), S("baths", "cheer", -14)], amb={"name": "wind", "gain": -24}),
 shot(8, "Two thousand years later: the weathered arches still stand in the green valley",
      ROME([AQ(A(tier1=1, tier2=1, channel=1, cover=1))], time="golden", focus=[0, 5, 0], dist=28, height=1), {"type": "orbit", "a": -0.4, "from": 0, "to": 0.5}, EV(),
      [CHIP("2,000 YEARS LATER", "thousand", "#d0a000")], [S("still", "clock", -10), S("thousand", "riser", -12)], amb={"name": "wind", "gain": -24}),
 shot(9, "Golden hour: the full aqueduct, spring to city, water running",
      ROME([AQ(A(tier1=1, tier2=1, channel=1, water=1, cover=1)), FOUNT(1)], time="golden", focus=[0, 6, 0], dist=56, height=12),
      {"type": "pull", "a": 0.35, "from": 0.85, "to": 1.0}, EV(), [CHIP("ROMAN AQUEDUCT", "Roman", "#d0a000")], [S("congratulations", "applause", -12), S("Roman", "stinger", -8)], amb={"name": "wind", "gain": -24}, inn={"type": "fade", "dur": 0.4}),
])

# ======================= SUBWAY =======================
def STREET(extra=(), time="day", cars=True, **k):
    props = [P("house", rep={"n": 6, "area": [4, 36]}, at=[s * 9, 0], ry=s * 1.5708, s=1.4, seed=7 + s, jitter=False) for s in (-1, 1)]
    props += [BOX([5, h, 5], c, pos=[s * 14, h / 2, z]) for s in (-1, 1) for z, h, c in ((-14, 12, "#b8a898"), (-4, 16, "#9aa8b8"), (6, 10, "#c8b8a0"), (15, 14, "#a8a8b0"))]
    if cars: props += [P("car", pos=[x, 0.2, z], ry=0, s=0.8, seed=i) for i, (x, z) in enumerate(((-4.5, -14), (-4.5, -8), (-4.5, -2), (-4.5, 4), (-4.5, 10), (4.5, -12), (4.5, -6), (4.5, 0), (4.5, 6), (4.5, 12), (-1.5, -11), (-1.5, 1), (1.5, -5), (1.5, 8)))]
    return {"time": time, **(BLUESKY if time == "day" else {}), "terrain": False, "props": props + list(extra), "focus": [0, -2, 6], "dist": 34, "height": 8, **k}
SW = lambda done, active=None, **k: KIT("subway", done, active, **{"pos": [0, 0, 0], **k})
U0 = {"dig": 0, "collapse": 0, "walls": 0, "box": 0, "cover": 0, "shaft": 0, "station": 0, "train": 0}
U = lambda **kw: {**U0, **kw}
SEC = dict(focus=[0, -3.5, 20], dist=24, height=2)  # looking at the cut face
PLANS["eng-subway"] = plan(MUSIC("tension", "playful", "wonder", "triumph"),
 ["jammed", "traffic", "roads", "underground", "trench", "street", "collapse", "concrete", "walls", "box", "tracks", "cover", "road", "dark", "stuffy", "fans", "shafts", "rooms", "stairs", "trains", "thousands", "subway"], [
 shot(0, "A city street jammed bumper to bumper",
      STREET([SW(U())], focus=[0, 1, 0], dist=30, height=12), {"type": "push", "a": 0.4, "from": 1.05, "to": 0.92}, EV(),
      [CHIP("JAMMED", "jammed", "#d0302a"), CHIP("NO ROOM", "roads", "#5a5a6a", y=0.22)], [S("jammed", "car_horn", -10), S("traffic", "car_horn", -12), S("roads", "dun_dun", -10)], amb={"name": "city", "gain": -18}),
 shot(1, "The camera drops to reveal the earth under the street in cross-section",
      STREET([SW(U())], **SEC), {"type": "crane", "a": 0, "from": 14, "to": 2}, EV(), [CHIP("GO UNDERGROUND ↓", "underground", "#2a6aff")], [S("underground", "slide_down", -8)], amb={"name": "city", "gain": -24}),
 shot(2, "A long trench is dug down the middle of the street",
      STREET([SW(U(), {"dig": ["trench", 0, 1]})], cars=False, **SEC), {"type": "push", "a": 0.15, "from": 1.05, "to": 0.95}, EV(("trench", "dig", 2.4)),
      [CHIP("TRENCH", "trench", "#8a5a2a")], [S("dig", "punch", -10), S("trench", "slide_down", -8)], amb={"name": "city", "gain": -26}),
 shot(3, "Dirt caves in from the sides; then concrete walls are driven into the ground",
      STREET([SW(U(dig=1, collapse=["collapse", 0, 1]), {"walls": ["walls", 0, 1]})], cars=False, **SEC), {"type": "push", "a": 0.15, "from": 1.0, "to": 0.92, "shake": [{"at": "collapse", "amp": 0.35, "dur": 0.8}]},
      EV(("collapse", "collapse", 1.0), ("walls", "walls", 1.4)), [STAMP("CAVE-IN!", "collapse", "#ff5a3a"), CHIP("CONCRETE WALLS", "walls", "#5a5a6a", y=0.22)],
      [S("collapse", "impact", -6), S("walls", "knock", -6), S("ground", "slide_down", -10)], amb={"name": "city", "gain": -26}),
 shot(4, "A concrete box tunnel is built in the trench, with rails along the floor",
      STREET([SW(U(dig=1, walls=1), {"box": ["box", 0, 1]})], cars=False, **SEC), {"type": "push", "a": 0.1, "from": 1.0, "to": 0.9}, EV(("box", "box", 1.6)),
      [CHIP("CONCRETE BOX", "box", "#5a5a6a"), CHIP("TRACKS", "tracks", "#8a8a9a", y=0.22)], [S("box", "slide_up", -8), S("tracks", "knock", -8)], inn={"type": "zoom"}),
 shot(5, "The trench is filled back over the box and the road returns, traffic rolling again",
      STREET([SW(U(dig=1, walls=1, box=1), {"cover": ["cover", 0, 1]})], cars=True, focus=[0, -2.5, 18], dist=30, height=6), {"type": "crane", "a": 0.25, "from": 2, "to": 9}, EV(("cover", "cover", 2.0)),
      [CHIP("COVER IT UP", "cover", "#8a5a2a"), CHIP("ROAD BACK ✓", "road", "#2a9a4a", y=0.22)], [S("cover", "slide_up", -8), S("road", "carpass", -10), S("happened", "ding", -10)], amb={"name": "city", "gain": -22}),
 shot(6, "Underground is dark and stuffy; a ventilation shaft and fan pull fresh air down",
      STREET([SW(U(dig=1, walls=1, box=1, cover=1), {"shaft": ["fans", 0, 1]}), P("jet", pos=[-5.6, 0.6, -6], o={"n": 90, "spread": [0.4, 0.2, 0.4], "vel": [0, -3.2, 0], "g": -1, "life": 1.6, "size": 0.3, "color": "#cfefff"}, call={"amount": ["shafts", 0, 1]})], **SEC),
      {"type": "orbit", "a": -0.25, "from": 0, "to": 0.3}, EV(("fans", "fans", 1.0), ("shafts", "shafts", 0.6)), [CHIP("DARK + STUFFY", "stuffy", "#5a5a6a"), CHIP("FRESH AIR ↓", "shafts", "#2a8ad8", y=0.22)],
      [S("stuffy", "gulp", -12), S("fans", "hum", -8), S("shafts", "wind", -10)], amb={"name": "city", "gain": -26}),
 shot(7, "A bright station room opens out beside the tunnel, with stairs up to the street",
      STREET([SW(U(dig=1, walls=1, box=1, cover=1, shaft=1), {"station": ["rooms", 0, 1]})], focus=[-5, -4, 16], dist=20, height=2), {"type": "push", "a": -0.35, "from": 1.05, "to": 0.92}, EV(("rooms", "rooms", 1.0)),
      [CHIP("STATION", "rooms", "#d0a000"), CHIP("STAIRS ↑", "stairs", "#2a6aff", y=0.22)], [S("rooms", "pop", -6), S("stairs", "footstep", -8)], amb={"name": "murmur", "gain": -24}, inn={"type": "zoom"}),
 shot(8, "A train glides through the tunnel beneath the traffic jam above",
      STREET([SW(U(dig=1, walls=1, box=1, cover=1, shaft=1, station=1, train=1))], focus=[0, -3, 18], dist=22, height=1), {"type": "slide", "a": 0.2, "from": -1, "to": 1}, EV(),
      [CHIP("BELOW THE TRAFFIC", "beneath", "#2a9a4a"), CHIP("THOUSANDS OF PEOPLE", "thousands", "#2a6aff", y=0.22)], [S("trains", "car_drive", -8), S("thousands", "murmur", -12)], amb={"name": "city", "gain": -22}),
 shot(9, "Dusk: city lights above, a lit train racing through the cutaway below",
      STREET([SW(U(dig=1, walls=1, box=1, cover=1, shaft=1, station=1, train=1))], time="golden", focus=[0, -2, 14], dist=34, height=6),
      {"type": "pull", "a": 0.35, "from": 0.85, "to": 1.0}, EV(), [CHIP("SUBWAY", "subway", "#d0302a")], [S("congratulations", "applause", -12), S("subway", "stinger", -8)], amb={"name": "city", "gain": -22}, inn={"type": "fade", "dur": 0.4}),
])

# ======================= HOOVER DAM =======================
def CANYON(extra=(), time="day", **k):
    props = [P("valley", pos=[0, 0, 0], o={"len": 60, "w": 9, "h": 9, "z0": -36, "rock": "#b87a4a", "grass": "#c89a5a", "rocks": 30})] + list(extra)
    return {"time": time, **(BLUESKY if time == "day" else {}), "palette": "desert", "hills": 30, "flat": 40, "props": props, "focus": [0, 4, -8], "dist": 22, "height": 5, **k}
RIVER = lambda amt=1.0, **k: P("stream", pos=[0, -0.1, -6], o={"size": [9, 60], "speed": 1.4}, call={"amount": amt}, **k)
LAKE = lambda lv: P("pool", pos=[0, -0.4, -22], o={"size": [9.2, 28], "level": 0.3}, call={"level": lv})
AD = lambda done, active=None, **k: KIT("archdam", done, active, **{"pos": [0, -0.4, -7.6], **k})
H0 = {"mono": 0, "heat": 0, "crack": 0, "blocks": 0, "pipes": 0, "cool": 1}
HH = lambda **kw: {**H0, **kw}
HOLES = lambda: [P("glow", pos=[x, 1.2, z], o={"color": "#1a1210", "size": 2.2, "opacity": 0.9}) for x in (-4.4, 4.4) for z in (-14, 2)]
PLANS["eng-hoover"] = plan(MUSIC("tension", "wonder", "playful", "triumph"),
 ["raging", "river", "canyon", "dry", "four", "tunnels", "around", "concrete", "heats", "hundred", "cracking", "blocks", "bricks", "pipes", "ice", "months", "century", "curve", "arch", "walls", "locking", "lake", "millions", "turbines", "power", "three", "Hoover"], [
 shot(0, "A raging river roars through a deep desert canyon",
      CANYON([RIVER(1.0), P("jet", pos=[0, 0, -4], o={"n": 200, "spread": [8, 0.2, 16], "vel": [0, 0.6, 3], "g": 4, "life": 0.8, "size": 0.25, "color": "#e8f6ff"})], focus=[0, 2, -8], dist=20, height=5),
      {"type": "push", "a": 0.12, "from": 1.1, "to": 0.95}, EV(), [CHIP("RAGING RIVER", "raging", "#2a8ad8")], [S("raging", "whoosh", -8), S("canyon", "wind", -12)], amb={"name": "rain", "gain": -20}),
 shot(1, "Four tunnels are blasted through the canyon walls; the river is sent around and the bed runs dry",
      CANYON([RIVER(["around", 1, 0.05]), *HOLES(), *[P("jet", pos=[x * 3.8, 0.6, -14], o={"n": 80, "spread": [0.3, 0.3, 1], "vel": [x * 2.5, 0, 0], "g": 2, "life": 0.6, "size": 0.3, "color": "#bfe6ff"}, call={"amount": ["around", 0, 1]}) for x in (-1, 1)]], focus=[0, 2, -10], dist=22, height=7),
      {"type": "push", "a": 0.12, "from": 1.05, "to": 0.92, "shake": [{"at": "blast", "amp": 0.4, "dur": 0.6}]}, EV(("around", "around", 1.6)), [CHIP("4 TUNNELS", "tunnels", "#5a5a6a"), CHIP("RIVER DIVERTED", "around", "#2a8ad8", y=0.22)],
      [S("blast", "impact", -4), S("tunnels", "punch", -10), S("around", "swish", -8)], amb={"name": "rain", "gain": -24}),
 shot(2, "One giant pour of concrete glows hot, then cracks as it cools and shrinks",
      CANYON([AD(HH(heat=1), {"mono": ["concrete", 0, 1], "crack": ["cracking", 0, 1]})], focus=[0, 4, -7], dist=26, height=5), {"type": "push", "a": 0.12, "from": 1.05, "to": 0.92, "shake": [{"at": "cracking", "amp": 0.3, "dur": 0.6}]},
      EV(("concrete", "pour", 1.6), ("cracking", "cracking", 1.2)), [CHIP("HOT!", "heats", "#ff5a1a"), CHIP("100+ YEARS TO COOL", "hundred", "#d0302a", y=0.22), STAMP("CRACK!", "cracking", "#ff5a3a")],
      [S("pour", "slide_up", -10), S("heats", "flash", -10), S("cracking", "glass_break", -8)]),
 shot(3, "Instead, the dam rises as a grid of separate blocks, like giant bricks",
      CANYON([AD(HH(cool=0.3), {"blocks": ["blocks", 0, 0.55]})], focus=[0, 3, -7], dist=20, height=5), {"type": "orbit", "a": 0.12, "from": -0.2, "to": 0.2}, EV(("blocks", "blocks", 2.2)),
      [CHIP("BLOCKS", "blocks", "#5a5a6a")], [S("blocks", "knock", -8), S("bricks", "knock", -8)]),
 shot(4, "Glowing blue cooling pipes thread through every block, carrying ice-cold water",
      CANYON([AD(HH(blocks=0.75, cool=0.2), {"pipes": ["pipes", 0, 1]})], focus=[0, 3.5, -6], dist=12, height=2), {"type": "push", "a": 0.12, "from": 1.05, "to": 0.92}, EV(("pipes", "pipes", 1.2)),
      [CHIP("STEEL PIPES", "pipes", "#5a5a6a"), CHIP("ICE-COLD WATER ❄", "ice", "#2a8ad8", y=0.22)], [S("pipes", "pop", -6), S("ice", "shimmer", -8)], inn={"type": "zoom"}),
 shot(5, "The orange heat drains out of the blocks; they cool in months",
      CANYON([AD(HH(blocks=1, pipes=1), {"cool": ["months", 0.2, 1]})], focus=[0, 4, -7], dist=19, height=4.5), {"type": "orbit", "a": 0.0, "from": 0, "to": 0.4}, EV(("months", "months", 2.0)),
      [CHIP("MONTHS, NOT A CENTURY", "months", "#2a9a4a")], [S("months", "slide_down", -10), S("century", "ding", -8)]),
 shot(6, "Seen from above, the dam curves upstream like an arch, pressing into the canyon walls",
      CANYON([AD(HH(blocks=1)), LAKE(3.0), *[P("arrow", pos=[x, 9.6, -7 + abs(x) * 0.3], ry=ry, o={"len": 2.0, "color": "#ff6a2a", "r": 0.16}, show="walls", pop=True) for x, ry in ((-2.8, 3.1416 - 0.35), (2.8, 0.35))]], focus=[0, 4, -7], dist=24, height=24),
      {"type": "top"}, EV(("walls", "walls", 0.6)), [CHIP("ARCH", "arch", "#2a6aff"), CHIP("PUSHED INTO THE WALLS", "walls", "#d08a00", y=0.22)], [S("curve", "swish", -8), S("walls", "impact", -8), S("locking", "ding", -10)]),
 shot(7, "Behind the dam, the river fills a huge blue lake",
      CANYON([AD(HH(blocks=1)), LAKE(["lake", 0.3, 8.4]), RIVER(0.15)], focus=[0, 6, -14], dist=30, height=9), {"type": "push", "a": 0.12, "from": 1.05, "to": 0.92}, EV(("lake", "fills", 3.0)),
      [CHIP("HUGE LAKE", "lake", "#2a8ad8"), CHIP("MILLIONS OF PEOPLE", "millions", "#2a9a4a", y=0.22)], [S("fills", "slide_up", -8), S("millions", "cheer", -14)], amb={"name": "rain", "gain": -26}),
 shot(8, "Inside the powerhouse at the base, turbines spin and power lines head out",
      CANYON([AD(HH(blocks=1)), LAKE(8.4), *[P("generator", pos=[x, -0.4, 4], ry=-1.5708, anim={"on": 1}, s=0.8) for x in (-2.5, 0, 2.5)], *[P("tower", pos=[x, 9, 14], s=0.6) for x in (-8, 8)]], focus=[0, 1, 3], dist=12, height=3),
      {"type": "orbit", "a": 0.12, "from": 0, "to": 0.4}, EV(), [CHIP("TURBINES", "turbines", "#d0a000"), CHIP("POWER FOR 3 STATES", "three", "#2a6aff", y=0.22)], [S("turbines", "powerup", -8), S("power", "buzz", -12)]),
 shot(9, "Golden hour: the curved concrete dam holds back the blue lake in the desert canyon",
      CANYON([AD(HH(blocks=1)), LAKE(8.4), RIVER(0.15)], time="golden", focus=[0, 5, -8], dist=30, height=8),
      {"type": "pull", "a": 0.12, "from": 0.85, "to": 1.0}, EV(), [CHIP("HOOVER DAM", "Hoover", "#d0a000")], [S("congratulations", "applause", -12), S("Hoover", "stinger", -8)], amb={"name": "rain", "gain": -26}, inn={"type": "fade", "dur": 0.4}),
])

if __name__ == "__main__":
    only = sys.argv[1:] or list(PLANS)
    for name in only:
        out = os.path.join(ROOT, "projects", name, "story", "plan.json"); os.makedirs(os.path.dirname(out), exist_ok=True)
        json.dump(PLANS[name], open(out, "w"), indent=1, ensure_ascii=False); print("wrote", out)
