"""Build video.json for "Why Can't Anyone Dig to the Centre of the Earth?" (~12 min).
An investigation into the Kola Superdeep Borehole: what actually stopped the deepest hole ever dug. Evidence is laid out
as numbered core-sample "exhibits" (each chapter opens on a core box), suspects are tested and dropped, host take at the end.
Ember look: "slab" captions (Anton caps on a jagged basalt slab, ember-glow active word), warm "ember" grade, "heat"
haze transitions into every card, true-scale Earth cross-sections, a depth-by-year chart, a myth fact-check card, real
Mixkit industrial / volcanic / Arctic footage (no AI images), real drill / metal / collapse / machinery sound.
Usage: python3 build.py  ->  video.json
"""
import json
import re
from pathlib import Path

HERE = Path(__file__).parent
ORANGE = [255, 178, 62]   # amber accent for kinetic words
RED = [235, 70, 60]


def I(n, f=(.5, .5), z=1.05, to=None, tz=None, **kw):
    v = {"img": f"img/{n}.jpg", "focus": list(f), "zoom": z, "drift": kw.pop("drift", 0.05), **kw}
    if to or tz:
        v.update({"to": list(to or f), "to_zoom": tz or z, "drift": 0})
    return v


def V(n, st=1.0, z=1.08, **kw):
    return {"video": f"stock/{n}.mp4", "start": st, "zoom": z, "drift": kw.pop("drift", 0.05), **kw}


def HF(n, st=0.0):
    return {"video": f"motion/{n}.mp4", "start": st, "zoom": 1.0, "drift": 0.0, "grade": False}


def RM(n, at=0.0, **kw):
    return {"mg": "clip", "dir": f"motion/{n}", "at": at, **kw}


def _lines(lines):
    return [[l, "white"] if isinstance(l, str) else [l[0], ORANGE if l[1] == "accent" else RED if l[1] == "red" else l[1]] for l in lines]


def K(*lines, times=None, size=150, **kw):
    return {"mg": "kinetic", "lines": _lines(lines), "times": times or [0.0] * len(lines), "size": size, **kw}


def OPT(letter, label):            # "Option A." -> a big letter card with the option's short label
    return K((letter, "accent"), label, times=[0.0, 0.15], size=170)


# name: (file, first start, volume that levels it to ~ -15 LUFS)
TRACKS = {"intrigue": ("../../reels/audio/music/echoes.mp3", 162.865, 1.0),
          "tense": ("../../reels/audio/music/out-of-this-world.mp3", 117.26, 1.0),
          "sad": ("../../reels/audio/music/silent-descent.mp3", 95.0, 0.62),
          "confident": ("../../reels/audio/music/unforgiven.mp3", 13.63, 1.0),
          "warm": ("../../reels/audio/music/fifth-of-february.mp3", 1.6, 1.15)}
OPEN = "intrigue"   # moon-night opened on silent-descent; this opens on echoes


def CHAP(extra=None):
    return {"chapter": True, **(extra or {})}


DROP = {"music_fx": "drop"}
MUFFLE = {"music_fx": "muffle"}
HOLD = 2.6                          # seconds the voice pauses on each pause-and-pick countdown


def PICK(n):
    return ("Pause now and pick." if n == 1 else "Pause, and pick.", HF(f"p{n}"),
            {"captions": False, "in": "flare", "sfx": [{"name": "tick", "at": 0.9 + k, "gain": 0.7} for k in range(3)] +
             [{"name": "beep-rise", "at": 3.85, "gain": 0.35}]})


def AFTER(extra=None):              # the shot after a pick card carries the countdown hold
    return {"pause_before": HOLD, "in": "cut", **(extra or {})}


DRILL = lambda at, g=0.35: {"name": "drill", "at": at, "gain": g}

