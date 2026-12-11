"""Build video.json for "If All the Ice Melted, Would Your City Survive?" (~12 min). Sea-level-dial look: "line" captions
(water line fills under each phrase), ice-blue accent, no HUD, "ice" grade, wave/cut/zoom/dip transitions, dial chapter
cards and animated flood maps made from real elevation data (maps/).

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


def MAP(n, st=0.0, f=(.5, .5), z=1.0, drift=0.0):
    return {"video": f"motion/map-{n}.mp4", "start": st, "focus": list(f), "zoom": z, "drift": drift, "grade": False}


def MEND(n, f=(.5, .5), z=1.0, to=None, tz=None):
    v = I(f"mapend-{n}", f, z, to=to, tz=tz)
    v["grade"] = False
    return v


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
ACCENT = [95, 200, 255]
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





def CHAP(extra=None):
    return {"chapter": True, **(extra or {})}


NOG = {"grade": "none"}

CH1 = [
    ("Right now, about a tenth of all the land on Earth is covered in ice.", I("earth-ice", (.5, .55), 1.0, tz=1.3), {"punch": True, "sfx": ["hook"]}),
    ("Glaciers, ice caps,", V("glacier-aerial", 1.0, 1.1), {}),
    ("and two enormous ice sheets, one on Greenland and one on Antarctica.", I("greenland-sheet", (.5, .5), 1.0, tz=1.3), {}),
    ("Together, they hold almost seventy percent of all the fresh water on the planet.", I("ice-cave", (.5, .5), 1.0, tz=1.35),
     {"overlays": [KO(("~70% OF EARTH'S FRESH WATER", "accent"), times=["@seventy"], size=90, dy=330)], "captions": False}),
    ("So here's a simple question with a terrifying answer.", V("bergs", 1.0, 1.12), {}),
    ("If all of that ice melted, how high would the sea rise?", I("tide-gauge", (.5, .5), 1.0, tz=1.4), {"music_fx": "muffle"}),
    ("According to the United States Geological Survey, the answer is about seventy metres.", I("skyscraper-water", (.5, .5), 1.0, tz=1.3),
     {"overlays": [RM("n70", "@seventy-0.2")], "captions": False, "sfx": [{"name": "bass", "at": "@seventy"}]}),
    ("Some scientists put it a little lower, around sixty five. Either way, it's enormous.", I("skyscraper-water", (.45, .45), 1.4, tz=1.6), {}),
    ("That's taller than a twenty storey building.", HF("budget", 6.6), {"in": "zoom", "captions": False}),
    ("And one of the biggest surprises is that the ice most people worry about,", I("polar-bear", (.5, .5), 1.0, tz=1.3), {}),
    ("the ice at the North Pole, would hardly raise the sea at all.", V("seaice-aerial", 1.0, 1.1), {"voice_fx": {"at": "@all", "fx": "echo"}}),
    ("But a number like that is hard to picture.", I("iceberg", (.5, .5), 1.0, tz=1.3), {}),
    ("So today, we're going to do something different.", V("dark-wave", 1.0, 1.1), {"music": "intrigue"}),
    ("We're going to turn a dial, and raise the sea level, metre by metre.", HF("dial0", 0.4), {"in": "wave", "captions": False}),
    ("Using real elevation data, we'll watch the water climb,", MAP("world", 0.3), {"in": "zoom"}),
    ("and see which coastlines, which cities, and which countries disappear.", MAP("world", 3.5), {"in": "cut", "overlays": [RM("title", 0.6)], "captions": False}),
    ("And at the end, we'll answer the question that really matters.", I("coastal-city", (.5, .5), 1.0, tz=1.3), {}),
    ("Could this actually happen?", I("coastal-city", (.5, .6), 1.5, tz=1.8), {"in": "cut", "music_fx": "muffle"}),
]

CH2 = [
    ("Before we turn the dial, we need to know where the water would come from.", HF("dial0"), CHAP({"music": "intrigue"})),
    ("And there's a twist that surprises a lot of people.", V("ice-chunks", 1.0, 1.1), {}),
    ("The ice at the North Pole doesn't count.", K("THE NORTH POLE", ("DOESN'T COUNT", "accent"), times=[0.0, "@doesn't"], size=150), {"sfx": [{"name": "bass", "at": "@doesn't"}]}),
    ("The Arctic is mostly frozen ocean. That ice is already floating.", V("floes-aerial", 1.0, 1.12), {}),
    ("Think of an ice cube in a glass of water.", I("ice-glass", (.5, .5), 1.0, tz=1.35), {"sfx": [{"name": "glass", "at": "@glass", "gain": 0.4}]}),
    ("When it melts, the water level doesn't change,", HF("icecube", 1.6), {"in": "wave", "captions": False}),
    ("because floating ice already pushes aside its own weight in water.", HF("icecube", 4.8), {"in": "cut", "captions": False}),
    ("So if all the sea ice in the Arctic disappeared tomorrow, it would change the climate.", V("sea-ice-shore", 1.0, 1.1), {}),
    ("But it would barely change the sea level.", I("sea-ice", (.5, .5), 1.2, tz=1.5), {}),
    ("What matters is ice sitting on land.", I("ice-cliff-thick", (.5, .5), 1.0, tz=1.3), {"voice_fx": {"at": "@land", "fx": "echo"}}),
    ("All the mountain glaciers on Earth, from the Alps to the Himalayas,", I("alps-glacier", (.5, .5), 1.0, to=(.5, .6), tz=1.3), {}),
    ("would add less than half a metre.", HF("budget", 0.6), {"in": "wave", "captions": False}),
    ("Greenland is a much bigger story.", V("glacier-lagoon", 1.0, 1.1), {"music": "tense"}),
    ("Its ice sheet is up to three kilometres thick, and it holds enough water to raise the sea by about seven metres.", HF("budget", 2.2), {"in": "zoom", "captions": False}),
    ("It's so heavy that it has pushed the middle of the island down,", I("greenland-sheet", (.5, .5), 1.2, tz=1.5), {}),
    ("until parts of the rock underneath sit below sea level.", V("glacier-cracks", 1.0, 1.12), {}),
    ("And then there's Antarctica.", I("antarctica-plateau", (.5, .5), 1.0, tz=1.25), {"sfx": [{"name": "boom", "at": "@antarctica", "gain": 0.4}]}),
    ("Antarctica holds about ninety percent of all the ice on Earth.", I("earth-ice", (.5, .6), 1.3, tz=1.6),
     {"overlays": [KO(("~90%", "accent"), "OF ALL THE ICE ON EARTH", times=["@ninety", "@ice"], size=110)], "captions": False}),
    ("On average, its ice is more than two kilometres thick, and in some places it's nearly five kilometres deep.", I("ice-cliff-thick", (.5, .4), 1.3, tz=1.6), {}),
    ("If you could pick up all of that ice and spread it over the United States,", I("antarctica-plateau", (.4, .5), 1.4, tz=1.7), {}),
    ("it would bury the whole country under almost three kilometres of ice.", K("~3 KM", ("OF ICE", "accent"), times=[0.0, "@ice"], size=200), {"sfx": [{"name": "impact", "at": 0.1}]}),
    ("If it all melted, it would raise the sea by nearly sixty metres on its own.", HF("budget", 4.6), {"in": "wave", "captions": False}),
    ("So that's our recipe. Half a metre from glaciers, seven from Greenland, sixty from Antarctica.", HF("budget", 7.2), {"in": "cut", "captions": False}),
    ("Let's start turning the dial.", V("dark-wave", 4.0, 1.15), {}),
]

CH3 = [
    ("Dial position one. The first metres.", HF("dial1"), CHAP({"music": "sad"})),
    ("The sea is already rising.", V("surf", 1.0, 1.1), {}),
    ("Since satellites started measuring it in nineteen ninety three,", I("satellite-ocean", (.5, .5), 1.0, tz=1.3), {"overlays": [RM("nasa93", "@satellites")], "captions": False}),
    ("the global ocean has risen by about nine centimetres.", HF("riseline", 0.3), {"in": "wave", "captions": False}),
    ("That sounds tiny. But the speed has doubled, from about two millimetres a year to about four and a half.", HF("riseline", 3.4), {"in": "cut", "captions": False}),
    ("Part of that comes from melting ice.", V("drips", 1.0, 1.15), {}),
    ("The rest comes from the ocean itself getting warmer, because warm water takes up more space.", I("warm-ocean", (.5, .5), 1.0, tz=1.3), {"grade": "warm"}),
    ("And the first metre is where it starts to hurt.", I("venice-flood", (.5, .5), 1.0, tz=1.3), {}),
    ("Venice already floods so often that it built giant gates across its lagoon to hold back the sea.", I("venice-flood", (.5, .4), 1.1, tz=1.35), {}),
    ("And every extra centimetre helps storm surges reach further inland.", V("crash", 1.0, 1.12), {"sfx": [{"name": "whoosh2", "at": "@storm", "gain": 0.5}]}),
    ("About one in every ten people on Earth lives less than ten metres above the sea.", I("world-coast-night", (.5, .5), 1.0, tz=1.3),
     {"overlays": [KO(("1 IN 10 PEOPLE", "accent"), "LIVES < 10 M ABOVE THE SEA", times=["@one", "@lives"], size=96)], "captions": False}),
    ("Now let's turn the dial to seven metres. That's what Greenland alone could add.", HF("dial1", 0.6), {"in": "wave", "captions": False, "music": "tense"}),
    ("Seven metres is about the height of a two storey house.", I("two-storey", (.5, .5), 1.0, tz=1.3), {}),
    ("Look at the Netherlands.", MAP("nl7", 0.0), {"in": "zoom"}),
    ("Without its dykes and pumps, much of the country would be underwater.", MAP("nl7", 1.8), {"in": "cut"}),
    ("In Florida, the water creeps into Miami and across the southern tip of the state.", MAP("fl7", 0.6), {"in": "wave"}),
    ("And in Bangladesh, the sea pushes deep into the delta,", MAP("bd7", 0.6), {"in": "wave"}),
    ("where tens of millions of people live and farm.", I("bangladesh-delta", (.5, .5), 1.0, tz=1.3), {}),
    ("On our map, Shanghai, Ho Chi Minh City, Alexandria and Basra all have water in their streets.", K("SHANGHAI", "HO CHI MINH CITY", "ALEXANDRIA", ("BASRA", "accent"), times=["@shanghai", "@ho", "@alexandria", "@basra"], size=110),
     {"sfx": [{"name": "pop", "at": "@shanghai"}, {"name": "pop", "at": "@ho"}, {"name": "pop", "at": "@alexandria"}, {"name": "pop", "at": "@basra"}]}),
    ("Seven metres would already redraw the coastlines of the world.", V("coast", 1.0, 1.12), {}),
    ("And we haven't even touched Antarctica yet.", I("antarctica-plateau", (.5, .5), 1.2, tz=1.5), {"music_fx": "muffle", "voice_fx": {"at": "@yet", "fx": "echo"}}),
]

CH4 = [
    ("Dial position two. Seventy metres.", HF("dial2"), CHAP({"music": "confident"})),
    ("This is the world with every glacier and ice sheet gone.", MAP("world", 0.3), {"in": "zoom"}),
    ("Let's start in Europe.", MAP("europe", 0.0), {"in": "wave"}),
    ("London is gone, and so are Amsterdam and Copenhagen.", MAP("europe", 2.4), {"in": "cut"}),
    ("The Netherlands and Denmark almost completely disappear.", MEND("europe", (.42, .35), 1.4, tz=1.7), {"in": "zoom", **NOG}),
    ("The water spreads across the plains of northern Germany, all the way to Berlin.", MEND("europe", (.5, .38), 1.6, to=(.55, .4), tz=1.9), {"in": "cut", **NOG}),
    ("Venice disappears completely.", I("venice-under", (.5, .45), 1.0, tz=1.3), {}),
    ("But look at Paris. It sits just high enough to stay above the water.", MEND("europe", (.36, .52), 1.8, tz=2.1), {"in": "zoom", **NOG}),
    ("Now the United States.", MAP("usa", 0.0), {"in": "wave"}),
    ("Florida simply vanishes. The whole peninsula becomes open sea.", MAP("usa", 3.0), {"in": "cut"}),
    ("Along the east coast, New York, and much of Washington, slip under the waves.", I("nyc-flood", (.5, .5), 1.0, tz=1.3), {}),
    ("New Orleans and Houston are gone, and the Gulf of Mexico pushes far inland.", MEND("usa", (.4, .7), 1.5, to=(.3, .7), tz=1.7), {"in": "zoom", **NOG}),
    ("In Asia, the change is even bigger.", MAP("asia", 0.0), {"in": "wave"}),
    ("Shanghai disappears. So do Bangkok, Dhaka and Kolkata.", MAP("asia", 3.0), {"in": "cut"}),
    ("Even Beijing, more than a hundred kilometres from the coast, ends up below the water line.", MEND("asia", (.65, .15), 1.7, tz=2.0), {"in": "zoom", **NOG}),
    ("Tokyo, Karachi and Lagos lose most of their land as well.", I("shanghai-flood", (.5, .5), 1.0, tz=1.3), {}),
    ("In the Middle East, the sea floods the Nile delta, swallowing Alexandria and reaching Cairo.", MAP("mideast", 0.6), {"in": "wave"}),
    ("And the Persian Gulf runs up the valley of the Tigris and Euphrates, past Baghdad.", MEND("mideast", (.75, .5), 1.5, tz=1.7), {"in": "zoom", **NOG}),
    ("Further north, the Black Sea grows, and joins up with the Caspian Sea.", MEND("world", (.6, .3), 2.6, tz=2.9), {"in": "zoom", **NOG}),
    ("In South America, the Amazon becomes a giant arm of the Atlantic, reaching deep into the rainforest.", MAP("samerica", 0.6), {"in": "wave"}),
    ("And Buenos Aires, at the mouth of the River Plate, is underwater too.", MEND("samerica", (.5, .72), 1.4, tz=1.6), {"in": "zoom", **NOG}),
    ("Our map doesn't include dykes, or the slow rise of land once the ice is gone. But the big picture is clear.", MEND("world", (.5, .5), 1.0, tz=1.15), {"in": "cut", **NOG}),
    ("Studies estimate that around a third of humanity lives less than a hundred metres above the sea.", I("world-coast-night", (.5, .5), 1.2, tz=1.5),
     {"overlays": [KO(("~1 IN 3 PEOPLE", "accent"), "LIVES < 100 M ABOVE THE SEA", times=["@third", "@lives"], size=96)], "captions": False}),
    ("Many of the world's greatest cities were built right on the water's edge.", V("skyline", 1.0, 1.1), {}),
    ("Ports, farms, factories, and the fertile river deltas that feed billions of people.", I("port-cranes", (.5, .5), 1.0, tz=1.3), {}),
    ("They're almost all in the low ground.", I("delta-river", (.5, .5), 1.0, tz=1.3), {}),
]

CH5 = [
    ("Dial position three. A planet without ice.", HF("dial3"), CHAP({"music": "intrigue"})),
    ("The coastlines are only half the story.", V("icebergs-calm", 1.0, 1.1), {}),
    ("Take away the ice from Antarctica, and you'd find a very different continent underneath.", I("antarctica-nolce", (.5, .5), 1.0, tz=1.3), {}),
    ("The ice is so heavy that it has pushed the land down.", I("ice-cliff-thick", (.5, .6), 1.5, tz=1.8), {}),
    ("Under one glacier in East Antarctica, the rock sits about three and a half kilometres below sea level.", I("denman", (.5, .5), 1.0, tz=1.35),
     {"overlays": [RM("denman", "@glacier")], "captions": False}),
    ("It's the deepest point on land anywhere on Earth.", I("denman", (.5, .7), 1.5, tz=1.8), {"voice_fx": {"at": "@earth", "fx": "echo"}}),
    ("Much of West Antarctica is actually below sea level.", I("thwaites", (.5, .5), 1.0, tz=1.3), {}),
    ("Without the ice, it would become a scattering of islands and open sea.", I("antarctica-nolce", (.6, .45), 1.4, tz=1.7), {}),
    ("Over thousands of years, the land would slowly rise back up,", V("alpenglow", 1.0, 1.1), {}),
    ("just like Scandinavia is still rising today, more than ten thousand years after its ice melted.", I("fjord-norway", (.5, .5), 1.0, tz=1.3), {"grade": "none"}),
    ("Greenland would look strange too. A ring of mountains around a huge low basin, parts of it below sea level.", V("glacier-lake", 1.0, 1.12), {"grade": "ice"}),
    ("The climate would change too.", V("storm-sea" if False else "lighthouse-storm", 1.0, 1.1), {}),
    ("Fresh snow can reflect up to ninety percent of the sunlight that hits it.", HF("albedo", 0.8), {"in": "wave", "captions": False}),
    ("Dark ocean reflects only about six percent.", HF("albedo", 3.2), {"in": "cut", "captions": False}),
    ("So the less ice there is, the more heat the planet absorbs.", I("dark-ocean", (.5, .5), 1.0, tz=1.3), {}),
    ("And the faster the rest of the ice melts.", V("drips", 4.0, 1.2), {}),
    ("In summer, ships could sail straight across the top of the world, through an open Arctic Ocean.", I("arctic-ship", (.5, .5), 1.0, tz=1.3), {}),
    ("And all that fresh water pouring into the North Atlantic could weaken the ocean currents that carry warm water north,", V("dark-wave", 2.0, 1.12), {}),
    ("and keep western Europe mild.", V("ams-aerial", 1.0, 1.1), {"grade": "none"}),
    ("And then there's drinking water.", V("stream", 1.0, 1.12), {"grade": "ice"}),
    ("Almost two billion people depend on water from mountains,", I("himalaya", (.5, .5), 1.0, tz=1.3),
     {"overlays": [KO(("~2 BILLION PEOPLE", "accent"), times=["@two"], size=110, dy=320)], "captions": False}),
    ("where snow and glaciers store water in winter and release it slowly in summer.", I("mountain-river", (.5, .5), 1.0, tz=1.35), {}),
    ("Without that ice, many rivers would flood in spring and run low in the dry season.", I("dry-river", (.5, .5), 1.0, tz=1.3), {"grade": "none"}),
    ("Has Earth ever looked like this before? Yes.", V("sunset-sea", 1.0, 1.1), {"music_fx": "muffle"}),
    ("About fifty million years ago, there were palm trees growing on the coast of Antarctica.", I("eocene-antarctica", (.5, .5), 1.0, tz=1.35),
     {"overlays": [TAG("ANTARCTICA · ~50 MILLION YEARS AGO")], "grade": "warm"}),
    ("The big ice sheets only started to form around thirty four million years ago.", I("glacier-front", (.5, .5), 1.0, tz=1.3), {"grade": "ice"}),
    ("Our ice is not permanent. It's just the world we happen to live in.", V("bergs2", 1.0, 1.12), {"voice_fx": {"at": "@live", "fx": "echo"}}),
]

CH6 = [
    ("Dial position four. Could it actually happen?", HF("dial4"), CHAP({"music": "sad"})),
    ("Here's the good news. Not tomorrow, and not in our lifetime.", I("sunrise-sea", (.5, .5), 1.0, tz=1.3), {"overlays": [RM("notlife", "@not-0.1")], "captions": False}),
    ("Ice sheets that are kilometres thick can't melt overnight.", I("ice-cliff-thick", (.4, .5), 1.2, tz=1.5), {}),
    ("Even with extreme warming, scientists think melting all the ice on Earth would take thousands of years.", V("glacier-aerial", 4.0, 1.12), {}),
    ("Some estimate more than five thousand.", K("5,000+", ("YEARS", "accent"), times=[0.0, "@thousand"], size=200), {"sfx": [{"name": "impact", "at": 0.1}]}),
    ("But the dial can turn in both directions.", HF("history", 0.2), {"in": "wave", "captions": False}),
    ("About twenty thousand years ago, at the peak of the last ice age,", I("ice-age", (.5, .5), 1.0, tz=1.3), {}),
    ("the sea was around one hundred and twenty metres lower than today.", HF("history", 1.4), {"in": "zoom", "captions": False}),
    ("You could walk from Britain to the rest of Europe, and from Asia to Alaska.", I("land-bridge", (.5, .5), 1.0, tz=1.35), {}),
    ("Then the ice melted, and the sea came up. More than a hundred metres, in a few thousand years.", HF("history", 2.6), {"in": "wave", "captions": False}),
    ("So the ocean has moved like this before.", V("surf", 6.0, 1.12), {}),
    ("The difference is that today, hundreds of millions of us live right on the coast.", I("coastal-city", (.5, .5), 1.0, tz=1.3), {"grade": "none"}),
    ("The latest climate reports project that by the year twenty one hundred,", HF("history", 4.4), {"in": "wave", "captions": False}),
    ("the sea will rise somewhere between about thirty centimetres and one metre, depending on how much we keep warming the planet.",
     I("tide-gauge", (.5, .55), 1.3, tz=1.6), {"overlays": [RM("ipcc", "@thirty-0.2")], "captions": False, "grade": "ice"}),
    ("And scientists worry about tipping points.", I("thwaites", (.45, .5), 1.3, tz=1.6), {"music": "tense"}),
    ("In West Antarctica, many glaciers sit on rock that slopes downwards as you go inland.", I("thwaites", (.6, .5), 1.0, tz=1.25), {}),
    ("Once they start to retreat, warm ocean water can keep eating away underneath them,", I("under-shelf", (.5, .5), 1.0, tz=1.35), {}),
    ("and that could be very hard to stop.", V("calving" if False else "bergs", 6.0, 1.15), {}),
    ("And it won't stop in twenty one hundred. Ice sheets respond slowly.", I("calving", (.5, .5), 1.0, tz=1.3), {"sfx": [{"name": "boom", "at": "@slowly", "gain": 0.4}]}),
    ("What we do this century will keep raising the sea for hundreds of years.", HF("history", 8.6), {"in": "wave", "captions": False}),
]

CH7 = [
    ("So, should we be scared of seventy metres?", HF("host"), CHAP({"music": "warm", "grade": "warm"})),
    ("Honestly, after making this video, no. Not of seventy metres.", V("sunset-sea", 4.0, 1.1), {}),
    ("That world is thousands of years away, if it ever comes at all.", MEND("world", (.5, .5), 1.0, tz=1.2), {**NOG}),
    ("What surprised me most was how much the first metre matters.", I("venice-flood", (.5, .55), 1.3, tz=1.5), {"grade": "warm"}),
    ("Nine centimetres in thirty years doesn't sound like much.", HF("riseline", 6.0), {"in": "wave", "captions": False}),
    ("But it means more flooding on high tides, more storm surges, more salt water in farmland.", I("flood-farmland", (.5, .5), 1.0, tz=1.3),
     {"overlays": [KO("HIGH TIDES.", "STORM SURGES.", ("SALT IN FARMLAND.", "accent"), times=["@flooding", "@storm", "@salt"], size=90)], "captions": False}),
    ("And the thing I didn't expect at all: the ice that worries scientists most isn't the ice at the North Pole.", V("seaice-aerial", 4.0, 1.12), {}),
    ("It's the ice sitting on land, in Greenland and Antarctica.", I("greenland-sheet", (.5, .45), 1.3, tz=1.6), {}),
    ("So here's what I did after making this. I looked up how high my own city is above the sea.", I("coastal-city", (.45, .5), 1.1, tz=1.4), {"grade": "none"}),
    ("I'd love you to do the same.", I("coastal-city", (.5, .5), 1.2, tz=1.4), {}),
    ("Tell me in the comments where you live, and how many metres above sea level you are.", MEND("world", (.5, .45), 1.3, tz=1.5), {**NOG}),
    ("Let's see who would still be dry at seventy metres.", I("skyscraper-water", (.5, .5), 1.1, tz=1.4), {"captions": False, "overlays": [RM("ending", 0.1)],
     "sfx": [{"name": "sparkle", "at": 0.2}], "grade": "ice"}),
]

CHAPTERS = [CH1, CH2, CH3, CH4, CH5, CH6, CH7]

# Sea-level transition grammar: a wave wipe into every dial position, mostly hard cuts and slow zooms inside, dips now and then.
TRANS_SFX = {"whip": "swoosh", "zoom": "sweep", "flash": "whoosh", "glitch": "glitch", "dip": "tunnel",
             "iris": "swoosh-fast", "slide": "sweep", "leak": "whoosh2", "blur": "swoosh", "push": "swoosh-fast", "warp": "tunnel", "wave": "whoosh2"}


def kind(v):
    return "img" if "img" in v else "video" if "video" in v and not v["video"].startswith("motion/") else "mg"


def auto(shots):
    out, prev, n = [], None, 0
    for sh in shots:
        sh = dict(sh)
        k = kind(sh["v"])
        if sh.pop("chapter", False):
            sh.setdefault("in", "wave")
            sh.setdefault("pause_before", 0.35)
            sh["captions"] = False
            sh["sfx"] = [{"name": "tick", "at": 0.6, "gain": 0.6}, {"name": "tick", "at": 1.2, "gain": 0.6}, {"name": "tick", "at": 1.8, "gain": 0.6},
                         {"name": "impact", "at": 2.6, "gain": 0.6}] + sh.get("sfx", [])
        if "in" not in sh and prev:
            n += 1
            sh["in"] = ("wave" if prev != "mg" else "cut") if k == "mg" else \
                ["cut", "zoom", "cut", "dip"][n % 4] if prev == "mg" else \
                ["cut", "cut", "zoom", "cut", "dip", "cut", "zoom", "cut"][n % 8]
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
        if len(ws) < min_words or kind(v) == "mg" or ex.get("chapter") or v.get("grade") is False:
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
    for i in range(1, 14):
        w = HERE / "chapters" / f"take{i}.wav"
        out += [f"chapters/take{i}.wav"] if w.exists() else [f"chapters/take{i}{h}.wav" for h in "ab"]
    assert all((HERE / a).exists() for a in out), [a for a in out if not (HERE / a).exists()]
    return out


def main():
    shots, cues, used = [], [{"shot": 0, "music": TRACKS["sad"][0], "start": TRACKS["sad"][1], "volume": TRACKS["sad"][2]}], {"sad"}
    for n, ch in enumerate(CHAPTERS, 1):
        want = words((HERE / "chapters" / f"ch{n}.txt").read_text())
        got = [w for text, _, _ in ch for w in words(text)]
        if want != got:
            i = next(i for i, (a, b) in enumerate(zip(want + ["<end>"], got + ["<end>"])) if a != b)
            raise SystemExit(f"ch{n}: shot text differs from the script at word {i}: script {want[i:i + 6]} vs shots {got[i:i + 6]}")
        for sh in auto([{"text": text, "v": v, **ex} for text, v, ex in split_long(split_long(ch), min_words=9)]):
            if not shots:
                sh.pop("in", None)
            sh.setdefault("grade", "ice")      # grades are sticky in the renderer: give every shot its own
            m = sh.pop("music", None)
            if m:
                cue = {"shot": len(shots), "music": TRACKS[m][0], "volume": TRACKS[m][2]}
                if m not in used:
                    cue["start"] = TRACKS[m][1]
                    used.add(m)
                cues.append(cue)
            shots.append(sh)
    spec = {"out": "../output/ice-full.mp4", "audio": takes(), "take_gap": 0.4, "speed": 1.0,
            "music_cues": cues, "music_volume": 0.36, "fade_out": 2.5, "progress": True,
            "look": {"captions": "line", "accent": ACCENT, "grade": "ice"}, "shots": shots}
    (HERE / "video.json").write_text(json.dumps(spec, indent=1, ensure_ascii=False))
    n_img = sum(1 for s in shots if kind(s["v"]) == "img")
    n_vid = sum(1 for s in shots if kind(s["v"]) == "video")
    n_ov = sum(1 for s in shots for o in s.get("overlays", []) if o["mg"] == "clip")
    print(f"{len(shots)} shots: {n_img} AI images, {n_vid} stock videos, {len(shots) - n_img - n_vid} motion-graphic shots, "
          f"{n_ov} Remotion overlays; {len(cues)} music cues")


if __name__ == "__main__":
    main()
