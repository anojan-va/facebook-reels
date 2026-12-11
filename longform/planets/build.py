"""Build video.json for "The 10 Strangest Planets Ever Discovered" (~12 min). Space-tour look: pill captions, violet accent,
tour HUD (left), "space" grade, warp/whip/flash/zoom transitions, rank cards + planet dossiers (see make_long.py "look").

Compact (text, visual, extras) lists per chapter. Transitions, transition SFX, chapter openers and music cues are
added by rule (auto()); extras override. Shot texts are checked word for word against chapters/chN.txt.
Visual sources: I() cinematic AI still, V() Mixkit stock, HF() HyperFrames card (motion/*.mp4), RM() Remotion alpha
overlay (motion/<name>/ PNG sequence), K() kinetic text and the renderer's own motion graphics.
Usage: python3 build.py  ->  video.json
"""
import json
import re
from pathlib import Path

HERE = Path(__file__).parent


def I(n, f=(.5, .5), z=1.05, to=None, tz=None, **kw):
    v = {"img": f"img/{n}.jpg", "focus": list(f), "zoom": z, "drift": kw.pop("drift", 0.06), **kw}
    if to or tz:
        v.update({"to": list(to or f), "to_zoom": tz or z, "drift": 0})
    return v


def V(n, st=1.0, z=1.08, **kw):
    return {"video": f"stock/{n}.mp4", "start": st, "zoom": z, "drift": kw.pop("drift", 0.06), **kw}


def HF(n, st=0.0):
    return {"video": f"motion/{n}.mp4", "start": st, "zoom": 1.0, "drift": 0.0, "grade": False}


def RM(n, at=0.0, **kw):
    return {"mg": "clip", "dir": f"motion/{n}", "at": at, **kw}


def K(*lines, times=None, size=150, **kw):
    lines = [[l, "white"] if isinstance(l, str) else [l[0], ACCENT if l[1] == "accent" else CYAN if l[1] == "cyan" else ORANGE if l[1] == "orange" else l[1]] for l in lines]
    return {"mg": "kinetic", "lines": lines, "times": times or [0.0] * len(lines), "size": size, **kw}


def _K_old(*lines, times=None, size=150, **kw):
    lines = [[l, "white"] if isinstance(l, str) else list(l) for l in lines]
    return {"mg": "kinetic", "lines": lines, "times": times or [0.0] * len(lines), "size": size, **kw}


def KO(*lines, times=None, size=130, dy=-60):   # kinetic words as an overlay on footage
    lines = [[l, "white"] if isinstance(l, str) else [l[0], ACCENT if l[1] == "accent" else CYAN if l[1] == "cyan" else ORANGE if l[1] == "orange" else l[1]] for l in lines]
    return {"mg": "kinetic", "lines": lines, "times": times or [0.0] * len(lines), "size": size, "dy": dy, "at": 0.0}


ORANGE = [255, 122, 26]
ACCENT = [180, 108, 255]
CYAN = [143, 233, 255]


def TAG(text, at=0.0):
    return {"mg": "tag", "text": text, "at": at, "pos": [0.04, 0.13]}


# name: (file, first start, volume that levels it to ~ -15 LUFS)
TRACKS = {"intrigue": ("../../reels/audio/music/echoes.mp3", 162.865, 1.0),
          "punchy": ("../../reels/audio/music/trapanomics.mp3", 0.0, 0.56),
          "tense": ("../../reels/audio/music/out-of-this-world.mp3", 117.26, 1.0),
          "sad": ("../../reels/audio/music/silent-descent.mp3", 0.0, 0.62),
          "confident": ("../../reels/audio/music/unforgiven.mp3", 13.63, 1.0),
          "warm": ("../../reels/audio/music/fifth-of-february.mp3", 1.6, 1.15)}





def RANK(n, name, extra=None):
    return {"chapter": True, "hud": f"TOUR STOP {11 - n} OF 10 · #{n} {name}", **(extra or {})}