CH1 = [
    ("In the far north of Russia, close to the border with Norway,", V("snow-hills", 1.0, 1.08), {"punch": True}),
    ("there's an abandoned building with no roof,", V("ruin-building", 2.0, 1.1), {}),
    ("and in the floor of that building there's a rusty metal cap.", V("rust-stairs", 3.0, 1.15, nosplit=True), {}),
    ("It's about the size of a dinner plate.", K("THE SIZE OF", ("A DINNER PLATE", "accent"), times=[0.0, "@dinner"]), {}),
    ("Somebody bolted it shut, a long time ago.", V("mine-interior", 1.0, 1.1), {"sfx": [{"name": "metal-plate", "at": "@shut", "gain": 0.5}]}),
    ("Under that cap is the deepest hole humans have ever made.", HF("e_kola"), {"captions": False, "in": "heat"}),
    ("It goes straight down for more than twelve kilometres.", HF("e_kola", 3.0), {"captions": False, "in": "cut"}),
    ("If you dropped a coin in, and somehow nothing stopped it, it would fall for about fifty seconds before it hit the bottom.", HF("s_coin"), {"captions": False}),
    ("And then it stops.", V("cave-dark", 1.0, 1.1), {"in": "cut", **MUFFLE}),
    ("Not because anyone ran out of money, at least not at first.", V("ruin-forest", 0.2, 1.1), {}),
    ("Something down there beat them.", V("cave-light", 2.0, 1.1), {"sfx": [{"name": "bass", "at": "@beat"}]}),
    ("I wanted to find out what.", V("rock-texture", 1.0, 1.1), {}),
    ("Because the obvious answer, that it just got too hot, turns out to be only part of it.", V("lava-molten", 1.0, 1.08),
     {"captions": False, "overlays": [RM("title", 0.05)], "sfx": [{"name": "impact", "at": 0.1, "gain": 0.6}]}),
]

CH2 = [
    ("Here's something that surprised me when I started reading.", HF("x_case"), CHAP({"music": "intrigue"})),
    ("We've sent probes past Pluto.", V("earth-3d", 0.5, 1.05), {}),
    ("We've landed on comets.", V("earth-sat", 2.0, 1.08), {"in": "cut"}),
    ("But the ground under your feet is one of the least explored places there is.", V("cracked-earth", 1.0, 1.1), {}),
    ("Everything we think we know about the inside of the Earth, the crust, the mantle, the iron core, comes from listening to earthquakes.",
     HF("e_layers"), {"captions": False, "in": "heat"}),
    ("Seismic waves bend and bounce as they travel through different kinds of rock,", V("cracked-earth", 5.0, 1.15, nosplit=True), {}),
    ("and from the echoes, scientists drew the layers.", HF("e_layers", 4.0), {"captions": False, "in": "cut"}),
    ("Nobody had ever actually been there to check.", K("NOBODY HAD EVER", ("BEEN THERE TO CHECK.", "accent"), times=[0.0, "@there"]), {}),
    ("So in the nineteen sixties, during the space race, there was another, quieter race.", V("radio-dial", 1.0, 1.1), {}),
    ("A race down.", K(("A RACE DOWN.", "accent"), size=170), {"in": "cut", "sfx": [{"name": "bass", "at": 0.05}]}),
    ("The Americans tried first, drilling through the sea floor off Mexico.", V("ships-aerial", 2.0, 1.1), {}),
    ("They got less than two hundred metres into the rock before the project was cancelled.", HF("s_mohole"), {"captions": False, "in": "heat"}),
    ("The Soviet Union chose a spot on the Kola Peninsula, where some of the oldest rock in Europe sits right at the surface.", V("snow-sunset", 2.0, 1.08),
     {"overlays": [RM("c_kola", "@kola")]}),
    ("And in May nineteen seventy, they started drilling.", V("drill-metal", 2.0, 1.1), {"sfx": [DRILL("@drilling")]}),
    ("Their target was fifteen kilometres.", HF("s_target"), {"captions": False, "in": "heat"}),
]

