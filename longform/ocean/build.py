"""Build video.json for "What's Really at the Bottom of the Ocean?" (~12 min).
Three-visitors story (the Trieste crew, a whale fall, a plastic bag). Abyss look: sonar captions (cyan word + ping ring),
cool "abyss" grade, "sink" transitions (vertical push with rising bubbles) into sonar chapter cards, true-scale depth
column and abyss stat cards, mostly public-domain NOAA Ocean Exploration footage, real underwater ambience.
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


CYAN = [60, 240, 200]
RED = [235, 70, 60]


def _lines(lines):
    return [[l, "white"] if isinstance(l, str) else [l[0], CYAN if l[1] == "accent" else RED if l[1] == "red" else l[1]] for l in lines]


def K(*lines, times=None, size=150, **kw):
    return {"mg": "kinetic", "lines": _lines(lines), "times": times or [0.0] * len(lines), "size": size, **kw}


def KO(*lines, times=None, size=120, dy=-60):   # kinetic words as an overlay on footage
    return {"mg": "kinetic", "lines": _lines(lines), "times": times or [0.0] * len(lines), "size": size, "dy": dy, "at": 0.0}


def TAG(text, at=0.0):
    return {"mg": "tag", "text": text, "at": at, "pos": [0.04, 0.13]}


# name: (file, first start, volume that levels it to ~ -15 LUFS)
TRACKS = {"intrigue": ("../../reels/audio/music/echoes.mp3", 162.865, 1.0),
          "tense": ("../../reels/audio/music/out-of-this-world.mp3", 117.26, 1.0),
          "sad": ("../../reels/audio/music/silent-descent.mp3", 0.0, 0.62),
          "confident": ("../../reels/audio/music/unforgiven.mp3", 13.63, 1.0),
          "warm": ("../../reels/audio/music/fifth-of-february.mp3", 1.6, 1.15)}
OPEN = "sad"     # silent-descent: the last video opened on trapanomics


def CHAP(extra=None):
    return {"chapter": True, **(extra or {})}


DROP = {"music_fx": "drop"}                       # monetization-safe: music cuts out on the twist
MUFFLE = {"music_fx": "muffle"}
SONAR = {"amb": {"name": "sonar", "gain": 0.10}}

CH1 = [
    ("At about nine thousand metres below the Pacific Ocean, two men heard a crack.", I("trieste-sinking", (.5, .5), 1.0, tz=1.3),
     {"punch": {"at": "@crack"}, "sfx": [{"name": "hull-crack", "at": "@crack"}], "shake": ["@crack"]}),
    ("Not a creak.", I("sphere-inside", (.5, .5), 1.1, tz=1.3), {"in": "cut"}),
    ("Not a groan.", I("porthole-dark", (.5, .5), 1.0, tz=1.2), {"in": "cut"}),
    ("A crack, loud enough to shake the whole cabin around them.", I("window-crack", (.5, .5), 1.0, tz=1.35),
     {"in": "cut", "sfx": [{"name": "hull-crack", "at": 0.1, "gain": 0.5}], "shake": [0.15]}),
    ("It was January the twenty third, nineteen sixty.", I("trieste-surface", (.5, .5), 1.0, tz=1.25), {"overlays": [RM("trieste", "@january")]}),
    ("Jacques Piccard and Don Walsh were sealed inside a steel sphere about two metres wide,", I("sphere-inside", (.5, .45), 1.0, tz=1.3), {}),
    ("hanging under a submarine called the Trieste, sinking toward the deepest point on Earth.", I("trieste-sinking", (.5, .6), 1.3, tz=1.55),
     {"sfx": [{"name": "sinking", "at": "@sinking"}]}),
    ("Outside the walls, the water was pushing in with a force no human body could survive for a single second.", I("pressure-hull", (.5, .5), 1.0, tz=1.35), {}),
    ("They had just under two kilometres still to go.", I("trieste-sinking", (.5, .7), 1.4, tz=1.65), {}),
    ("And something had just broken.", I("window-crack", (.5, .45), 1.4, tz=1.7), {**DROP, "in": "cut", "sfx": [{"name": "bass", "at": "@broken"}]}),
    ("They looked at each other.", I("porthole-dark", (.45, .5), 1.2, tz=1.4), {}),
    ("And they kept going.", V("bubbles", 2.0, 1.1), {"sfx": [{"name": "bubbles", "at": 0.1}]}),
    ("I want to tell you why.", V("anglerfish", 2.0, 1.1), {"music": "intrigue"}),
    ("Because what they found at the bottom, and what's been found there since, is stranger than almost anything you'll see in a science fiction film.",
     V("whiplash", 2.0, 1.1), {}),
    ("Here's how I want to tell it.", V("rov", 1.0, 1.1), {}),
    ("Of all the things that have ever sunk, dived or drifted to the bottom of the ocean,", V("whiplash", 30.0, 1.1), {}),
    ("three visitors tell you almost everything about the place.", V("nodules", 80.0, 1.1), {}),
    ("A handful of people in steel balls.", I("trieste-surface", (.5, .55), 1.3, tz=1.5), {"in": "cut", "sfx": [{"name": "ping", "at": 0.1}]}),
    ("A dead whale.", I("whale-sinking", (.5, .5), 1.0, tz=1.25), {"in": "cut", "sfx": [{"name": "ping", "at": 0.1}]}),
    ("And a plastic bag.", I("plastic-drifting", (.5, .5), 1.0, tz=1.25), {"in": "cut", "sfx": [{"name": "ping", "at": 0.1}]}),
    ("That's the story of this video.", V("sun-rays", 1.0, 1.1), {"music": "confident"}),
    ("Three visitors.", V("under-surface", 2.0, 1.1), {"captions": False, "overlays": [RM("title", 0.05)]}),
    ("And by the end, I think the last one will bother you more than the crack did.", I("plastic-bag-deep", (.5, .5), 1.0, tz=1.3), MUFFLE),
]

CH2 = [
    ("Before we go down, let's get the size of this thing in our heads, because I honestly didn't have it right.", HF("c_size"), CHAP({"music": "intrigue"})),
    ("The deepest place in the ocean is called the Challenger Deep.", V("nodules", 45.0, 1.15), {}),
    ("It's a slot at the bottom of the Mariana Trench, in the western Pacific, and it's about eleven kilometres down.", V("sonar-crop", 1.0, 1.1), SONAR),
    ("Eleven kilometres sounds like a number.", K("11 KM", ("JUST A NUMBER?", "accent"), times=[0.0, "@number"], size=170), {"sfx": [{"name": "bass", "at": "@number"}]}),
    ("So here's a picture.", V("open-ocean", 2.0, 1.1), {}),
    ("If you dropped Mount Everest into it, the summit would still be sitting under more than two kilometres of water.", HF("d_everest", 0.0), {"captions": False}),
    ("A passenger jet cruises at about the same height above you as the bottom of that trench is below the surface.", V("above-clouds", 1.0, 1.1), {}),
    ("And the water down there is heavy.", V("dumbo", 8.0, 1.1), {}),
    ("At the bottom, the pressure is more than a thousand times what you feel right now.", HF("pressure", 0.2), {"captions": False}),
    ("Imagine the weight of a small car, resting on every square centimetre of your body.", I("pressure-hull", (.5, .5), 1.2, tz=1.5), {"sfx": [{"name": "boom", "at": "@car", "gain": 0.6}]}),
    ("Every bit of you, at the same time.", V("seacucumber", 55.0, 1.1), {}),
    ("Oh, and it's completely dark.", V("jelly-dark", 1.0, 1.1), {"in": "cut"}),
    ("Sunlight fades fast in water.", V("sun-rays2", 1.0, 1.1), {}),
    ("By a thousand metres down, the last of it is gone.", V("jelly2", 1.0, 1.1), {}),
    ("Everything below that has never seen a sunrise.", V("anglerfish", 22.0, 1.1), {}),
    ("Not once, in all of history.", V("anglerfish", 12.0, 1.15), {}),
    ("So the obvious question is, why would anyone go there?", V("auv-lower", 6.0, 1.1), {}),
    ("And for a long time, the honest answer was, to prove that you could.", I("trieste-surface", (.45, .5), 1.0, tz=1.3), MUFFLE),
]

CH3 = [
    ("The Trieste wasn't really a submarine. It was more like an underwater balloon.", HF("c_v1"), CHAP({"music": "tense"})),
    ("A huge float on top, full of petrol, because petrol is lighter than water and barely squeezes under pressure.", I("trieste-surface", (.5, .4), 1.1, tz=1.4), {}),
    ("And hanging under it, that small steel sphere, with two men folded up inside.", I("sphere-inside", (.5, .5), 1.0, tz=1.3), {}),
    ("To go down, they let it sink.", I("trieste-sinking", (.5, .5), 1.1, tz=1.35), {"sfx": [{"name": "bubbles", "at": "@sink"}]}),
    ("To come back up, they dropped tonnes of iron pellets.", V("bubbles2", 2.0, 1.1), {}),
    ("That was the whole plan.", V("bubbles2", 30.0, 1.1), {}),
    ("No engine to drive them home.", V("rov", 5.0, 1.2), {}),
    ("Just, let go of the weight, and hope.", V("bubbles", 20.0, 1.1), {}),
    ("The trip down took nearly five hours.", HF("trip", 0.2), {"captions": False}),
    ("Somewhere past nine thousand metres came the crack.", I("window-crack", (.5, .5), 1.0, tz=1.4),
     {"sfx": [{"name": "hull-crack", "at": "@crack"}], "shake": ["@crack"]}),
    ("They later found out it was a window in the entrance tunnel, a flooded section outside their cabin, separated from them by a thick steel hatch.",
     I("pressure-hull", (.4, .5), 1.0, tz=1.3), {}),
    ("If it had been their window, you wouldn't be watching this video about them.", I("submersible-window", (.5, .5), 1.0, tz=1.3), {}),
    ("And then they landed.", I("sediment-cloud", (.5, .6), 1.2, tz=1.4), {**MUFFLE, "sfx": [{"name": "impact", "at": "@landed", "gain": 0.6}]}),
    ("They had twenty minutes at the bottom of the world.", V("seacucumber", 2.0, 1.1), {}),
    ("And when they touched down, the submarine kicked up a cloud of soft sediment, a fine pale ooze that hung in the water like smoke.",
     I("sediment-cloud", (.5, .5), 1.0, tz=1.3), {}),
    ("They could barely see anything.", I("sediment-cloud", (.3, .5), 1.4, tz=1.6), {}),
    ("The deepest view any human had ever had, and it was mostly fog.", V("seacucumber", 10.0, 1.15), {}),
    ("Then they dropped their weights, and rose for more than three hours back to the light.", V("sun-rays", 4.0, 1.1), {}),
    ("Here's the part that gets me.", V("open-ocean", 12.0, 1.1), {"music": "intrigue"}),
    ("After that day, nobody went back.", V("dogfish", 2.0, 1.1), {}),
    ("Not for fifty two years.", K("52", ("YEARS", "accent"), times=[0.0, "@years"], size=200), {"sfx": [{"name": "bass", "at": "@fifty"}]}),
    ("People walked on the Moon.", V("moon", 1.0, 1.1), {}),
    ("Twelve of them.", V("moon", 5.0, 1.25), {"in": "cut"}),
    ("And in all that time, the deepest point on our own planet had exactly two visitors.", HF("moon", 0.2), {"captions": False}),
    ("It wasn't until twenty twelve that the film director James Cameron went down alone, in a submarine he helped design himself.",
     I("cameron-sub", (.5, .5), 1.0, tz=1.3), {"overlays": [RM("cameron", "@twenty")]}),
    ("Since then a few more crews have made the trip.", V("auv-lower", 1.0, 1.1), {}),
    ("But think about that.", V("rov-arm", 1.0, 1.1), {}),
    ("For most of the last sixty years, more people had walked on the Moon", V("moon", 2.0, 1.15), {}),
    ("than had ever touched the bottom of that trench.", I("trench-camera", (.5, .5), 1.0, tz=1.3), {"in": "cut"}),
]

CH4 = [
    ("So what lives down there? For most of history, scientists assumed the answer was, basically nothing.", HF("c_city"), CHAP({"music": "intrigue"})),
    ("No light means no plants.", V("jelly-dark", 6.0, 1.1), {}),
    ("No plants means no food.", V("nodules", 100.0, 1.1), {}),
    ("The deep sea was supposed to be a desert.", V("nodules", 10.0, 1.1), {}),
    ("Then in nineteen seventy seven, a team took a small submarine called Alvin to a volcanic ridge near the Galapagos Islands, more than two kilometres down.",
     I("alvin-1977", (.5, .5), 1.0, tz=1.3), {"overlays": [RM("alvin", "@alvin")]}),
    ("They were geologists.", V("rov", 3.0, 1.1), {}),
    ("They were looking for hot water seeping out of the seafloor.", V("vents", 2.0, 1.1), {}),
    ("There wasn't a single biologist on the ship, because why would you need one in a desert?", V("ship-deck", 2.0, 1.1), {}),
    ("They found the hot water.", V("vents", 12.0, 1.15), {}),
    ("They also found a city.", I("vent-city", (.5, .5), 1.0, tz=1.3), {**DROP, "in": "cut", "sfx": [{"name": "reveal", "at": "@city"}]}),
    ("Giant tube worms, some taller than a person, with blood red tips.", I("tubeworm-close", (.5, .6), 1.0, tz=1.25), {"music": "warm"}),
    ("Clams the size of dinner plates.", V("vents", 36.0, 1.15), {}),
    ("Crabs, shrimp, fish.", V("ventshrimp", 1.0, 1.1), {}),
    ("All crowded around cracks in the rock where warm, shimmering water was seeping out of the Earth.", V("vents", 20.0, 1.1), {}),
    ("A few years later, explorers found vents nearby blasting out water hotter than a kitchen oven, with life packed around those too.", V("vents", 30.0, 1.1), {}),
    ("And none of it ran on sunlight.", V("vents", 40.0, 1.1), {}),
    ("Bacteria were living off the chemicals in that hot water, turning them into food.", V("ventshrimp", 7.0, 1.15), {}),
    ("The tube worms don't even have a mouth or a stomach.", I("tubeworm-close", (.4, .4), 1.3, tz=1.6), {}),
    ("They carry the bacteria inside their bodies, and the bacteria feed them from the inside.", V("ventshrimp", 10.0, 1.2), {}),
    ("That discovery didn't just change ocean science.", V("rov-arm", 5.0, 1.1), {}),
    ("It changed what we think life needs.", V("glass-squid", 1.0, 1.1), {}),
    ("If life can live on chemistry in the dark, on Earth, then maybe it can on a frozen moon somewhere too.", I("europa", (.5, .5), 1.0, tz=1.3), {}),
    ("That's a big reason NASA gets excited about places like Europa today.", I("europa", (.55, .45), 1.35, tz=1.6), MUFFLE),
]

CH5 = [
    ("But vents are rare. Most of the deep seafloor really is a quiet, cold plain of mud.", HF("c_v2"), CHAP({"music": "sad"})),
    ("Food arrives slowly, drifting down from above.", V("sun-rays2", 8.0, 1.15), {}),
    ("Scientists call it marine snow.", I("marine-snow-fall", (.5, .5), 1.0, tz=1.3), {"overlays": [KO(("MARINE SNOW", "accent"), times=["@marine"], size=110, dy=-330)]}),
    ("Little flakes of dead plankton, droppings and dust, falling for weeks before they reach the bottom.", I("marine-snow-fall", (.5, .65), 1.3, tz=1.6), {}),
    ("And then, every so often, the sky falls.", I("whale-sinking", (.5, .4), 1.0, tz=1.3), {"sfx": [{"name": "sinking", "at": "@sky"}]}),
    ("When a great whale dies, it usually sinks.", I("whale-sinking", (.5, .6), 1.3, tz=1.5), {}),
    ("Tens of tonnes of food, landing on a seafloor that normally gets crumbs.", I("whale-fall", (.5, .5), 1.0, tz=1.3), {"sfx": [{"name": "boom", "at": "@landing", "gain": 0.5}]}),
    ("Scientists call it a whale fall, and it turns into a feast that can keep going for years.", I("whale-fall", (.4, .55), 1.3, tz=1.55),
     {"overlays": [KO(("WHALE FALL", "accent"), times=["@whale"], size=110, dy=-330)]}),
    ("Sometimes decades.", I("whale-bones", (.5, .5), 1.0, tz=1.2), {}),
    ("First come the scavengers.", V("hagfish-crop", 1.0, 1.1), {}),
    ("Hagfish,", V("hagfish-crop", 10.0, 1.2), {"in": "cut"}),
    ("sleeper sharks, crabs, stripping the soft tissue.", I("sleeper-shark", (.5, .5), 1.0, tz=1.3), {"in": "cut"}),
    ("Then crowds of smaller animals moving into the bones and the mud around them.", V("isopod", 20.0, 1.1), {}),
    ("And then come the strangest ones.", I("whale-bones", (.45, .5), 1.3, tz=1.5), {}),
    ("In two thousand and two, researchers in Monterey Canyon, off California, sent a robot down to a dead grey whale", V("rov", 1.0, 1.15),
     {"overlays": [RM("mbari", "@monterey")]}),
    ("and found the bones covered in something that looked like red fuzz.", I("osedax-macro", (.5, .5), 1.0, tz=1.3), {}),
    ("They were worms.", I("osedax-macro", (.4, .45), 1.4, tz=1.6), {"in": "cut"}),
    ("Tiny ones, with no mouth and no gut.", I("osedax-macro", (.6, .55), 1.6, tz=1.9), {"in": "cut"}),
    ("They push roots into the bone and dissolve it, with help from bacteria living inside them.", I("whale-bones", (.55, .5), 1.0, tz=1.3), {}),
    ("The scientists named them Osedax. It's Latin for bone devourer.", K("OSEDAX", ("= BONE DEVOURER", "accent"), times=["@osedax", "@bone"], size=150),
     {"sfx": [{"name": "pop", "at": "@osedax"}, {"name": "bass", "at": "@bone"}]}),
    ("So when you think about the bottom of the ocean, don't just picture empty dark mud.", V("seacucumber", 20.0, 1.1), {}),
    ("Picture a place where a single death can feed a whole community for a generation.", V("shark", 5.0, 1.1), {}),
    ("There are probably thousands of whale skeletons down there right now, each one its own little island of life.", V("octopus", 1.0, 1.1), {}),
]

CH6 = [
    ("So life gets everywhere. But is there a limit?", HF("c_limit"), CHAP({"music": "tense"})),
    ("For fish, it looks like there is.", V("fangtooth-crop", 0.5, 1.05), {}),
    ("In twenty twenty two, a team led by the deep sea scientist Alan Jamieson dropped cameras into a trench south of Japan.",
     I("trench-camera", (.5, .5), 1.0, tz=1.3), {"overlays": [RM("jamieson", "@alan")]}),
    ("At eight thousand three hundred and thirty six metres, a small, pale, slightly see-through fish drifted into view.", I("snailfish-ghost", (.5, .5), 1.0, tz=1.3), {}),
    ("A snailfish.", V("snailfish", 0.5, 1.1), {"in": "cut"}),
    ("It's the deepest fish ever filmed.", HF("snail", 0.2), {"captions": False}),
    ("Snailfish are not what you'd imagine.", V("snailfish", 3.0, 1.15), {}),
    ("No armour, no giant teeth.", V("fangtooth-crop", 3.5, 1.1), {}),
    ("They look soft and almost cute, like a tadpole that went to the gym.", V("snailfish", 7.0, 1.2), {}),
    ("Their bodies are full of jelly and their bones are barely bones, which helps them cope with the pressure.", V("snailfish", 5.0, 1.2), {}),
    ("And scientists think that's about as deep as any fish can go.", HF("d_life", 0.0), {"captions": False}),
    ("Below roughly eight thousand two hundred metres, the chemistry inside a fish's body starts to fail.", V("isopod", 5.0, 1.1), {}),
    ("So the last three kilometres of the trench belong to other animals.", V("isopod", 15.0, 1.1), {}),
    ("Shrimp-like creatures called amphipods.", I("amphipods", (.5, .5), 1.0, tz=1.3), {}),
    ("Sea cucumbers.", V("seacucumber", 40.0, 1.1), {"in": "cut"}),
    ("Bacteria living inside the rock itself.", V("nodules", 30.0, 1.15), {"in": "cut"}),
    ("Which brings us to our third visitor.", I("plastic-drifting", (.5, .5), 1.0, tz=1.3), MUFFLE),
]

CH7 = [
    ("In nineteen ninety eight, a Japanese research robot was filming the bottom of the Mariana Trench, at about ten thousand nine hundred metres.",
     HF("c_v3"), CHAP({"music": "sad"})),
    ("Almost as deep as it gets.", I("rov-dark", (.5, .5), 1.0, tz=1.3), SONAR),
    ("And on the video, lying on the mud, was a plastic bag.", I("plastic-bag-deep", (.5, .5), 1.0, tz=1.4), {**DROP, "in": "cut", "sfx": [{"name": "bass", "at": "@bag"}]}),
    ("Nobody made a big deal of it at the time.", V("nodules", 60.0, 1.1), {}),
    ("It sat in a database for twenty years, until a group of scientists went back through thousands of deep sea dives in twenty eighteen, counting every bit of rubbish they could find.",
     V("sonar-crop", 12.0, 1.1), {"overlays": [RM("chiba", "@group")], **SONAR}),
    ("And that bag was the deepest piece of plastic ever recorded.", HF("bag", 0.2), {"captions": False}),
    ("Let that sink in.", I("plastic-bag-deep", (.5, .55), 1.35, tz=1.6), {}),
    ("Literally.", V("trash", 1.0, 1.1), {"in": "cut"}),
    ("The first people reached the bottom of the ocean in nineteen sixty.", I("trieste-sinking", (.45, .5), 1.1, tz=1.35), {}),
    ("Within about forty years, a plastic bag had followed them down.", I("plastic-drifting", (.5, .5), 1.2, tz=1.45), {}),
    ("And it's not just bags.", V("trash", 5.0, 1.2), {}),
    ("In twenty nineteen, a team led by the same scientist, Alan Jamieson, caught those tiny amphipods from six of the deepest trenches on Earth, and looked inside them.",
     I("amphipods", (.5, .5), 1.0, tz=1.35), {}),
    ("More than seven out of every ten had microscopic bits of plastic and synthetic fibres in their guts.", HF("amph", 0.2), {"captions": False}),
    ("Animals that live in total darkness, thousands of metres below any human being,", I("amphipod-plastic", (.5, .5), 1.0, tz=1.3), {}),
    ("eating our clothes and our packaging.", I("fibres-water", (.5, .5), 1.0, tz=1.3), {"in": "cut"}),
    ("So here's the uncomfortable answer to the question in the title.", V("under-surface", 8.0, 1.1), {}),
    ("What's really at the bottom of the ocean?", V("dumbo", 20.0, 1.1), {}),
    ("A world we've barely seen.", V("whiplash", 20.0, 1.1), {}),
    ("And already, a little bit of us.", I("plastic-bag-deep", (.5, .5), 1.1, tz=1.3), MUFFLE),
]

CH8 = [
    ("The craziest part of all this? We still don't really know what's down there.", HF("c_map"), CHAP({"music": "intrigue"})),
    ("Only around a quarter of the seafloor has been mapped in proper detail with modern sonar.", HF("mapped", 0.2), {"captions": False}),
    ("We have better maps of the surface of Mars", I("mars-surface", (.5, .5), 1.0, tz=1.3), {}),
    ("than of the bottom of our own ocean.", I("sonar-map", (.5, .5), 1.0, tz=1.3), {"in": "cut", **SONAR}),
    ("There are mountains down there that nobody has ever seen.", I("seamount-dark", (.5, .5), 1.0, tz=1.3), {}),
    ("Every year, expeditions find new ones.", V("sonar-crop", 20.0, 1.15), SONAR),
    ("And every deep dive still brings back animals nobody has named yet.", V("dumbo", 10.0, 1.1), {}),
    ("Some estimates say most of the species living in the deep sea are still unknown to science.", V("whiplash", 40.0, 1.1), {}),
    ("It's the biggest living space on Earth, and it's mostly blank.", V("glass-squid", 0.5, 1.1), MUFFLE),
]

CH9 = [
    ("So, would I go down there, if someone offered me a seat?", HF("c_host"), CHAP({"music": "warm"})),
    ("Honestly, I've gone back and forth on this.", V("surface", 2.0, 1.1), {}),
    ("The crack at nine thousand metres would have been the end of me, emotionally if not physically.", I("window-crack", (.5, .5), 1.1, tz=1.35), {}),
    ("Five hours sinking in the dark, inside a ball the size of a car, with water trying to crush you from every side.", I("sphere-inside", (.5, .5), 1.0, tz=1.3), {}),
    ("No thank you.", V("bubbles", 35.0, 1.1), {"in": "cut"}),
    ("But then I watched the snailfish footage again.", V("snailfish", 0.5, 1.1), {}),
    ("This little pale fish, drifting past the camera eight kilometres down, perfectly calm, in a place that would flatten me instantly.", V("snailfish", 2.0, 1.1), {}),
    ("And I thought, I would sit in that ball for a lot longer than five hours to see that with my own eyes.", I("submersible-window", (.5, .5), 1.1, tz=1.4), {}),
    ("What stuck with me most, though, wasn't the fish or the worms.", I("osedax-macro", (.5, .5), 1.0, tz=1.25), {}),
    ("It was the bag.", I("plastic-bag-deep", (.5, .5), 1.2, tz=1.4), {"in": "cut"}),
    ("We spent thousands of years wondering what was at the bottom of the sea.", V("ship-far", 1.0, 1.1), {}),
    ("And by the time we got there, our rubbish had already arrived.", V("trash", 7.0, 1.3), {}),
    ("The good news is, it's the one visitor we actually control.", V("surface", 15.0, 1.1), {"music": "confident"}),
    ("Now I want to hear from you.", V("sun-rays2", 5.0, 1.1), {}),
    ("If you could send just one thing down to the bottom of the Mariana Trench,", I("send-down", (.5, .5), 1.0, tz=1.3), {}),
    ("a camera, a robot, a message, or yourself, what would it be?", I("trench-camera", (.5, .5), 1.0, tz=1.3), {"in": "cut"}),
    ("Tell me in the comments.", V("open-ocean", 20.0, 1.1), {"captions": False, "overlays": [RM("ending", 0.05)], "sfx": [{"name": "ping", "at": 0.2}]}),
]

CHAPTERS = [CH1, CH2, CH3, CH4, CH5, CH6, CH7, CH8, CH9]

# Abyss transition grammar: a "sink" (vertical push + rising bubbles) into every sonar chapter card and onto data cards,
# cuts / blur pulls / zooms / whips inside (no ripple or burn: those were the last videos).
TRANS_SFX = {"whip": "swoosh", "zoom": "sweep", "flash": "whoosh", "glitch": "glitch", "dip": "tunnel",
             "blur": "swoosh", "sink": "bubbles"}
SURFACE = ("surface", "under-surface", "sun-rays", "sun-rays2", "ship-deck", "ship-far", "above-clouds", "moon", "open-ocean",
           "trieste-surface", "mars-surface", "europa", "send-down")
DEEP = {"name": "deep", "gain": 0.11}

def kind(v):
    return "img" if "img" in v else "video" if "video" in v and not v["video"].startswith("motion/") else "mg"


def auto(shots):
    out, prev, n = [], None, 0
    for sh in shots:
        sh = dict(sh)
        k = kind(sh["v"])
        if sh.pop("chapter", False):
            sh.setdefault("in", "sink")
            sh.setdefault("pause_before", 0.3)
            sh["captions"] = False
            sh["sfx"] = [{"name": "ping", "at": 0.45, "gain": 0.7}, {"name": "ping", "at": 2.45, "gain": 0.45}] + \
                        [{"name": "impact", "at": 0.55, "gain": 0.6}] + sh.get("sfx", [])
        if "in" not in sh and prev:
            n += 1
            sh["in"] = ("sink" if prev != "mg" else "cut") if k == "mg" else \
                ["cut", "blur", "cut", "zoom"][n % 4] if prev == "mg" else \
                ["cut", "whip", "cut", "blur", "cut", "zoom", "cut", "whip"][n % 8]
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
        if len(ws) < min_words or kind(v) == "mg" or ex.get("chapter") or (v.get("grade") is False and "img" in v):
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
    tl_path = HERE / "../output/ocean-full_work/timeline.json"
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
            sh.setdefault("grade", "abyss")
            src = (sh["v"].get("img") or sh["v"].get("video") or "").split("/")[-1].rsplit(".", 1)[0]
            if src not in SURFACE and "amb" not in sh:
                sh["amb"] = DEEP
            m = sh.pop("music", None)
            if m:
                cue = {"shot": len(shots), "music": TRACKS[m][0], "volume": TRACKS[m][2]}
                if m not in used:
                    cue["start"] = TRACKS[m][1]
                    used.add(m)
                cues.append(cue)
            shots.append(sh)
    fit_clips(shots)
    spec = {"out": "../output/ocean-full.mp4", "audio": takes(), "take_gap": 0.4, "speed": 1.0,
            "music_cues": cues, "music_volume": 0.36, "fade_out": 2.5, "progress": True,
            "look": {"captions": "sonar", "accent": CYAN, "grade": "abyss"}, "shots": shots}
    (HERE / "video.json").write_text(json.dumps(spec, indent=1, ensure_ascii=False))
    n_img = sum(1 for s in shots if kind(s["v"]) == "img")
    n_vid = sum(1 for s in shots if kind(s["v"]) == "video")
    n_ov = sum(1 for s in shots for o in s.get("overlays", []) if o["mg"] == "clip")
    print(f"{len(shots)} shots: {n_img} AI images, {n_vid} stock videos, {len(shots) - n_img - n_vid} motion-graphic shots, "
          f"{n_ov} Remotion overlays; {len(cues)} music cues")


if __name__ == "__main__":
    main()