CH1 = [
    ("On Neptune, it rains diamonds.", I("neptune", (.6, .5), 1.0, tz=1.3), {"punch": True, "sfx": ["hook"], "hud": "THE STRANGE PLANETS TOUR"}),
    ("Deep inside the planet, the pressure is so extreme that carbon gets squeezed into crystals,", I("diamond-rain", (.5, .5), 1.0, to=(.5, .65), tz=1.35), {}),
    ("which sink slowly toward the core.", I("diamond-rain", (.5, .7), 1.4, to=(.5, .85), tz=1.7), {"in": "cut"}),
    ("In twenty seventeen, scientists blasted plastic with powerful lasers", I("lab-laser", (.5, .5), 1.0, tz=1.3), {"overlays": [TAG("SLAC LAB · 2017")],
     "sfx": [{"name": "zap", "at": "@lasers"}]}),
    ("and actually made tiny diamonds in the lab.", I("diamond-rain", (.45, .4), 1.6, tz=1.9), {"sfx": [{"name": "sparkle", "at": "@diamonds"}]}),
    ("Sounds crazy, right?", K("SOUNDS CRAZY,", ("RIGHT?", "accent"), times=[0.0, "@right"], size=160), {}),
    ("Well, that's the normal stuff. That's our own solar system.", V("earth", 1.0, 1.08), {}),
    ("Out there, around other stars,", V("milkyway", 1.0, 1.1, drift=0.1), {}),
    ("astronomers have now found more than six thousand planets.", I("telescope-night", (.5, .5), 1.0, tz=1.3),
     {"overlays": [RM("n6000", "@six-0.1")], "captions": False}),
    ("And some of them are so strange they sound made up.", I("exo-lineup", (.5, .5), 1.0, tz=1.35), {}),
    ("A planet with two suns.", I("k16-twosuns", (.5, .5), 1.1, tz=1.4), {"in": "flash"}),
    ("A planet blacker than coal.", I("tres-black", (.55, .5), 1.1, tz=1.4), {"in": "flash"}),
    ("A planet where it rains iron.", I("wasp76-rain", (.5, .4), 1.1, tz=1.4), {"in": "flash", "sfx": [{"name": "glass", "at": "@iron", "gain": 0.4}]}),
    ("Today, we're going on a tour.", I("ship-window", (.5, .5), 1.0, tz=1.3), {"music": "punchy"}),
    ("Ten worlds, ranked from strange to absolutely unbelievable.", HF("ladder0"), {"in": "zoom", "captions": False}),
    ("Every fact is real, and every planet is out there right now.", V("deepfield", 1.0, 1.1), {"overlays": [RM("title", 0.3)], "captions": False}),
    ("And for every stop, I'll show you what it would actually be like to be there.", I("ship-orbit", (.5, .5), 1.0, tz=1.3), {}),
    ("Buckle up.", V("rocket", 1.0, 1.1), {"in": "cut", "sfx": [{"name": "trailer", "at": 0.0, "gain": 0.6}]}),
    ("Our first stop is about two hundred and forty five light years away.", V("nebula", 0.5, 1.15), {"in": "warp"}),
]

CH2 = [
    ("Number ten. Kepler sixteen b. The planet with two suns.", HF("r10"), RANK(10, "KEPLER-16b", {"music": "confident"})),
    ("If you've seen Star Wars, you remember Luke Skywalker watching two suns set over the desert.", I("desert-twosuns", (.5, .5), 1.0, to=(.5, .45), tz=1.3), {}),
    ("In twenty eleven, NASA's Kepler space telescope found a real version.", I("kepler-telescope", (.5, .5), 1.0, tz=1.35), {"overlays": [TAG("NASA KEPLER · 2011")]}),
    ("Astronomers spotted it by watching the two stars dim, again and again,", I("transit-dim", (.4, .5), 1.0, tz=1.4), {}),
    ("as the planet crossed in front of them.", I("transit-dim", (.45, .5), 1.5, tz=1.8), {"in": "cut"}),
    ("Kepler sixteen b circles not one star, but two.", I("k16-system", (.5, .5), 1.0, tz=1.35), {"voice_fx": {"at": "@two", "fx": "echo"}}),
    ("The two stars dance around each other every forty one days,", HF("binary"), {"in": "zoom", "captions": False}),
    ("and the planet goes around both of them every two hundred and twenty nine days.", HF("binary", 2.0), {"in": "cut", "captions": False}),
    ("So the sky has two sunrises and two sunsets.", I("k16-twosuns", (.4, .45), 1.0, to=(.35, .4), tz=1.3), {}),
    ("There's just one problem.", K("ONE", ("PROBLEM.", "accent"), times=[0.0, "@problem"], size=180), {"in": "glitch", "sfx": [{"name": "glitch", "at": 0.0, "gain": 0.5}]}),
    ("Kepler sixteen b is a gas giant, about the size of Saturn.", HF("d10"), {"in": "whip", "captions": False}),
    ("There's no desert, no ground, nowhere to stand.", K("NO DESERT.", "NO GROUND.", ("NOWHERE TO STAND.", "accent"), times=[0.0, "@ground", "@nowhere"], size=130),
     {"sfx": [{"name": "pop", "at": "@ground"}, {"name": "bass", "at": "@nowhere"}]}),
    ("And it's freezing, somewhere around minus seventy to minus a hundred degrees Celsius.", I("k16-cold", (.6, .4), 1.4, tz=1.7),
     {"overlays": [KO(("−70 TO −100 °C", "cyan"), times=["@minus"], size=110, dy=300)], "grade": "cold"}),
    ("So the view is incredible.", I("ship-orbit", (.5, .45), 1.1, tz=1.4), {"grade": "space"}),
    ("You'd just have to enjoy it from a spaceship.", I("ship-window", (.5, .5), 1.2, tz=1.5), {}),
    ("Number nine. TrES two b. The planet blacker than coal.", HF("r9"), RANK(9, "TrES-2b", {"music": "intrigue"})),
    ("This planet is about the size of Jupiter,", I("jupiter", (.4, .5), 1.0, tz=1.3), {}),
    ("and it sits around seven hundred and fifty light years away.", V("cluster", 1.0, 1.12), {"overlays": [TAG("~750 LIGHT-YEARS")]}),
    ("In twenty eleven, astronomers measured how much light it reflects.", I("telescope-night", (.5, .4), 1.3, tz=1.6), {"overlays": [TAG("KIPPING & SPIEGEL · 2011")]}),
    ("The answer?", I("tres-black", (.6, .5), 1.0, tz=1.15), {"music_fx": "muffle"}),
    ("Less than one percent.", HF("reflect9", 0.6), {"in": "flash", "captions": False, "sfx": [{"name": "bass", "at": 0.1}]}),
    ("For comparison, Jupiter reflects about a third of the sunlight that hits it.", HF("reflect9", 2.4), {"in": "cut", "captions": False}),
    ("That makes it darker than coal, darker than black paint,", I("coal", (.5, .5), 1.0, tz=1.35),
     {"overlays": [KO("DARKER THAN COAL.", ("DARKER THAN BLACK PAINT.", "accent"), times=["@coal", "@paint"], size=90)], "captions": False}),
    ("darker than any planet or moon in our solar system.", I("tres-black", (.55, .5), 1.3, tz=1.6), {}),
    ("It's so hot, more than a thousand degrees, that it gives off a very faint red glow.", I("tres-ember", (.6, .5), 1.0, tz=1.4), {"grade": "lava"}),
    ("Imagine a giant black ball, glowing like the last embers of a campfire.", V("embers", 1.0, 1.15), {"grade": "space"}),
    ("Nobody knows exactly what makes it so dark.", I("tres-ember", (.65, .5), 1.5, tz=1.8), {"in": "glitch"}),
    ("Scientists think its atmosphere may be full of gases that swallow almost all the light.", HF("d9"), {"in": "whip", "captions": False}),
]