CH3 = [
    ("Before we look at what went wrong, you need to picture what they were actually doing, because it's not a big pit with people at the bottom.",
     HF("x_hole"), CHAP({"music": "confident"})),
    ("The hole is narrow.", V("drill-steel", 1.0, 1.1), {}),
    ("About twenty three centimetres across.", K("23 CM", ("ACROSS", "accent"), times=[0.0, "@across"], size=170), {}),
    ("Roughly the width of a dinner plate, which is why that cap is so small.", V("rust-stairs", 12.0, 1.15), {}),
    ("At the bottom of it is a drill bit, and above that bit is a string of steel pipe, screwed together section by section, kilometres long.",
     V("drill-machine", 1.0, 1.1), {"sfx": [{"name": "metal-hit", "at": "@screwed", "gain": 0.4}]}),
    ("Spinning a pipe that long from the top would just twist it like a noodle, so the engineers did something clever.", V("pipeline", 1.0, 1.1), {}),
    ("They pumped thick drilling mud down the pipe, and the mud drove a little turbine at the bottom, so only the drill bit itself turned.",
     V("drill-factory", 1.0, 1.1), {"sfx": [DRILL("@turbine", 0.3)]}),
    ("Every time a bit wore out, they had to pull the entire pipe back up, unscrew it section by section, change the bit, and lower it all back down.",
     V("heavy-machinery", 1.0, 1.1), {}),
    ("From the deepest parts of the hole, a single round trip could take most of a day.", HF("s_trip"), {"captions": False, "in": "heat"}),
    ("Hold on to that, because it matters later.", V("drill-metal", 12.0, 1.15), MUFFLE),
    ("As they went, they pulled up cores.", HF("x_cores"), {"captions": False, "in": "heat"}),
    ("Long cylinders of rock, cut out of the bottom of the hole, the only real samples anyone has ever touched from that deep.", V("rock-grey", 1.0, 1.1), {}),
    ("They were laid out in wooden boxes, metre after metre, and labelled with their depth.", V("rock-red", 2.0, 1.12), {}),
    ("Kilometres of them.", V("quarry-aerial", 2.0, 1.08), {"in": "cut"}),
    ("Think of every box as a page in the Earth's diary, and nobody had ever read past the first few pages.", V("rock-arid", 1.0, 1.1), {}),
]

CH4 = [
    ("The first surprise came at around seven kilometres down.", HF("x_rock"), CHAP({"music": "intrigue"})),
    ("The earthquake data had always shown a sharp boundary at about that depth.", HF("e_layers", 2.0), {"captions": False, "in": "heat"}),
    ("Geologists were fairly sure what it was.", V("microscope", 2.0, 1.1), {}),
    ("Granite on top, and underneath, a layer of heavier basalt.", K("GRANITE", ("THEN BASALT?", "accent"), times=[0.0, "@basalt"]), {}),
    ("The drill went straight through that boundary.", V("drill-steel", 4.0, 1.15), {"sfx": [DRILL(0.1, 0.3)]}),
    ("And there was no basalt.", K("NO", ("BASALT.", "accent"), times=[0.0, "@basalt"], size=170), {**DROP, "sfx": [{"name": "bass", "at": "@basalt"}]}),
    ("It was more granite.", V("rock-texture", 3.0, 1.15), {}),
    ("But granite that had been crushed and changed by heat and pressure, and full of tiny cracks.", V("rock-grey", 6.0, 1.15), {}),
    ("And in those cracks, there was water.", V("cave-under", 2.0, 1.1), {}),
    ("Not water that had soaked down from the surface.", V("snow-pines", 1.0, 1.1), {}),
    ("This was water that had been squeezed out of the minerals themselves and trapped under a lid of solid rock, kilometres down, where nobody thought free water could exist.",
     V("cave-light", 4.0, 1.12), {}),
    ("The textbook layer turned out to be cracked, wet rock bouncing the seismic waves back.", V("cracked-earth", 3.0, 1.12), {}),
    ("And it got stranger.", V("cave-dark", 3.0, 1.12), {"in": "cut"}),
    ("Russian scientists reported finding microscopic fossils of plankton, around six kilometres down, preserved in rock that was billions of years old.",
     V("plankton", 1.0, 1.1), {}),
    ("They also hit gas.", V("steam", 1.0, 1.1), {}),
    ("At some depths the mud came back up boiling with hydrogen.", V("geyser", 8.0, 1.1), {}),
    ("Honestly, this was my favourite part of the whole story.", V("snow-walk", 2.0, 1.1), {}),
    ("They drilled down to check the map, and the map was wrong.", K("THE MAP", ("WAS WRONG.", "accent"), times=[0.0, "@wrong"]), MUFFLE),
]

