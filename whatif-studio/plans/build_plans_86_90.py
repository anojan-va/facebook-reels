#!/usr/bin/env python3
"""Writes story/plan.json for Reels 86-90 (What-If 3D Studio, plan-driven shots)."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_plans import kin, S, P, crowd, WH, ROOT, OFFICE, bub

PLANS = {}

# ---------------------------------------------------------------- 86 BIG SUN
PLANS["what-if-big-sun"] = {"hook": {"line": "THE SUN WAS", "hi": "TWICE AS BIG?"}, "style": "cosmic",
 "highlight": ["double", "ten", "boil", "venus", "three", "ultraviolet", "billion", "complex", "here"],
 "music": [{"at": 0, "mood": "wonder", "intensity": 0.6}, {"at": 2, "mood": "tension", "intensity": 0.8}, {"at": 4, "mood": "mystery", "intensity": 0.6}, {"at": 6, "mood": "dark", "intensity": 0.6}, {"at": 8, "mood": "epic", "intensity": 0.6}],
 "shots": [
  {"line": 0, "scene": "The Sun swells to twice its size beside a small Earth", "world": "space", "w": {"phase": 2.4, "r": 1.2, "sun": True, "sunR": 1.2, "sunAt": [-9, 5, -30], "sunGrowEv": "grow", "sunGrowTo": 2, "focus": [-3, 1.5, -8], "dist": 22, "height": 1},
   "cam": {"type": "pull", "from": 0.9, "to": 1.2}, "events": [{"e": "grow", "at": "twice", "dur": 1.0}], "sfx": [S(0, "riser", -12, 1.6), S("twice", "powerup", -6), S("big", "boom_real", -10)]},
  {"line": 1, "scene": "Close on the blazing Sun, glare flaring", "world": "space", "w": {"earth": False, "sun": True, "sunR": 1.6, "sunAt": [0, 0, 0], "sunGrowEv": "flare", "sunGrowTo": 1.6, "dist": 34, "height": 2},
   "cam": {"type": "push", "from": 1.1, "to": 0.9}, "in": {"type": "flash", "dur": 0.4}, "events": [{"e": "flare", "at": "brighter", "dur": 1.0}],
   "gfx": [{"t": "ct", "from": 1, "to": 10, "suffix": "X BRIGHTER", "at": "ten", "dur": 0.9, "y": 0.2}, {"t": "flash", "at": "brighter", "dur": 0.3}], "sfx": [S("double", "whoosh", -10), S("ten", "counter", -8), S("brighter", "impact", -6)]},
  {"line": 2, "scene": "A coast under a blazing sky as the ocean steams and drains", "world": "land", "w": {"time": "golden", "palette": "desert", "hills": 14, "water": "#2a6a88", "riseEv": "boil", "riseBy": -1.2,
     "fog": [80, 600], "props": [P("smoke", rep={"n": 5, "area": [30, 6]}, at=[0, -14], o={"count": 50}, seed=3)], "focus": [0, 0, -8], "dist": 20, "height": 7},
   "cam": {"type": "slide", "h": 4}, "in": {"type": "whip", "dir": 1}, "events": [{"e": "boil", "at": "boil", "dur": 2.4}],
   "gfx": [{"t": "tint", "color": "#ff4010", "at": "heat", "a": 0.25}, kin("THE OCEANS BOIL AWAY", ["BOIL"], at="oceans", color="#ff7a2a")], "sfx": [S("heat", "riser", -10, 1.2), S("boil", "slide_down", -8)], "amb": {"name": "wind", "gain": -16}},
  {"line": 3, "scene": "Earth becomes a scorched, cracked lava world", "world": "space", "w": {"earth": False, "props": [P("planet", pos=[0, 0, 0], o={"type": "lava", "r": 2}, spinY=0.1, name="rock")], "dist": 9, "height": 0.6},
   "cam": {"type": "orbit", "from": -0.3, "to": 0.3}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "stamp", "text": "SCORCHED LIKE VENUS", "at": "venus", "y": 0.2, "size": 76, "color": "#ff7a2a"}], "sfx": [S("scorched", "boom_real", -10), S("venus", "stinger", -8)]},
  {"line": 4, "scene": "Top-down solar system: Earth slides outward past Mars", "world": "space", "w": {"earth": False, "sun": True, "sunR": 0.8, "sunAt": [0, 0, 0],
     "props": [P("earth", pos=[5, 0, 0], o={"r": 0.9}, move=["out", [11, 0, 0]], name="me"), P("planet", pos=[9, 0, -2], o={"type": "mars", "r": 0.7}, name="mars")], "focus": [9, 0, 0], "dist": 26, "height": 22},
   "cam": {"type": "push", "from": 1.05, "to": 0.95}, "in": {"type": "cut"}, "events": [{"e": "out", "at": "farther", "dur": 2.4}],
   "gfx": [{"t": "call", "anchor": "mars", "text": "MARS", "at": 0.3, "dx": -140, "dy": -200}, {"t": "ct", "from": 1, "to": 3, "suffix": "X FARTHER", "at": "three", "dur": 0.8, "y": 0.2}], "sfx": [S("farther", "whoosh", -8), S("mars", "ding", -10)]},
  {"line": 5, "scene": "A blue-white Sun glares down; a man shields his eyes under violet light", "world": "land", "w": {"time": "day", "palette": "desert", "hills": 12, "props": [P("person", at=[0, 0], ry=0.2, anim={"think": 1}, seed=2), P("house", rep={"n": 3, "area": [16, 4]}, at=[0, -8], seed=4)], "focus": [0, 1.5, 0], "dist": 7, "height": 1.2},
   "cam": {"type": "low", "h": 0.8, "up": 2}, "in": {"type": "whip", "dir": -1},
   "gfx": [{"t": "tint", "color": "#a040ff", "at": "ultraviolet", "a": 0.22}, {"t": "flash", "at": "whiter", "dur": 0.3}, kin("WHITER • MORE UV", ["UV"], at="whiter", color="#c87aff")], "sfx": [S("whiter", "shimmer", -6), S("blasting", "impact", -8)]},
  {"line": 6, "scene": "The giant Sun flickers toward the end of its life; years counting down", "world": "space", "w": {"earth": False, "sun": True, "sunR": 1.6, "sunAt": [0, 0, 0], "sunColor": "#ff7a3a", "sunGrowEv": "end", "sunGrowTo": 0.35, "dist": 90, "height": 3},
   "cam": {"type": "push", "from": 1.1, "to": 0.85}, "in": {"type": "fade", "dur": 0.4}, "events": [{"e": "end", "at": "billion", "dur": 2.0}],
   "gfx": [{"t": "ct", "from": 10, "to": 1, "suffix": " BILLION YRS", "label": "LIFESPAN", "at": "billion", "dur": 1.2, "y": 0.2}], "sfx": [S("faster", "slowmo", -10), S("billion", "counter", -8)], "amb": {"name": "hum", "gain": -22}},
  {"line": 7, "scene": "A barren, empty desert planet with no life", "world": "land", "w": {"time": "apocalypse", "palette": "desert", "hills": 22, "props": [P("box", rep={"n": 10, "area": [40, 30]}, at=[0, -10], o={"size": [1.4, 1.0, 1.2], "color": "#8a5a3a"}, rj=3, seed=2)], "focus": [0, 2, -6], "dist": 16, "height": 3},
   "cam": {"type": "slide", "h": 3}, "in": {"type": "cut"},
   "gfx": [kin("NO TIME FOR LIFE", ["LIFE"], at="complex", color="#ff3b3b"), {"t": "xmark", "at": "evolve", "y": 0.45, "r": 90}], "sfx": [S("complex", "dun_dun", -8), S("evolve", "record_scratch", -10)], "amb": {"name": "wind", "gain": -16}},
  {"line": 8, "scene": "Our real Sun and a living blue Earth; slow pull back", "world": "space", "w": {"phase": 2.2, "sun": True, "sunR": 1.6, "sunAt": [-30, 8, -60], "moon": True},
   "cam": {"type": "pull", "from": 0.8, "to": 1.3, "a": 0.3}, "in": {"type": "fade", "dur": 0.4},
   "gfx": [kin("THE REASON WE'RE HERE", ["HERE"], y=0.2, at="reasons"), {"t": "check", "at": "here", "y": 0.42, "r": 80}], "sfx": [S("size", "angelic", -12), S("here", "ding", -6)]},
 ]}

# ---------------------------------------------------------------- 87 COLD SHOWER
def bath(anim=None, extra=(), **k):
    return {"kind": "bathroom", "props": [P("box", pos=[0, 2.9, -0.4], o={"size": [0.6, 0.08, 0.6], "color": "#c8ccd0"}), P("box", pos=[0, 2.9, -1.0], o={"size": [0.08, 0.08, 1.2], "color": "#c8ccd0"}),
             P("shower", pos=[0, 0.1, -0.1], o={"h": 2.8, "count": 1800, "area": 1.4}, name="water"), P("glow", pos=[0, 2.75, -0.4], o={"color": "#bfe8ff", "size": 1.4, "opacity": 0.5}), P("person", at=[0, 0], ry=0, anim=anim or {"shiver": 1}, seed=3, name="me", o={"shirt": "#f1c7a0", "pants": "#2c6fbf"})] + list(extra),
            "focus": [0, 1.8, 0], "dist": 6, "height": 1.4, **k}
PLANS["what-if-cold-shower"] = {"hook": {"line": "YOU TOOK A", "hi": "COLD SHOWER DAILY?"}, "style": "cosmic",
 "highlight": ["shock", "gasp", "heart", "noradrenaline", "adapt", "thirty", "mood", "risky", "dare"],
 "music": [{"at": 0, "mood": "playful", "intensity": 0.55}, {"at": 1, "mood": "action", "intensity": 0.75}, {"at": 4, "mood": "hopeful", "intensity": 0.55}, {"at": 7, "mood": "tension", "intensity": 0.6}, {"at": 8, "mood": "playful", "intensity": 0.6}],
 "shots": [
  {"line": 0, "scene": "A man under an icy shower, shivering", "world": "room", "w": bath(),
   "cam": {"type": "push", "from": 1.3, "to": 0.9}, "gfx": [{"t": "tint", "color": "#2a80ff", "at": "cold", "a": 0.2}], "sfx": [S(0, "riser", -12, 1.4), S("cold", "freeze", -6)], "amb": {"name": "rain", "gain": -14}},
  {"line": 1, "scene": "The cold hits: he jolts with arms up, gasping", "world": "room", "w": bath(anim={"armsUp": 1, "shiver": 1}, dist=4.2),
   "cam": {"type": "push", "shake": [{"at": "shock", "amp": 0.6, "dur": 0.8}]}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "stamp", "text": "GASP!", "at": "gasp", "y": 0.22, "size": 120, "color": "#3fe0ff"}, {"t": "flash", "at": "shock", "dur": 0.25}], "sfx": [S("shock", "shock_effect", -6), S("gasp", "gasp_man", -4)], "amb": {"name": "rain", "gain": -14}},
  {"line": 2, "scene": "A heart racing faster", "world": "body", "w": {"kind": "heart"}, "cam": {"type": "push", "d": 9, "h": 0.4}, "in": {"type": "whip", "dir": 1},
   "gfx": [{"t": "steps", "items": [{"label": "↑", "text": "HEART RATE"}, {"label": "↓", "text": "VESSELS TIGHTEN"}], "at": "heart", "every": 1.2, "y": 0.16}], "sfx": [S(0.1, "heartbeat", -2, 2.8), S("tighten", "slide_down", -10)]},
  {"line": 3, "scene": "Neurons light up with a rush of signals", "world": "body", "w": {"kind": "neuron", "focus": [4, 0, -1], "dist": 12}, "cam": {"type": "orbit", "from": -0.4, "to": 0.3, "h": 1.2}, "in": {"type": "zoom"},
   "gfx": [{"t": "chip", "text": "NORADRENALINE RUSH", "at": "noradrenaline", "align": "center", "y": 0.2, "bg": "#3a7aff"}, kin("WIDE AWAKE", ["AWAKE"], at="wide", y=0.3, color="#ffd23f")], "sfx": [S("rush", "zip_away", -8), S("awake", "powerup", -8)], "amb": {"name": "hum", "gain": -24}},
  {"line": 4, "scene": "Weeks later: calm and relaxed under the same cold water", "world": "room", "w": bath(anim={"armsUp": 0}),
   "cam": {"type": "orbit", "from": 0.4, "to": -0.2, "h": 1.8}, "in": {"type": "fade", "dur": 0.4},
   "gfx": [{"t": "bar", "label": "COLD SHOCK", "value": 0.18, "vt": "FADING", "at": "adapt", "color": "#3fe0ff", "y": 0.22}], "sfx": [S("weeks", "clock", -10), S("fade", "ding", -8)], "amb": {"name": "rain", "gain": -16}},
  {"line": 5, "scene": "A busy office, almost every desk filled", "world": "room", "w": OFFICE(), "cam": {"type": "push", "h": 2.6}, "in": {"type": "whip", "dir": -1},
   "gfx": [{"t": "ct", "from": 0, "to": 30, "suffix": "%", "label": "FEWER SICK DAYS", "at": "thirty", "dur": 0.9, "y": 0.2}], "sfx": [S("study", "blip", -10), S("thirty", "counter", -8)], "amb": {"name": "murmur", "gain": -22}},
  {"line": 6, "scene": "Out in the morning sun, he cheers full of energy", "world": "land", "w": {"time": "golden", "hills": 14, "props": [P("person", at=[0, 0], ry=0.2, anim={"cheer": 1}, seed=3), P("tree", rep={"n": 8, "area": [30, 8]}, at=[0, -12], seed=2, s=1.4)], "focus": [0, 1.5, 0], "dist": 7},
   "cam": {"type": "low", "h": 0.8, "up": 1.6}, "in": {"type": "flash", "dur": 0.3}, "gfx": [kin("MORE MOOD & ENERGY", ["ENERGY"], at="boosts")], "sfx": [S("boosts", "powerup", -8), S("energy", "cheer", -14)]},
  {"line": 7, "scene": "Warning: a weak heart, caution banner", "world": "body", "w": {"kind": "heart", "weakEv": "weak"}, "cam": {"type": "push", "d": 9}, "in": {"type": "cut"}, "events": [{"e": "weak", "at": "risky", "dur": 1.0}],
   "gfx": [{"t": "stamp", "text": "WON'T MELT FAT", "at": "melt", "y": 0.2, "size": 80, "color": "#ff3b3b"}, {"t": "banner", "text": "HEART PROBLEMS? BE CAREFUL  •  ", "at": "risky", "y": 0.34, "color": "#ff3b3b"}],
   "sfx": [S("melt", "record_scratch", -10), S("risky", "dun_dun", -8)]},
  {"line": 8, "scene": "Hand on the tap: the shower turns ice blue", "world": "room", "w": bath(anim={"wave": 1}, dist=6.5),
   "cam": {"type": "push", "from": 1.1, "to": 0.85}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [kin("WOULD YOU DARE?", ["DARE"], y=0.2, at="dare", color="#3fe0ff"), {"t": "tint", "color": "#2a80ff", "at": "cold", "a": 0.22}], "sfx": [S("dare", "dun_dun", -10), S("cold", "freeze", -6)], "amb": {"name": "rain", "gain": -14}},
 ]}

# ---------------------------------------------------------------- 88 FAST FOOD
def meal(anim=None, extra=(), n=1, **k):
    food = [P("table", at=[0, 0], o={"color": "#c8a878", "r": 1.6}), P("burger", at=[0, 0.3], y=1.06, name="burger"), P("fries", at=[0.75, 0.1], y=1.06), P("cup", at=[-0.75, 0.0], y=1.06)]
    return {"kind": "home", "props": food + [P("person", at=[0, -1.9], ry=0, anim=anim or {"talk": 1}, seed=5, name="me")] + list(extra), "focus": [0, 1.4, 0], "dist": 5.5, "height": 1.8, **k}
PLANS["what-if-fast-food"] = {"hook": {"line": "YOU ATE FAST FOOD", "hi": "EVERY DAY?"}, "style": "cosmic",
 "highlight": ["thousand", "salt", "spike", "crash", "cholesterol", "fiber", "forty", "skin", "eleven", "treat"],
 "music": [{"at": 0, "mood": "playful", "intensity": 0.6}, {"at": 2, "mood": "mystery", "intensity": 0.6}, {"at": 3, "mood": "tension", "intensity": 0.7}, {"at": 7, "mood": "playful", "intensity": 0.55}, {"at": 8, "mood": "hopeful", "intensity": 0.55}],
 "shots": [
  {"line": 0, "scene": "A man at a table loaded with burger, fries and soda", "world": "room", "w": meal(extra=[P("calendar", at=[2.8, -3.2], y=2.2, s=0.7)]),
   "cam": {"type": "push", "from": 1.3, "to": 0.9}, "gfx": [{"t": "ct", "from": 1, "to": 30, "suffix": " DAYS", "at": "month", "dur": 0.6, "y": 0.22}], "sfx": [S(0, "riser", -12, 1.4), S("fast", "pop", -8), S("month", "clock", -10)]},
  {"line": 1, "scene": "Close-up of the burger meal, calories counting up", "world": "room", "w": meal(dist=3.4, height=1.0, focus=[0, 1.3, 0.2]),
   "cam": {"type": "orbit", "from": -0.4, "to": 0.4}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "ct", "from": 0, "to": 1000, "suffix": "+ KCAL", "label": "ONE MEAL", "at": "thousand", "dur": 1.0, "y": 0.2}, {"t": "chip", "text": "LOADS OF SALT", "at": "salt", "align": "center", "y": 0.32, "bg": "#ff3b3b"}],
   "sfx": [S("thousand", "counter", -8), S("salt", "hit", -8)]},
  {"line": 2, "scene": "Blood sugar spikes then crashes; he slumps at the table", "world": "room", "w": meal(anim={"slump": 1}),
   "cam": {"type": "push", "h": 1.6}, "in": {"type": "whip", "dir": 1},
   "gfx": [{"t": "steps", "items": [{"label": "↑", "text": "SUGAR SPIKE"}, {"label": "↓", "text": "CRASH"}, {"label": "!", "text": "HUNGRY AGAIN"}], "at": "spike", "every": 0.8, "y": 0.16}], "sfx": [S("spike", "slide_up", -8), S("crash", "slide_down", -8), S("hungry", "gulp", -8)]},
  {"line": 3, "scene": "Inside an artery: blood flow, pressure building", "world": "body", "w": {"kind": "blood", "dist": 10}, "cam": {"type": "slide", "h": 0.3}, "in": {"type": "zoom"},
   "gfx": [{"t": "steps", "items": [{"label": "↑", "text": "BLOOD PRESSURE"}, {"label": "↑", "text": "CHOLESTEROL"}], "at": "pressure", "every": 0.7, "y": 0.16}], "sfx": [S("pressure", "slide_up", -8), S("climb", "riser", -10, 1)], "amb": {"name": "heartbeat", "gain": -18}},
  {"line": 4, "scene": "Inside the gut: bacteria fading away", "world": "body", "w": {"kind": "neuron", "drainEv": "drain", "slowEv": "drain", "focus": [3, 0, -1], "dist": 11}, "cam": {"type": "orbit", "from": -0.3, "to": 0.3}, "in": {"type": "cut"}, "events": [{"e": "drain", "at": "bacteria", "dur": 2.0}],
   "gfx": [{"t": "tint", "color": "#30ff70", "at": 0, "a": 0.18}, kin("GUT BACTERIA SUFFER", ["SUFFER"], at="gut", color="#ff3b3b")], "sfx": [S("fiber", "blip", -10), S("suffer", "sad_trombone", -14)], "amb": {"name": "hum", "gain": -24}},
  {"line": 5, "scene": "A student in a lab; the bacteria count drops 40% in ten days", "world": "room", "w": {"kind": "lab", "props": [P("desk", at=[0, 0], ry=3.14), P("person", at=[0, -0.9], ry=0, anim={"think": 1}, seed=7), P("person", at=[2.0, 0.6], ry=-0.7, o={"shirt": "#ffffff"}, seed=2, anim={"talk": 1})], "focus": [0.6, 1.5, 0], "dist": 7},
   "cam": {"type": "push"}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [{"t": "ct", "from": 0, "to": 40, "suffix": "%", "label": "GUT SPECIES LOST", "at": "forty", "dur": 1.0, "y": 0.2}, {"t": "chip", "text": "IN 10 DAYS", "at": "ten", "align": "center", "y": 0.32, "bg": "#ff3b3b"}],
   "sfx": [S("experiment", "blip", -10), S("forty", "counter", -8), S("days", "dun_dun", -10)]},
  {"line": 6, "scene": "He sits slumped and gloomy, skin breaking out", "world": "room", "w": {"kind": "home", "props": [P("person", at=[0, 0], ry=0.3, anim={"slump": 1}, seed=5), P("bed", at=[-2.6, -2.5])], "focus": [0, 1.4, 0], "dist": 5.5},
   "cam": {"type": "push", "h": 1.6}, "in": {"type": "whip", "dir": -1},
   "gfx": [{"t": "steps", "items": [{"label": "!", "text": "SKIN BREAKOUTS"}, {"label": "↓", "text": "MOOD DROPS"}], "at": "skin", "every": 0.9, "y": 0.16}, {"t": "tint", "color": "#203050", "at": "mood", "a": 0.3}], "sfx": [S("skin", "hit", -10), S("mood", "slide_down", -10)]},
  {"line": 7, "scene": "Heavier man stands on a scale; kilos climbing", "world": "room", "w": {"kind": "home", "props": [P("box", at=[0, 0], o={"size": [1.2, 0.15, 1.2], "color": "#dddddd"}), P("person", at=[0, 0], y=0.15, ry=0, anim={"heavy": 0.8}, seed=5)], "focus": [0, 1.3, 0], "dist": 5.5},
   "cam": {"type": "low", "h": 0.6, "up": 1.4}, "in": {"type": "cut"},
   "gfx": [{"t": "ct", "from": 0, "to": 11, "suffix": " KG", "label": "GAINED IN 30 DAYS", "at": "eleven", "dur": 1.0, "y": 0.2}], "sfx": [S("documentary", "whoosh", -10), S("eleven", "boing", -6)]},
  {"line": 8, "scene": "One burger on a plate as an occasional treat", "world": "room", "w": {"kind": "kitchen", "props": [P("table", at=[0, 0], o={"color": "#c8a878", "r": 1.4}), P("burger", at=[0, 0], y=1.06, name="burger")], "focus": [0, 1.4, 0], "dist": 4, "height": 1.0},
   "cam": {"type": "orbit", "from": -0.5, "to": 0.5}, "in": {"type": "flash", "dur": 0.35},
   "gfx": [kin("A TREAT, NOT A HABIT", ["TREAT"], y=0.2, at="treat"), {"t": "check", "at": "habit", "y": 0.42, "r": 80}], "sfx": [S("treat", "pop", -8), S("habit", "ding", -6)]},
 ]}

# ---------------------------------------------------------------- 89 MEDITATE
def calm(kind="home", extra=(), anim=None, **k):
    return {"kind": kind, "props": [P("person", at=[0, 0], y=-0.42, ry=0, anim=anim or {"sit": 1}, seed=4, name="me"), P("glow", pos=[0, 1.1, -0.3], o={"color": "#8ad8ff", "size": 3.2, "opacity": 0.35})] + list(extra),
            "focus": [0, 0.9, 0], "dist": 5, "height": 1.4, **k}
PLANS["what-if-meditate"] = {"hook": {"line": "YOU MEDITATED", "hi": "EVERY DAY?"}, "style": "cosmic",
 "highlight": ["cortisol", "amygdala", "calmer", "focus", "memory", "sleep", "pressure", "anxious", "nothing", "brain"],
 "music": [{"at": 0, "mood": "calm", "intensity": 0.5}, {"at": 2, "mood": "mystery", "intensity": 0.55}, {"at": 4, "mood": "calm", "intensity": 0.5}, {"at": 7, "mood": "hopeful", "intensity": 0.6}, {"at": 8, "mood": "wonder", "intensity": 0.65}],
 "shots": [
  {"line": 0, "scene": "A woman sits cross-legged on the floor, eyes closed, a soft glow around her", "world": "room", "w": calm(extra=[P("calendar", at=[2.6, -3], y=2.2, s=0.7)]),
   "cam": {"type": "push", "from": 1.3, "to": 0.9}, "gfx": [{"t": "ct", "from": 1, "to": 365, "suffix": " DAYS", "at": "year", "dur": 0.8, "y": 0.22}], "sfx": [S(0, "angelic", -12), S("year", "clock", -10)], "amb": {"name": "roomtone", "gain": -24}},
  {"line": 1, "scene": "Calm sitter; a cortisol meter sinks", "world": "room", "w": calm(dist=4), "cam": {"type": "orbit", "from": -0.5, "to": 0.5, "h": 1.4}, "in": {"type": "fade", "dur": 0.4},
   "gfx": [{"t": "bar", "label": "CORTISOL", "value": 0.35, "vt": "DROPPING", "at": "cortisol", "color": "#3fe0ff", "y": 0.22}], "sfx": [S("stress", "blip", -10), S("drop", "slide_down", -10)]},
  {"line": 2, "scene": "Inside the brain: the fear center's frantic signals slow down", "world": "body", "w": {"kind": "neuron", "slowEv": "calm", "focus": [3, 0, -1], "dist": 11}, "cam": {"type": "push", "h": 0.8}, "in": {"type": "zoom"}, "events": [{"e": "calm", "at": "calmer", "dur": 2.0}],
   "gfx": [{"t": "call", "anchor": "cell", "text": "AMYGDALA", "at": "amygdala", "dx": 300, "dy": 260}, kin("CALMER • LESS REACTIVE", ["CALMER"], at="calmer", color="#3fe0ff")], "sfx": [S("fear", "dun_dun", -12), S("calmer", "shimmer", -8)], "amb": {"name": "hum", "gain": -24}},
  {"line": 3, "scene": "Brain cells glowing brighter, more connections", "world": "body", "w": {"kind": "neuron", "focus": [5, 0, -2], "dist": 13, "props": [P("glow", rep={"n": 10, "area": [16, 6]}, at=[4, -1], y=0, o={"color": "#ffe14a", "size": 2.0}, show="grow", rnd=True, seed=3)]},
   "cam": {"type": "orbit", "from": 0.4, "to": -0.3, "h": 1.2}, "in": {"type": "whip", "dir": 1}, "events": [{"e": "grow", "at": "focus", "dur": 2.0}],
   "gfx": [kin("FOCUS • MEMORY", ["MEMORY"], at="focus"), {"t": "stamp", "text": "DENSER", "at": "denser", "y": 0.32, "size": 90, "color": "#ffd23f"}], "sfx": [S("focus", "blip", -8), S("memory", "blip", -8), S("denser", "powerup", -8)]},
  {"line": 4, "scene": "Asleep peacefully in a moonlit bedroom", "world": "room", "w": {"kind": "bedroom", "night": True, "props": [P("bed", at=[0, 0], ry=0), P("person", at=[0, 1.35], y=0.5, anim={"sleep": 1}, seed=4)], "focus": [0, 1, 0], "dist": 6, "height": 3},
   "cam": {"type": "orbit", "from": -0.4, "to": 0.3}, "in": {"type": "fade", "dur": 0.4}, "gfx": [kin("FASTER, DEEPER SLEEP", ["DEEPER"], at="fall")], "sfx": [S("asleep", "snore_real", -10)], "amb": {"name": "crickets", "gain": -22}},
  {"line": 5, "scene": "A calm, steady heartbeat", "world": "body", "w": {"kind": "heart", "weakEv": "calm"}, "cam": {"type": "push", "d": 9}, "in": {"type": "cut"}, "events": [{"e": "calm", "at": "pressure", "dur": 1.2}],
   "gfx": [{"t": "bar", "label": "BLOOD PRESSURE", "value": 0.45, "vt": "↓ A LITTLE", "at": "pressure", "y": 0.22}], "sfx": [S(0.1, "heartbeat", -8, 1.6)]},
  {"line": 6, "scene": "Worry bubbles pop up around her, then drift away", "world": "land", "w": {"time": "dusk", "hills": 12, "props": [P("person", at=[0, 0], y=-0.42, ry=0, anim={"sit": 1}, seed=4), P("bubble", rep={"n": 6, "area": [5, 2]}, y=2.6, o={"text": "WORRY", "w": 2.0}, show="worry", hide="swept", rnd=True, bob=0.3, seed=5, jitter=False), P("tree", rep={"n": 6, "area": [30, 6]}, at=[0, -10], seed=4, s=1.4)], "focus": [0, 1.5, 0], "dist": 7},
   "cam": {"type": "push"}, "in": {"type": "flash", "dur": 0.3}, "events": [{"e": "worry", "at": "anxious", "dur": 0.8}, {"e": "swept", "at": "swept", "dur": 1.0}],
   "gfx": [kin("NOTICE IT • LET IT GO", ["GO"], at="noticing", y=0.13, size=80)], "sfx": [S("anxious", "pop", -8), S("anxious+0.3", "pop", -8), S("swept", "zip_away", -8)]},
  {"line": 7, "scene": "Sitting quietly in a sunny park", "world": "land", "w": {"time": "golden", "hills": 14, "props": [P("person", at=[0, 0], y=-0.42, ry=0.3, anim={"sit": 1}, seed=4), P("tree", rep={"n": 10, "area": [30, 10]}, at=[0, -10], seed=8, s=1.5)], "focus": [0, 1, 0], "dist": 7, "height": 2},
   "cam": {"type": "crane", "from": 1.2, "to": 3}, "in": {"type": "whip", "dir": -1},
   "gfx": [{"t": "stamp", "text": "COST: $0", "at": "nothing", "y": 0.2, "size": 100, "color": "#3fe07a"}, kin("A QUIET PLACE TO SIT", ["QUIET"], y=0.32, at="all", size=80)], "sfx": [S("nothing", "cash", -8), S("sit", "shimmer", -10)], "amb": {"name": "wind", "gain": -26}},
  {"line": 8, "scene": "A glowing brain network; slow pull back", "world": "body", "w": {"kind": "neuron", "focus": [5, 0, -2], "dist": 14}, "cam": {"type": "pull", "from": 0.8, "to": 1.3, "h": 1}, "in": {"type": "fade", "dur": 0.4},
   "gfx": [kin("10 MINUTES CAN CHANGE YOUR BRAIN", ["BRAIN"], y=0.2, size=88, at="ten"), {"t": "check", "at": "works", "y": 0.42, "r": 80}], "sfx": [S("change", "angelic", -10), S("works", "ding", -6)]},
 ]}

# ---------------------------------------------------------------- 90 SNOWBALL EARTH
PLANS["what-if-snowball"] = {"hook": {"line": "THE WHOLE EARTH", "hi": "FROZE OVER?"}, "style": "cosmic",
 "highlight": ["before", "snowball", "kilometre", "fifty", "reflects", "fail", "buried", "volcanoes", "melt", "millions"],
 "music": [{"at": 0, "mood": "mystery", "intensity": 0.6}, {"at": 2, "mood": "tension", "intensity": 0.7}, {"at": 5, "mood": "dark", "intensity": 0.6}, {"at": 6, "mood": "wonder", "intensity": 0.55}, {"at": 7, "mood": "epic", "intensity": 0.65}],
 "shots": [
  {"line": 0, "scene": "Earth freezes white from pole to pole", "world": "space", "w": {"phase": 2.2, "iceEv": "freeze", "lightsEv": "freeze"},
   "cam": {"type": "push", "d": 10, "h": 0.6, "a": 0.2}, "events": [{"e": "freeze", "at": "froze", "dur": 1.2}], "sfx": [S(0, "riser", -12, 1.4), S("froze", "freeze", -4)]},
  {"line": 1, "scene": "A frozen white planet turning slowly", "world": "space", "w": {"phase": 3.0, "iceEv": "on", "lightsEv": "on", "moon": True}, "cam": {"type": "orbit", "d": 10, "h": 0.4, "from": 0.3, "to": -0.3}, "in": {"type": "flash", "dur": 0.3}, "events": [{"e": "on", "at": 0, "dur": 0.1}],
   "gfx": [{"t": "chip", "text": "IT HAPPENED BEFORE", "at": "happened", "align": "center", "y": 0.18, "bg": "#3a7aff", "out": "snowball"}, {"t": "stamp", "text": "SNOWBALL EARTH", "at": "snowball", "y": 0.22, "size": 96, "color": "#bfefff"}],
   "sfx": [S("happened", "whoosh", -8), S("snowball", "stinger", -6)]},
  {"line": 2, "scene": "A ship stuck in an endless frozen ocean", "world": "land", "w": {"time": "day", "palette": "snow", "hills": 4, "snow": True, "props": [P("boat", at=[0, 0], y=-0.3, ry=0.6, name="ship"), P("box", rep={"n": 14, "area": [40, 30]}, at=[0, -10], o={"size": [3, 0.6, 2], "color": "#e8f4ff"}, rj=3, seed=4)], "focus": [0, 1, 0], "dist": 14, "height": 4},
   "cam": {"type": "orbit", "from": -0.4, "to": 0.3}, "in": {"type": "whip", "dir": 1},
   "gfx": [{"t": "ct", "from": 0, "to": 1, "suffix": " KM", "label": "THICK ICE", "at": "kilometre", "dur": 0.8, "y": 0.2}], "sfx": [S("ice", "glass_break", -12), S("kilometre", "impact", -8)], "amb": {"name": "wind", "gain": -14}},
  {"line": 3, "scene": "A man shivering in a blizzard", "world": "land", "w": {"time": "storm", "palette": "snow", "hills": 14, "snow": True, "props": [P("person", at=[0, 0], ry=0.2, anim={"shiver": 1}, seed=2, o={"coat": "#3a4a6a"}), P("pine", rep={"n": 14, "area": [40, 16]}, at=[0, -12], o={"snow": True}, seed=3, s=1.4)], "focus": [0, 1.4, 0], "dist": 6.5},
   "cam": {"type": "push", "h": 1.6}, "in": {"type": "cut"},
   "gfx": [{"t": "tint", "color": "#2a80ff", "at": "plunge", "a": 0.25}, {"t": "ct", "from": 0, "to": -50, "suffix": "°C", "label": "AVERAGE TEMPERATURE", "at": "fifty", "dur": 1.0, "y": 0.2, "color": "#3fe0ff"}], "sfx": [S("plunge", "slide_down", -8), S("fifty", "freeze", -6)], "amb": {"name": "wind", "gain": -10}},
  {"line": 4, "scene": "Sunlight bounces off the white planet back into space", "world": "space", "w": {"phase": 2.0, "iceEv": "on", "lightsEv": "on", "sun": True, "sunR": 4, "sunAt": [-40, 10, -30]}, "cam": {"type": "orbit", "d": 11, "h": 0.6, "from": -0.2, "to": 0.3}, "in": {"type": "fade", "dur": 0.4}, "events": [{"e": "on", "at": 0, "dur": 0.1}],
   "gfx": [kin("ICE REFLECTS SUNLIGHT", ["REFLECTS"], at="white"), {"t": "flash", "at": "reflects", "dur": 0.25}, {"t": "stamp", "text": "EVEN COLDER", "at": "colder", "y": 0.34, "size": 76, "color": "#3fe0ff"}], "sfx": [S("reflects", "shimmer", -6), S("colder", "freeze", -8)]},
  {"line": 5, "scene": "A city half-buried in snow, frozen fields", "world": "land", "w": {"time": "dusk", "palette": "snow", "hills": 8, "snow": True, "city": {"blocks": 8, "spacing": 10, "height": 36, "lit": 0.4}, "cityAt": [0, -4, -50], "props": [P("box", rep={"n": 16, "area": [40, 16]}, at=[0, -6], o={"size": [5, 0.5, 3], "color": "#eef6ff"}, ry=0, rj=0.05, seed=9), P("car", rep={"n": 4, "area": [12, 4]}, at=[0, 2], y=-0.5, seed=4)], "focus": [0, 3, -10], "dist": 22, "height": 6},
   "cam": {"type": "slide", "h": 5}, "in": {"type": "whip", "dir": -1},
   "gfx": [{"t": "steps", "items": [{"label": "✕", "text": "CROPS FAIL"}, {"label": "✕", "text": "CITIES BURIED"}], "at": "crops", "every": 1.2, "y": 0.16}], "sfx": [S("crops", "hit", -10), S("buried", "slide_down", -8)], "amb": {"name": "wind", "gain": -14}},
  {"line": 6, "scene": "Deep ocean vent: dark smoke, warm glow, life clinging on", "world": "sea", "w": {"fishCount": 60, "coralCount": 40, "jelly": 3, "props": [P("smoke", rep={"n": 3, "area": [8, 4]}, at=[0, -2], o={"count": 80, "color": "#202020"}, seed=4), P("glow", rep={"n": 3, "area": [8, 4]}, at=[0, -2], y=0.6, o={"color": "#ff7a2a", "size": 3, "opacity": 0.8}, seed=4)], "focus": [0, 3, 0], "dist": 12},
   "cam": {"type": "orbit", "from": -0.4, "to": 0.3, "h": 3}, "in": {"type": "flash", "dur": 0.3},
   "gfx": [kin("LIFE CLINGS ON", ["LIFE"], at="life", color="#3fe07a"), {"t": "chip", "text": "VOLCANOES • DEEP SEA VENTS", "at": "volcanoes", "align": "center", "y": 0.32, "bg": "#ff7a2a"}], "sfx": [S("life", "shimmer", -8), S("vents", "blip", -10)], "amb": {"name": "hum", "gain": -20}},
  {"line": 7, "scene": "A volcano erupts through the ice, pumping out gas", "world": "land", "w": {"time": "dusk", "palette": "snow", "hills": 10, "fog": [200, 1400], "mountain": {"r": 60, "h": 80, "at": [0, 38, -160]},
     "props": [P("fire", pos=[0, 78, -160], o={"count": 160, "size": 10}, show="erupt"), P("smoke", pos=[0, 80, -160], o={"count": 160}, show="erupt"), P("glow", pos=[0, 80, -158], o={"color": "#ff7a2a", "size": 40}, show="erupt", pop=True)], "focus": [0, 30, -150], "dist": 160, "height": -12},
   "cam": {"type": "push", "from": 1.1, "to": 0.95, "shake": [{"at": "volcanoes", "amp": 0.6, "dur": 1.0}]}, "in": {"type": "cut"}, "events": [{"e": "erupt", "at": "volcanoes", "dur": 0.8}],
   "gfx": [{"t": "chip", "text": "CARBON DIOXIDE", "at": "carbon", "align": "center", "y": 0.18, "bg": "#555555"}, kin("THE ICE MELTS", ["MELTS"], y=0.3, at="melt", color="#ff7a2a")], "sfx": [S("volcanoes", "boom_real", -4), S("melt", "riser", -10, 1.2)], "amb": {"name": "wind", "gain": -16}},
  {"line": 8, "scene": "The ice slowly peels away and blue Earth returns", "world": "space", "w": {"phase": 2.6, "iceEv": "on", "thawEv": "thaw", "moon": True}, "cam": {"type": "pull", "from": 0.8, "to": 1.3, "a": 0.4}, "in": {"type": "fade", "dur": 0.4}, "events": [{"e": "on", "at": 0, "dur": 0.1}, {"e": "thaw", "at": "millions", "dur": 2.0}],
   "gfx": [{"t": "stamp", "text": "MILLIONS OF YEARS TO THAW", "at": "millions", "y": 0.2, "size": 64, "color": "#ffd23f"}], "sfx": [S("millions", "slowmo", -10), S("thaw", "angelic", -10)]},
 ]}

if __name__ == "__main__":
    only = sys.argv[1:]
    for slug, plan in PLANS.items():
        if only and slug not in only: continue
        p = os.path.join(ROOT, "projects", slug, "story", "plan.json")
        json.dump(plan, open(p, "w"), indent=1, ensure_ascii=False); print("wrote", p)