CH3 = [
    ("Number eight. LTT nine seven seven nine b. The mirror planet.", HF("r8"), RANK(8, "LTT 9779b", {"music": "confident"})),
    ("If our last planet was the darkest, this one is the opposite.", I("ltt-mirror", (.45, .5), 1.0, tz=1.35), {"in": "flash"}),
    ("It's about the size of Neptune, roughly two hundred and sixty light years away, and its year lasts just nineteen hours.", HF("d8"), {"in": "whip", "captions": False}),
    ("In twenty twenty three, the European space telescope CHEOPS", I("cheops", (.6, .5), 1.0, tz=1.35), {"overlays": [TAG("ESA CHEOPS · 2023")]}),
    ("found that it reflects about three quarters of the light that hits it.", HF("reflect8", 0.4), {"in": "zoom", "captions": False}),
    ("That makes it the shiniest planet ever found outside our solar system.", HF("reflect8", 3.0), {"in": "cut", "captions": False,
     "sfx": [{"name": "sparkle", "at": "@shiniest"}]}),
    ("The reason is its clouds.", I("ltt-clouds", (.5, .5), 1.0, tz=1.3), {}),
    ("They're made of glass and metal.", I("ltt-clouds", (.6, .45), 1.5, tz=1.8), {"in": "cut",
     "overlays": [KO("GLASS", ("& METAL", "accent"), times=["@glass", "@metal"], size=130)], "captions": False}),
    ("On the day side it's around two thousand degrees.", V("alien-sun", 1.0, 1.12), {"grade": "lava"}),
    ("That should be too hot for clouds at all.", I("ltt-mirror", (.4, .5), 1.4, tz=1.7), {"grade": "space"}),
    ("But the air is so full of metal vapour that the clouds form anyway.", V("molten", 0.3, 1.15), {"in": "glitch"}),
    ("And scientists think those clouds act like a giant mirror,", I("ltt-mirror", (.45, .5), 1.0, tz=1.2), {}),
    ("bouncing heat away and stopping the planet from boiling off completely.", I("ltt-clouds", (.5, .5), 1.2, to=(.5, .35), tz=1.5), {}),
    ("A planet wearing a suit of metal clouds, just to survive.", I("ltt-mirror", (.55, .5), 1.6, tz=1.9), {"voice_fx": {"at": "@survive", "fx": "echo"}}),
    ("Number seven. WASP one nine three b. The cotton candy planet.", HF("r7"), RANK(7, "WASP-193b", {"music": "punchy"})),
    ("This one is about one thousand two hundred light years away,", V("deepfield", 6.0, 1.15), {"overlays": [TAG("~1,200 LIGHT-YEARS")]}),
    ("and it's huge, about fifty percent wider than Jupiter.", I("wasp193-puff", (.5, .5), 1.0, tz=1.35), {}),
    ("But it weighs almost nothing.", K("IT WEIGHS", ("ALMOST NOTHING", "accent"), times=[0.0, "@almost"], size=150), {"sfx": [{"name": "pop", "at": "@nothing"}]}),
    ("When scientists measured its mass in twenty twenty four,", HF("d7"), {"in": "whip", "captions": False}),
    ("they found it's about seven times less dense than Jupiter.", HF("d7", 2.4), {"in": "cut", "captions": False}),
    ("Its density is close to cotton candy.", V("cottoncandy", 1.0, 1.15), {"sfx": [{"name": "pop", "at": "@cotton"}]}),
    ("Saturn is famous for being light enough to float on water.", I("cotton-candy", (.5, .5), 1.0, tz=1.3), {}),
    ("This planet is more than fifteen times less dense than water.", HF("density", 0.4), {"in": "zoom", "captions": False}),
    ("If you could find a bathtub big enough, this planet would float. Easily.", I("bathtub-planet", (.5, .5), 1.0, tz=1.35), {"sfx": [{"name": "pop", "at": "@float"}]}),
    ("And here's the strange part.", I("wasp193-puff", (.5, .5), 1.3, tz=1.6), {"in": "glitch", "music_fx": "muffle"}),
    ("Nobody can explain it.", I("wasp193-puff", (.5, .5), 1.7, tz=1.9), {"in": "cut", "overlays": [RM("unexplained", 0.1)], "captions": False}),
    ("The researchers said it doesn't fit any of the theories we have for how planets form.", I("galaxy-planets", (.5, .5), 1.0, tz=1.3), {}),
    ("A giant puff of gas that, according to our textbooks, shouldn't exist.", I("wasp193-puff", (.45, .5), 1.2, tz=1.5), {}),
    ("And from here on, the planets stop being just strange. They start being violent.", V("lava-fountain", 1.0, 1.15), {"in": "glitch", "grade": "lava",
     "music": "tense", "sfx": [{"name": "boom", "at": "@violent", "gain": 0.5}]}),
]