CH5 = [
    ("So, the obvious suspect.", HF("x_heat"), CHAP({"music": "tense"})),
    ("Heat.", V("lava-night", 5.0, 1.1), {"in": "cut"}),
    ("The deeper you go, the hotter the rock gets.", V("lava-flow", 1.0, 1.08), {}),
    ("Everyone knew that.", V("furnace", 1.0, 1.1), {"in": "cut"}),
    ("Based on the first few kilometres, the team expected about one hundred degrees Celsius at the bottom.", HF("s_heat"), {"captions": False, "in": "heat"}),
    ("They got about one hundred and eighty.", HF("s_heat", 3.0), {"captions": False, "in": "cut", "sfx": [{"name": "bass", "at": "@eighty"}]}),
    ("That's hot enough to wreck the electronics in the measuring tools, and to cook the drilling mud.", V("liquid-metal", 1.0, 1.1), {}),
    ("But here's the thing.", V("oil-pump", 1.0, 1.1), {"in": "cut"}),
    ("Oil companies drill into rock that hot all the time.", V("plant-night", 1.0, 1.1), {}),
    ("On its own, heat isn't what stopped them.", V("oil-pump", 8.0, 1.15), {}),
    ("Heat was the accomplice.", K("HEAT WAS THE", ("ACCOMPLICE.", "accent"), times=[0.0, "@accomplice"]), {}),
    ("The real problem is what heat does to rock.", V("lava-molten", 4.0, 1.12), MUFFLE),
]

CH6 = [
    ("At one hundred and eighty degrees, and under the weight of twelve kilometres of stone above it, granite stops behaving like the granite on your kitchen counter.",
     HF("x_flow"), CHAP({"music": "tense"})),
    ("It gets soft.", V("lava-flow", 4.0, 1.12), {"in": "cut"}),
    ("Not runny, not like lava, but more like very stiff putty.", V("rock-red", 8.0, 1.15), {}),
    ("Slowly, it creeps.", V("rock-arid", 6.0, 1.15), MUFFLE),
    ("So every time the drillers pulled the pipe out to change a bit, the walls of the hole started squeezing back in.", V("pipeline", 4.0, 1.15), {}),
    ("They'd lower the new bit and find the hole had partly closed behind them.", V("drill-machine", 6.0, 1.15), {}),
    ("The rock was trying to heal the wound.", K("THE ROCK WAS TRYING", ("TO HEAL THE WOUND.", "accent"), times=[0.0, "@heal"], size=130), {}),
    ("And the deeper they went, the more often the bits wore out, the longer each round trip took, and the more the hole closed while they were gone.",
     V("heavy-machinery", 6.0, 1.15), {}),
    ("Then, in nineteen eighty four, after fourteen years of work and just past twelve kilometres, a long section of the drill pipe twisted off and was lost in the hole.",
     HF("race"), {"captions": False, "in": "heat", "sfx": [{"name": "metal-hit", "at": 3.0, "gain": 0.6}, {"name": "rock-collapse", "at": 3.1, "gain": 0.5}]}),
    ("They couldn't fish it out.", V("cave-dark", 5.0, 1.15), {"in": "cut", **DROP}),
    ("They had to go back up and start a new branch from higher up, and drill those kilometres all over again.", V("drill-steel", 7.0, 1.12), {"sfx": [DRILL("@drill")]}),
    ("They did it.", V("snow-sunset", 10.0, 1.1), {"in": "cut"}),
    ("In nineteen eighty nine, the new branch reached twelve thousand two hundred and sixty two metres.", HF("s_deep"), {"captions": False, "in": "heat"}),
    ("Still the deepest point any hole has ever reached.", HF("s_deep", 3.0), {"captions": False, "in": "cut"}),
    ("And that's where it ended.", V("ruin-building", 10.0, 1.12), {}),
    ("Fifteen kilometres was out of reach.", HF("race", 5.0), {"captions": False, "in": "cut"}),
    ("The Soviet Union was running out of money and then, in nineteen ninety one, ran out of existence.", V("radio-dial", 5.0, 1.15), {}),
    ("The drilling stopped the next year, and the cap went on.", V("rust-stairs", 20.0, 1.15), {"sfx": [{"name": "metal-plate", "at": "@cap", "gain": 0.5}]}),
    ("So the answer to my question isn't one thing.", V("rock-grey", 3.0, 1.12), {}),
    ("It's heat, plus rock that flows, plus a pipe twelve kilometres long that you have to keep pulling out of a hole that keeps closing.",
     K("HEAT", "+ ROCK THAT FLOWS", ("+ A 12 KM PIPE", "accent"), times=["@heat", "@rock", "@pipe"], size=120), {}),
]