CH4 = [
    ("Number six. WASP twelve b. The planet being eaten by its star.", HF("r6"), RANK(6, "WASP-12b")),
    ("WASP twelve b is a giant planet that orbits so close to its star that a whole year lasts about twenty six hours.", HF("spiral"), {"in": "zoom", "captions": False}),
    ("It's so close that the star's gravity has stretched it into the shape of an egg.", I("wasp12-egg", (.45, .5), 1.0, tz=1.35), {"grade": "lava"}),
    ("It's also one of the hottest planets known, at more than two thousand degrees.", V("alien-sun2", 1.0, 1.12), {}),
    ("Its atmosphere is being pulled away, streaming off toward the star.", I("wasp12-stream", (.5, .5), 1.0, to=(.65, .45), tz=1.35), {}),
    ("And it gets worse.", I("wasp12-stream", (.62, .45), 1.6, tz=1.9), {"in": "glitch", "music_fx": "muffle"}),
    ("Astronomers have watched its orbit shrink, year after year.", HF("spiral", 2.0), {"in": "cut", "captions": False}),
    ("WASP twelve b is spiraling inward.", I("wasp12-spiral", (.5, .5), 1.0, tz=1.4), {"sfx": [{"name": "riser", "at": 0.0, "gain": 0.4}]}),
    ("Studies estimate that in a few million years, it will be swallowed completely.", HF("spiral", 4.0), {"in": "cut", "captions": False,
     "sfx": [{"name": "impact", "at": "@swallowed", "gain": 0.6}]}),
    ("That sounds like a long time.", V("nebula", 5.0, 1.12), {"grade": "space"}),
    ("But for a planet, it's the final moment.", I("wasp12-egg", (.6, .5), 1.5, tz=1.8), {"grade": "lava"}),
    ("We are watching a world die in slow motion.", I("wasp12-stream", (.5, .5), 1.2, tz=1.25), {"voice_fx": {"at": "@motion", "fx": "echo"}}),
    ("Number five. Gliese four three six b. The planet with a comet tail.", HF("r5"), RANK(5, "GLIESE 436b", {"music": "intrigue"})),
    ("This one is close, only about thirty light years away.", V("milkyway2", 1.0, 1.1), {"grade": "space", "overlays": [TAG("~30 LIGHT-YEARS")]}),
    ("It's about the size of Neptune and orbits a small red star every two and a half days.", HF("d5"), {"in": "whip", "captions": False}),
    ("In twenty fifteen, the Hubble telescope spotted something nobody expected.", I("hubble", (.5, .5), 1.0, tz=1.3), {"overlays": [RM("hubble15", "@hubble")], "captions": False}),
    ("A giant cloud of hydrogen pouring off the planet,", I("gj436-tail", (.6, .5), 1.0, to=(.45, .5), tz=1.3), {}),
    ("trailing behind it like the tail of a comet.", I("gj436-tail", (.4, .5), 1.5, to=(.3, .5), tz=1.8), {"in": "cut"}),
    ("The cloud is about fifty times bigger than the star itself.", I("red-dwarf", (.5, .5), 1.0, tz=1.4),
     {"overlays": [KO(("~50×", "accent"), "BIGGER THAN ITS STAR", times=["@fifty", "@bigger"], size=120)], "captions": False}),
    ("Every second, around a thousand tonnes of gas escape into space.", I("gj436-tail", (.65, .5), 1.3, tz=1.6), {"overlays": [TAG("~1,000 TONNES / SECOND")]}),
    ("So picture a planet with a glowing tail, racing around its star.", V("deepfield", 6.0, 1.15), {}),
    ("And it gets weirder.", I("gj436-ice", (.5, .5), 1.0, tz=1.2), {"in": "glitch"}),
    ("Some scientists think water deep inside may be squeezed so hard that it turns into strange forms of ice.", I("gj436-ice", (.5, .5), 1.2, tz=1.5), {}),
    ("Ice that stays solid even at hundreds of degrees.", I("gj436-ice", (.5, .4), 1.6, tz=1.9), {"in": "cut"}),
    ("Hot ice, on a planet with a tail.", K("HOT ICE.", ("+ A TAIL.", "accent"), times=[0.0, "@tail"], size=170), {"sfx": [{"name": "bass", "at": "@tail"}]}),
]