CH7 = [
    ("I can't make a video about this hole without mentioning the legend.", HF("x_myth"), CHAP({"music": "sad", "amb": {"name": "horror", "gain": 0.18}})),
    ("In the late nineteen eighties, a story spread that a team of Soviet scientists had drilled into a giant cavern, lowered a microphone, and heard screaming.",
     V("cave-under", 6.0, 1.12), {"amb": {"name": "horror", "gain": 0.22}}),
    ("Millions of people.", V("lava-particles", 1.0, 1.1), {"in": "cut", "amb": {"name": "horror", "gain": 0.25}}),
    ("The well to hell.", V("lava-night", 15.0, 1.12), {"in": "cut", "amb": {"name": "horror", "gain": 0.25}, "sfx": [{"name": "bass", "at": "@hell"}]}),
    ("It went around Christian radio, then tabloids, then the early internet.", V("radio-dial", 8.0, 1.12), {"overlays": [RM("c_tbn", "@christian")]}),
    ("People still share it today.", V("earth-spin", 2.0, 1.1), {}),
    ("It's completely made up.", HF("myth"), {"captions": False, "in": "cut", **DROP}),
    ("The recording that goes around with it turned out to be sound effects, borrowed from an old horror movie.", HF("myth", 2.5), {"captions": False, "in": "cut"}),
    ("Nobody lowered a microphone into a red hot cavern, because there was no cavern.", V("cave-light", 8.0, 1.12), {}),
    ("Just a very narrow, very hot, very stubborn hole.", V("drill-metal", 18.0, 1.15), {}),
    ("The real story is better anyway.", V("snow-hills", 10.0, 1.1), MUFFLE),
]

CH8 = [
    ("So, twelve kilometres.", HF("x_scale"), CHAP({"music": "intrigue"})),
    ("It sounds enormous.", V("quarry-aerial", 6.0, 1.1), {}),
    ("It took them nearly twenty years.", V("snow-walk", 10.0, 1.12), {}),
    ("Now here's the number that changed how I see it.", V("earth-spin", 6.0, 1.1), {}),
    ("The distance from the surface to the centre of the Earth is about six thousand, three hundred and seventy kilometres.", HF("s_radius"), {"captions": False, "in": "heat"}),
    ("Kola went about point two percent of the way.", HF("s_radius", 3.0), {"captions": False, "in": "cut", "sfx": [{"name": "bass", "at": "@percent"}]}),
    ("If the Earth were an apple, the deepest hole we've ever dug wouldn't even get through the skin.", HF("e_apple"), {"captions": False, "in": "heat"}),
    ("Under the continents, the crust is around thirty to fifty kilometres thick.", HF("e_kola", 1.0), {"captions": False, "in": "heat"}),
    ("Kola didn't even get halfway through that.", HF("e_kola", 4.0), {"captions": False, "in": "cut"}),
    ("The mantle is below, hot rock that slowly churns over millions of years.", V("lava-flow", 6.0, 1.12), {}),
    ("Below that, the outer core is liquid iron,", V("liquid-metal", 5.0, 1.15), {}),
    ("and right at the centre, a solid ball of iron about as hot as the surface of the Sun, squeezed by more than three million times the air pressure we live in.",
     HF("s_centre"), {"captions": False, "in": "heat"}),
    ("Any pipe, any bit, any machine we know how to build would soften, melt or be crushed long before it got there.", V("furnace", 5.0, 1.12), {}),
    ("There's a famous thought experiment about this, and I can't resist it.", V("earth-sat", 10.0, 1.1), {}),
    ("Say you could dig a tunnel straight through the middle of the Earth and jump in.", V("earth-3d", 2.0, 1.1), {}),
    ("Ignore the heat, ignore the air.", V("earth-spin", 12.0, 1.12), {"in": "cut"}),
    ("Gravity would pull you faster and faster towards the centre, you'd shoot through it at about eight kilometres a second, slow down as you climbed the other side,",
     HF("s_tunnel"), {"captions": False, "in": "heat", "sfx": [{"name": "whoosh", "at": "@shoot", "gain": 0.5}]}),
    ("and pop out on the far side of the planet around forty minutes later.", HF("s_tunnel", 4.0), {"captions": False, "in": "cut"}),
    ("Then you'd fall back.", V("apples-water", 2.0, 1.1), {"in": "cut"}),
    ("It's a lovely idea.", V("apple-slice", 2.0, 1.1), {}),
    ("It's also about as far from possible as anything in this video.", V("rock-texture", 5.0, 1.15), MUFFLE),
]