CH5 = [
    ("Number four. HD one eight nine seven three three b. The beautiful blue killer.", HF("r4"), RANK(4, "HD 189733b", {"music": "tense"})),
    ("From far away, this planet looks just like home. A deep, cobalt blue.", I("hd189-blue", (.4, .55), 1.0, tz=1.35), {}),
    ("It's only about sixty four light years away, and the Hubble telescope revealed its colour in twenty thirteen.", HF("d4"), {"in": "whip", "captions": False}),
    ("But that blue doesn't come from oceans.", V("earth-clouds", 1.0, 1.12), {"in": "glitch"}),
    ("It's a gas giant, at around a thousand degrees.", I("hd189-storm", (.5, .5), 1.0, tz=1.3), {}),
    ("Scientists think the blue comes from tiny particles of glass in its clouds.", I("hd189-glass", (.5, .5), 1.0, tz=1.35), {}),
    ("And when it rains here, it rains glass.", I("hd189-glass", (.6, .4), 1.5, tz=1.8), {"in": "cut", "sfx": [{"name": "glass", "at": "@glass"}]}),
    ("Sideways.", K(("SIDEWAYS.", "accent"), size=220), {"in": "whip", "sfx": [{"name": "swoosh-fast", "at": 0.0}]}),
    ("Winds race around this planet at around eight thousand kilometres an hour,", I("hd189-storm", (.4, .5), 1.4, to=(.65, .5), tz=1.6),
     {"overlays": [KO(("~8,000 KM/H", "cyan"), times=["@eight"], size=120, dy=300)]}),
    ("so the glass rain flies sideways through the sky.", V("rain", 1.0, 1.15), {}),
    ("And in twenty twenty four, the James Webb telescope added one more detail.", I("jwst", (.55, .5), 1.0, tz=1.35), {"overlays": [RM("jwst24", "@james")], "captions": False}),
    ("Its air contains hydrogen sulfide. The gas that smells like rotten eggs.", I("rotten-egg", (.5, .5), 1.0, tz=1.35), {"sfx": [{"name": "wrong", "at": "@rotten"}]}),
    ("So it's a planet of sideways glass rain that stinks.", I("hd189-blue", (.45, .5), 1.4, tz=1.7), {}),
    ("Number three. WASP seventy six b. The planet where it rains iron.", HF("r3"), RANK(3, "WASP-76b", {"music": "confident"})),
    ("This giant planet is about six hundred and forty light years away.", HF("d3"), {"in": "whip", "captions": False}),
    ("It always shows the same face to its star, so one side is in endless daylight, and the other is in endless night.", I("wasp76-split", (.5, .5), 1.0, to=(.62, .5), tz=1.3), {}),
    ("On the day side, temperatures climb above two thousand four hundred degrees.", HF("temp76", 0.3), {"in": "zoom", "captions": False}),
    ("That's hot enough to turn metal into gas.", I("wasp76-day", (.5, .5), 1.0, tz=1.35), {"grade": "lava"}),
    ("So iron evaporates, like water does on Earth.", V("foundry", 1.0, 1.12), {}),
    ("Then powerful winds carry that iron vapour around to the night side, where it's cooler.", I("wasp76-split", (.45, .5), 1.1, to=(.55, .5), tz=1.3), {"grade": "space"}),
    ("And there, scientists think, it condenses into drops, and falls as rain.", I("wasp76-rain", (.5, .4), 1.0, to=(.5, .6), tz=1.3), {}),
    ("Molten iron rain, falling through an endless night.", V("molten", 2.5, 1.15), {"voice_fx": {"at": "@night", "fx": "echo"}, "grade": "lava"}),
    ("In twenty twenty, astronomers using the Very Large Telescope in Chile found the evidence.", I("vlt", (.5, .5), 1.0, tz=1.3),
     {"overlays": [RM("vlt20", "@very")], "captions": False, "grade": "space"}),
    ("Iron vapour on the evening side of the planet, but not on the morning side.", I("wasp76-split", (.55, .5), 1.2, tz=1.4),
     {"overlays": [KO(("EVENING: IRON", "accent"), "MORNING: NONE", times=["@evening", "@morning"], size=100)], "captions": False}),
    ("The iron was disappearing in the dark.", I("wasp76-rain", (.5, .55), 1.5, tz=1.8), {}),
    ("Iron rain sounds like the strangest thing in the universe.", V("lava-night", 1.0, 1.15), {"grade": "lava"}),
    ("But two planets on this list are even stranger.", HF("ladder9", 0.4), {"in": "glitch", "captions": False, "music_fx": "muffle"}),
]