CH9 = [
    ("People haven't given up, though.", HF("x_still"), CHAP({"music": "confident"})),
    ("In the nineteen nineties, Germany drilled a superdeep hole in Bavaria.", V("snow-pines", 5.0, 1.12), {}),
    ("It hit two hundred and sixty degrees at about nine kilometres and stopped.", HF("s_ktb"), {"captions": False, "in": "heat"}),
    ("Some oil wells today are longer than Kola, but they curve sideways for kilometres.", V("oil-pump", 12.0, 1.12), {}),
    ("None have gone deeper straight down.", HF("e_kola", 5.0), {"captions": False, "in": "heat"}),
    ("In twenty twenty five, a Chinese well in the Taklimakan Desert reached ten thousand nine hundred and ten metres.", V("dunes", 1.0, 1.08),
     {"overlays": [RM("c_cnpc", "@chinese")]}),
    ("The well manager said the first ten kilometres took about two hundred and seventy days.", HF("s_china"), {"captions": False, "in": "heat"}),
    ("The last nine hundred metres took more than three hundred.", HF("s_china", 3.0), {"captions": False, "in": "cut", "sfx": [{"name": "bass", "at": "@three"}]}),
    ("That's the pattern every deep hole runs into.", V("arid-flyover", 2.0, 1.1), {}),
    ("The last bit is always the hardest.", K("THE LAST BIT IS", ("ALWAYS THE HARDEST.", "accent"), times=[0.0, "@always"]), {}),
    ("And Japan built a drilling ship called Chikyu, with a long-term dream of drilling through the thin crust under the ocean and pulling up the first sample of the mantle.",
     V("ships-aerial", 8.0, 1.12), {"overlays": [RM("c_chikyu", "@chikyu")]}),
    ("Nobody has managed it yet.", V("lava-flow", 8.0, 1.12), MUFFLE),
]

CH10 = [
    ("So why can't anyone dig to the centre of the Earth?", HF("x_verdict"), CHAP({"music": "warm"})),
    ("Because the Earth doesn't let you.", V("earth-sat", 18.0, 1.1), {}),
    ("Below a few kilometres, the rock isn't really solid in the way we think of solid.", V("rock-red", 12.0, 1.12), {}),
    ("It's hot, it's under unimaginable pressure, and it slowly fills in any space you make.", V("lava-molten", 6.0, 1.1), {}),
    ("Digging deeper isn't like going further, it's like trying to keep a hole open in a very slow ocean.", V("lava-flow", 2.0, 1.12), {}),
    ("What I love about Kola is that the Soviets didn't reach their target, and it still counts as one of the most successful experiments ever.",
     V("snow-sunset", 18.0, 1.1), {}),
    ("They went down to check a map drawn from echoes,", HF("e_layers", 5.0), {"captions": False, "in": "heat"}),
    ("and found water, gas and fossils where the map said there should be solid basalt.",
     K("WATER", "GAS", ("FOSSILS", "accent"), times=["@water", "@gas", "@fossils"], size=150), {"in": "cut"}),
    ("I think that's the real lesson.", V("snow-walk", 16.0, 1.1), {}),
    ("The most remote place you'll ever be near isn't on Mars.", V("earth-3d", 4.0, 1.12), {}),
    ("It's twelve kilometres under your feet, and we've barely scratched it.", V("cracked-earth", 6.0, 1.12), {}),
    ("Would you have kept drilling, or would you have welded the cap on? Tell me in the comments.", V("rust-stairs", 26.0, 1.12, nosplit=True),
     {"captions": False, "overlays": [RM("ending", 0.05)], "sfx": [{"name": "metal-plate", "at": 0.3, "gain": 0.4}]}),
]

CHAPTERS = [CH1, CH2, CH3, CH4, CH5, CH6, CH7, CH8, CH9, CH10]

# Ember transition grammar: a "heat" haze into every card, inside chapters hard cuts with slides, dips and light leaks
# (no flare, strike, sink, ripple or burn: those were the last four videos).
TRANS_SFX = {"slide": "swoosh", "dip": "tunnel", "leak": "sweep", "heat": "whoosh", "zoom": "sweep"}
CH_AMB = {1: ("breeze", 0.10), 2: ("machine-hum", 0.035), 3: ("machinery", 0.06), 4: ("machine-hum", 0.03), 5: ("machine-hum", 0.04),
          6: ("machinery", 0.05), 8: ("low-drone", 0.04), 9: ("machinery", 0.04), 10: ("breeze", 0.06)}


def kind(v):
    return "img" if "img" in v else "video" if "video" in v and not v["video"].startswith("motion/") else "mg"


def auto(shots):
    out, prev, n = [], None, 0
    for sh in shots:
        sh = dict(sh)
        k = kind(sh["v"])
        if sh.pop("chapter", False):
            sh.setdefault("in", "heat")
            sh.setdefault("pause_before", 0.35)
            sh["captions"] = False
            sh["sfx"] = [{"name": "metal-hit", "at": 0.4, "gain": 0.45}, {"name": "drill", "at": 0.9, "gain": 0.18}] + sh.get("sfx", [])
        if "in" not in sh and prev:
            n += 1
            sh["in"] = ("heat" if prev != "mg" else "cut") if k == "mg" and sh["v"].get("mg") != "kinetic" else \
                "cut" if k == "mg" else \
                ["cut", "leak", "cut", "dip"][n % 4] if prev == "mg" else \
                ["cut", "slide", "cut", "dip", "cut", "leak", "cut", "slide"][n % 8]
        t = sh.get("in")
        if t in TRANS_SFX:
            sh["sfx"] = [{"name": TRANS_SFX[t], "gain": 0.5}] + sh.get("sfx", [])
        if k == "mg" and sh["v"].get("mg") in ("kinetic", "year", "versus", "bars", "grid"):
            sh.setdefault("captions", False)
        out.append(sh)
        prev = k
    return out


def _ref_word(x):
    return x[1:].split("+")[0].split("-")[0] if isinstance(x, str) and x.startswith("@") else None


def split_long(shots, min_words=11):
    """Break long image/stock shots into two cuts at a natural pause so the edit keeps moving: the second half
    reuses the source with a new crop (images) or a later moment (stock). Word-anchored extras follow their word."""
    out, flip = [], 0
    for text, v, ex in shots:
        ws = text.split()
        if len(ws) < min_words or kind(v) == "mg" or ex.get("chapter") or v.get("nosplit") or (v.get("grade") is False and "img" in v):
            out.append((text, v, ex))
            continue
        mid = len(ws) / 2
        cands = [i for i in range(3, len(ws) - 3) if re.search(r"[,.;?!]$", ws[i - 1])]
        if not cands and len(ws) < 16:          # no natural pause: a mid-phrase cut feels choppy, keep the shot whole
            out.append((text, v, ex))
            continue
        cut = min(cands, key=lambda i: abs(i - mid)) if cands else int(mid)
        a, b = " ".join(ws[:cut]), " ".join(ws[cut:])
        bwords = [re.sub(r"[^a-z0-9']", "", w.lower()) for w in ws[cut:]]
        ea, eb = {}, {}
        for k, val in ex.items():
            if k in ("sfx", "overlays", "shake", "fx"):
                for it in val:
                    at = it.get("at") if isinstance(it, dict) else it
                    w = _ref_word(at)
                    (eb if w and any(x.startswith(w.lower()) for x in bwords) else ea).setdefault(k, []).append(it)
            elif k in ("punch", "voice_fx"):
                w = _ref_word(val.get("at")) if isinstance(val, dict) else None
                (eb if w and any(x.startswith(w.lower()) for x in bwords) else ea)[k] = val
            elif k in ("captions", "grade"):
                ea[k] = eb[k] = val
            else:
                ea[k] = val
        # kinetic word stacks: each half keeps only the lines whose cue word is spoken in it
        kin = [o for o in ea.get("overlays", []) if o.get("mg") == "kinetic"]
        if kin:
            ea["overlays"] = [o for o in ea["overlays"] if o.get("mg") != "kinetic"]
            awords = [re.sub(r"[^a-z0-9']", "", w.lower()) for w in ws[:cut]]
            for o in kin:
                for tgt, wl in ((ea, awords), (eb, bwords)):
                    keep = [(ln, t) for ln, t in zip(o["lines"], o["times"])
                            if _ref_word(t) and any(x.startswith(_ref_word(t).lower()) for x in wl)]
                    if keep:
                        tgt.setdefault("overlays", []).append({**o, "lines": [k[0] for k in keep], "times": [k[1] for k in keep]})
            for tgt in (ea, eb):
                if not tgt.get("overlays"):
                    tgt.pop("overlays", None)
                    tgt.pop("captions", None)
        flip += 1
        if kind(v) == "img":
            f = v.get("to") or v.get("focus", [.5, .5])
            z = max(v.get("to_zoom", v.get("zoom", 1.0)), 1.15)
            fx_ = [min(.8, max(.2, f[0] + (.12 if flip % 2 else -.12))), f[1]]
            v2 = {**v, "focus": fx_, "zoom": round(z + 0.2, 2), "to": fx_, "to_zoom": round(z + 0.45, 2), "drift": 0}
        else:
            v2 = {**v, "start": v.get("start", 1.0) + 3.0, "zoom": round(v.get("zoom", 1.08) + 0.15, 2)}
        eb.setdefault("in", "cut")
        out += [(a, v, ea), (b, v2, eb)]
    return out