CH6 = [
    ("Number two. The zombie planets of PSR B twelve fifty seven.", HF("r2"), RANK(2, "PSR B1257+12", {"music": "tense"})),
    ("About two thousand three hundred light years away, there's a star that already died.", V("cluster", 2.0, 1.15), {"overlays": [TAG("~2,300 LIGHT-YEARS")], "grade": "cold"}),
    ("It exploded as a supernova,", I("supernova", (.5, .5), 1.0, tz=1.4), {"in": "flash", "shake": ["@supernova"], "sfx": [{"name": "boom", "at": "@supernova"}]}),
    ("and what's left is a pulsar.", I("pulsar-beams", (.5, .5), 1.0, tz=1.3), {}),
    ("A tiny, dead star, only a few kilometres wide,", I("pulsar-beams", (.5, .5), 1.5, tz=1.8), {"in": "cut"}),
    ("spinning around about one hundred and sixty one times every second.", HF("pulsar"), {"in": "zoom", "captions": False}),
    ("And it blasts beams of deadly radiation across space, like a cosmic lighthouse.", HF("pulsar", 3.0), {"in": "cut", "captions": False}),
    ("You'd think nothing could survive near something like that.", I("pulsar-planet", (.5, .5), 1.0, tz=1.3), {}),
    ("But in nineteen ninety two, astronomers Aleksander Wolszczan and Dale Frail found planets orbiting it.", I("arecibo", (.5, .5), 1.0, tz=1.3),
     {"overlays": [TAG("ARECIBO · WOLSZCZAN & FRAIL · 1992")], "grade": "space"}),
    ("These weren't just strange planets.", I("zombie-planets", (.5, .5), 1.0, tz=1.3), {"grade": "cold"}),
    ("They were the first planets ever confirmed outside our solar system.", I("zombie-planets", (.5, .5), 1.3, tz=1.5), {"in": "cut",
     "overlays": [RM("first", "@first-0.1")], "captions": False}),
    ("The very first ones we found were circling a corpse.", I("pulsar-planet", (.5, .7), 1.3, tz=1.6), {"voice_fx": {"at": "@corpse", "fx": "echo"}}),
    ("Today they even have spooky names.", I("zombie-planets", (.3, .5), 1.6, tz=1.8), {"in": "glitch"}),
    ("Draugr, Poltergeist and Phobetor.", HF("d2", 3.2), {"in": "cut", "captions": False}),
    ("Draugr is one of the smallest planets ever found, not much heavier than our Moon.", I("pulsar-planet", (.5, .7), 1.3, tz=1.6), {}),
    ("How they survived the explosion, or whether they formed afterwards from the wreckage, is still a mystery.", I("supernova", (.5, .5), 1.4, tz=1.7), {"grade": "space"}),
    ("And number one. Fifty five Cancri e. The planet of lava.", HF("r1"), RANK(1, "55 CANCRI e", {"music": "confident", "in": "warp"})),
    ("It's about forty one light years away, almost twice as wide as Earth, and around eight times heavier.", HF("d1"), {"in": "whip", "captions": False}),
    ("It orbits so close to its star that a year lasts less than eighteen hours.", I("cnc-lava", (.5, .4), 1.0, tz=1.3), {"grade": "lava"}),
    ("On the side facing the star, the surface is so hot that rock melts.", V("lava-glow", 1.0, 1.12), {}),
    ("Scientists think much of the planet is covered in an ocean of lava.", I("cnc-surface", (.5, .5), 1.0, tz=1.35), {}),
    ("And years ago, one study suggested something even wilder.", V("lava-aerial", 1.0, 1.12), {"in": "glitch"}),
    ("That this planet could be so rich in carbon that a big part of it might be diamond.", I("cnc-diamond", (.5, .5), 1.0, tz=1.4), {"grade": "space",
     "sfx": [{"name": "sparkle", "at": "@diamond"}]}),
    ("Later studies have questioned that idea, so it may not be a diamond planet after all.", I("cnc-diamond", (.5, .5), 1.4, tz=1.6),
     {"overlays": [TAG("DIAMOND THEORY · QUESTIONED")]}),
    ("But in twenty twenty four, the James Webb telescope found something just as exciting.", I("jwst", (.45, .5), 1.2, tz=1.5),
     {"overlays": [RM("jwst55", "@james")], "captions": False}),
    ("Signs of a real atmosphere, probably made of carbon dioxide or carbon monoxide.", I("cnc-atmos", (.5, .5), 1.0, tz=1.35), {"grade": "lava"}),
    ("Gas that may be bubbling up from the lava ocean itself.", V("lava-fountain", 4.0, 1.15), {}),
    ("It's one of the best signs yet of an atmosphere on a rocky planet around another star.", I("cnc-atmos", (.5, .5), 1.4, tz=1.7), {}),
    ("A world with lava oceans, a burning sky and, maybe, a heart of diamond.", I("cnc-surface", (.5, .45), 1.3, tz=1.6),
     {"overlays": [KO("LAVA OCEANS.", "BURNING SKY.", ("HEART OF DIAMOND?", "accent"), times=["@lava", "@burning", "@heart"], size=96)], "captions": False}),
    ("That's why it's number one.", K("#1", times=[0.0], size=260), {"sfx": [{"name": "impact", "at": 0.1}, {"name": "sparkle", "at": 0.2}]}),
]

CH7 = [
    ("So which one would I visit?", HF("host"), {"chapter": True, "music": "warm", "hud": "HOST TAKE", "grade": "warm", "in": "warp"}),
    ("Honestly, after making this video, my answer surprised me.", V("milkyway", 3.0, 1.12), {}),
    ("Not the lava planet. Not the iron rain. I'd like to come back alive.", I("cnc-surface", (.5, .75), 1.3, tz=1.5),
     {"overlays": [KO("NOT THE LAVA.", "NOT THE IRON RAIN.", times=["@lava", "@iron"], size=96, dy=-260)], "captions": False}),
    ("I'd choose Kepler sixteen b.", HF("ladder10", 0.4), {"in": "zoom", "captions": False}),
    ("I'd park my spaceship in orbit, and watch two suns rise over the clouds of a giant planet.", I("ship-orbit", (.5, .5), 1.0, tz=1.35), {}),
    ("That's a view no human has ever seen.", I("k16-twosuns", (.45, .45), 1.2, tz=1.5), {}),
    ("But the thing that stayed with me most was the pulsar.", I("pulsar-beams", (.5, .5), 1.1, tz=1.4), {"grade": "cold"}),
    ("The first planets we ever found outside our solar system were not around a star like our Sun.", V("alien-sun", 6.0, 1.1), {"grade": "warm"}),
    ("They were circling a dead star.", I("pulsar-planet", (.5, .45), 1.2, tz=1.5), {"grade": "cold"}),
    ("More than thirty years later, we know of thousands of planets,", I("exo-lineup", (.5, .5), 1.1, tz=1.4), {"grade": "warm"}),
    ("and almost every one of them is stranger than anything we imagined.", I("galaxy-planets", (.5, .5), 1.0, tz=1.3), {}),
    ("Our solar system is not the normal one. It might be the weird one.", V("earth", 0.5, 1.1), {"voice_fx": {"at": "@weird", "fx": "echo"}}),
    ("Now I want to hear from you.", V("earth-night", 1.0, 1.1), {}),
    ("Which of these ten worlds would you visit? And which one should have been number one?", HF("ladder10", 2.5), {"in": "cut", "captions": False}),
    ("Tell me in the comments.", I("ship-window", (.5, .5), 1.0, tz=1.3), {"captions": False, "overlays": [RM("ending", 0.1)], "sfx": [{"name": "sparkle", "at": 0.2}]}),
]

CHAPTERS = [CH1, CH2, CH3, CH4, CH5, CH6, CH7]