def words(s):
    return [re.sub(r"[^a-z0-9']", "", w.lower()) for w in s.split()]


def takes():
    out = []
    for i in range(1, 11):
        w = HERE / "chapters" / f"take{i}.wav"
        out += [f"chapters/take{i}.wav"] if w.exists() else [f"chapters/take{i}{h}.wav" for h in "ab"]
    assert all((HERE / a).exists() for a in out), [a for a in out if not (HERE / a).exists()]
    return out


def fit_clips(shots):
    """Using the last render's timing (timeline.json, same shot count), move each stock clip's start so the shot ends
    before the clip does, and slow the clip down slightly if it is still too short (a looping clip jumps back to frame 0)."""
    import subprocess
    tl_path = HERE / "../output/kola-full_work/timeline.json"
    if not tl_path.exists():
        return
    tl = json.loads(tl_path.read_text())
    if len(tl) != len(shots):
        print("fit_clips: shot count changed, run --stills again for exact timing")
        return
    durs = {}
    for sh, t in zip(shots, tl):
        f = sh["v"].get("video", "")
        if not f.startswith("stock/"):
            continue
        if f not in durs:
            durs[f] = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(HERE / f)]))
        need, clip = t["dur"] + 0.35, durs[f]
        if sh["v"].get("start", 0) + need > clip:
            sh["v"]["start"] = round(max(0.0, clip - need), 2)
            if need > clip - 0.1:
                sh["v"]["rate"] = round((clip - 0.2) / need, 3)


def main():
    shots, cues, used = [], [{"shot": 0, "music": TRACKS[OPEN][0], "start": TRACKS[OPEN][1], "volume": TRACKS[OPEN][2]}], {OPEN}
    for n, ch in enumerate(CHAPTERS, 1):
        want = words((HERE / "chapters" / f"ch{n}.txt").read_text())
        got = [w for text, _, _ in ch for w in words(text)]
        if want != got:
            i = next(i for i, (a, b) in enumerate(zip(want + ["<end>"], got + ["<end>"])) if a != b)
            raise SystemExit(f"ch{n}: shot text differs from the script at word {i}: script {want[i:i + 6]} vs shots {got[i:i + 6]}")
        for sh in auto([{"text": text, "v": v, **ex} for text, v, ex in split_long(split_long(ch), min_words=9)]):
            if not shots:
                sh.pop("in", None)
            sh.setdefault("grade", "ember")
            if n in CH_AMB and "amb" not in sh:
                sh["amb"] = {"name": CH_AMB[n][0], "gain": CH_AMB[n][1]}
            m = sh.pop("music", None)
            if m:
                cue = {"shot": len(shots), "music": TRACKS[m][0], "volume": TRACKS[m][2]}
                if m not in used:
                    cue["start"] = TRACKS[m][1]
                    used.add(m)
                cues.append(cue)
            shots.append(sh)
    fit_clips(shots)
    spec = {"out": "../output/kola-full.mp4", "audio": takes(), "take_gap": 0.4, "speed": 1.0,
            "music_cues": cues, "music_volume": 0.34, "fade_out": 2.5, "progress": True,
            "look": {"captions": "slab", "accent": [255, 90, 42], "grade": "ember"}, "shots": shots}
    (HERE / "video.json").write_text(json.dumps(spec, indent=1, ensure_ascii=False))
    n_img = sum(1 for s in shots if kind(s["v"]) == "img")
    n_vid = sum(1 for s in shots if kind(s["v"]) == "video")
    n_ov = sum(1 for s in shots for o in s.get("overlays", []) if o["mg"] == "clip")
    print(f"{len(shots)} shots: {n_img} AI images, {n_vid} stock videos, {len(shots) - n_img - n_vid} motion-graphic shots, "
          f"{n_ov} Remotion overlays; {len(cues)} music cues")


if __name__ == "__main__":
    main()