# Space-tour transition grammar: a warp jump into every tour stop, whips and cuts inside, flash onto data.
TRANS_SFX = {"whip": "swoosh", "zoom": "sweep", "flash": "whoosh", "glitch": "glitch", "dip": "tunnel",
             "iris": "swoosh-fast", "slide": "sweep", "leak": "whoosh2", "blur": "swoosh", "push": "swoosh-fast", "warp": "tunnel"}


def kind(v):
    return "img" if "img" in v else "video" if "video" in v and not v["video"].startswith("motion/") else "mg"


def auto(shots):
    out, prev, n = [], None, 0
    for sh in shots:
        sh = dict(sh)
        k = kind(sh["v"])
        if sh.pop("chapter", False):
            sh.setdefault("in", "warp")
            sh.setdefault("pause_before", 0.35)
            sh["captions"] = False
            sh["sfx"] = [{"name": "impact", "at": 0.4, "gain": 0.8}, {"name": "reveal", "at": 0.85, "gain": 0.5},
                         {"name": "click", "at": 1.7, "gain": 0.5}] + sh.get("sfx", [])
        if "in" not in sh and prev:
            n += 1
            sh["in"] = ("flash" if prev != "mg" else "cut") if k == "mg" else \
                ["whip", "cut", "zoom", "cut"][n % 4] if prev == "mg" else \
                ["cut", "whip", "cut", "zoom", "cut", "whip", "cut", "cut"][n % 8]
        t = sh.get("in")
        if t in TRANS_SFX:
            sh["sfx"] = [{"name": TRANS_SFX[t], "gain": 0.55}] + sh.get("sfx", [])
        if k == "mg" and sh["v"].get("mg") in ("kinetic", "year", "versus", "bars", "grid"):
            sh.setdefault("captions", False)
        for ov in sh.get("overlays", []):
            if ov["mg"] == "tag":
                sh["sfx"] = sh.get("sfx", []) + [{"name": "click", "at": ov["at"], "gain": 0.5}]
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
        if len(ws) < min_words or kind(v) == "mg" or ex.get("chapter"):
            out.append((text, v, ex))
            continue
        mid = len(ws) / 2
        cands = [i for i in range(3, len(ws) - 3) if re.search(r"[,.;?!]$", ws[i - 1])]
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
    for i in range(1, 13):
        w = HERE / "chapters" / f"take{i}.wav"
        out += [f"chapters/take{i}.wav"] if w.exists() else [f"chapters/take{i}{h}.wav" for h in "ab"]
    assert all((HERE / a).exists() for a in out), [a for a in out if not (HERE / a).exists()]
    return out


def main():
    shots, cues, used = [], [{"shot": 0, "music": TRACKS["intrigue"][0], "start": TRACKS["intrigue"][1], "volume": TRACKS["intrigue"][2]}], {"intrigue"}
    for n, ch in enumerate(CHAPTERS, 1):
        want = words((HERE / "chapters" / f"ch{n}.txt").read_text())
        got = [w for text, _, _ in ch for w in words(text)]
        if want != got:
            i = next(i for i, (a, b) in enumerate(zip(want + ["<end>"], got + ["<end>"])) if a != b)
            raise SystemExit(f"ch{n}: shot text differs from the script at word {i}: script {want[i:i + 6]} vs shots {got[i:i + 6]}")
        for sh in auto([{"text": text, "v": v, **ex} for text, v, ex in split_long(ch)]):
            if not shots:
                sh.pop("in", None)
            m = sh.pop("music", None)
            if m:
                cue = {"shot": len(shots), "music": TRACKS[m][0], "volume": TRACKS[m][2]}
                if m not in used:
                    cue["start"] = TRACKS[m][1]
                    used.add(m)
                cues.append(cue)
            shots.append(sh)
    spec = {"out": "../output/planets-full.mp4", "audio": takes(), "take_gap": 0.4, "speed": 1.0,
            "music_cues": cues, "music_volume": 0.36, "fade_out": 2.5, "progress": True,
            "look": {"captions": "pill", "accent": ACCENT, "hud_dot": ACCENT, "grade": "space"}, "shots": shots}
    (HERE / "video.json").write_text(json.dumps(spec, indent=1, ensure_ascii=False))
    n_img = sum(1 for s in shots if kind(s["v"]) == "img")
    n_vid = sum(1 for s in shots if kind(s["v"]) == "video")
    n_ov = sum(1 for s in shots for o in s.get("overlays", []) if o["mg"] == "clip")
    print(f"{len(shots)} shots: {n_img} AI images, {n_vid} stock videos, {len(shots) - n_img - n_vid} motion-graphic shots, "
          f"{n_ov} Remotion overlays; {len(cues)} music cues")


if __name__ == "__main__":
    main()
