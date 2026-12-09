"""Build video.json for "Yellowstone Is Moving. Here's What Scientists Found" (~12 min). Case-file look: mono captions, teal accent,
case-file HUD (right), doc/lava grades, push/cut/glitch transitions (see make_long.py "look").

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
    lines = [[l, "white"] if isinstance(l, str) else [l[0], ACCENT if l[1] == "accent" else ORANGE if l[1] == "orange" else l[1]] for l in lines]
    return {"mg": "kinetic", "lines": lines, "times": times or [0.0] * len(lines), "size": size, **kw}


def _K_old(*lines, times=None, size=150, **kw):
    lines = [[l, "white"] if isinstance(l, str) else list(l) for l in lines]
    return {"mg": "kinetic", "lines": lines, "times": times or [0.0] * len(lines), "size": size, **kw}


def KO(*lines, times=None, size=130, dy=-60):   # kinetic words as an overlay on footage
    lines = [[l, "white"] if isinstance(l, str) else [l[0], ACCENT if l[1] == "accent" else ORANGE if l[1] == "orange" else l[1]] for l in lines]
    return {"mg": "kinetic", "lines": lines, "times": times or [0.0] * len(lines), "size": size, "dy": dy, "at": 0.0}


ORANGE = [255, 122, 26]
ACCENT = [46, 196, 182]


def TAG(text, at=0.0):
    return {"mg": "tag", "text": text, "at": at, "pos": [0.04, 0.10]}


# name: (file, first start, volume that levels it to ~ -15 LUFS)
TRACKS = {"intrigue": ("../../reels/audio/music/echoes.mp3", 162.865, 1.0),
          "punchy": ("../../reels/audio/music/trapanomics.mp3", 0.0, 0.56),
          "tense": ("../../reels/audio/music/out-of-this-world.mp3", 117.26, 1.0),
          "sad": ("../../reels/audio/music/silent-descent.mp3", 0.0, 0.62),
          "confident": ("../../reels/audio/music/unforgiven.mp3", 13.63, 1.0),
          "warm": ("../../reels/audio/music/fifth-of-february.mp3", 1.6, 1.15)}





CH1 = [
    ("July the twenty third, twenty twenty four.", V("steam", 1.0, 1.1), {"punch": True, "hud": "CASE FILE · YELLOWSTONE", "grade": "doc",
     "overlays": [TAG("23 JUL 2024 · 09:58")], "sfx": ["hook"]}),
    ("A quiet morning in Yellowstone National Park.", V("park", 1.0, 1.1, drift=0.1), {}),
    ("Tourists are walking along a wooden boardwalk in a place called Biscuit Basin,", I("boardwalk", (.5, .5), 1.0, tz=1.25),
     {"overlays": [TAG("BISCUIT BASIN")]}),
    ("looking at steaming pools of blue water.", V("hotspring", 1.0, 1.15), {}),
    ("And then, without any warning, the ground explodes.", I("explosion", (.5, .5), 1.0, tz=1.4), {"music_fx": "muffle",
     "shake": ["@explodes"], "sfx": [{"name": "boom", "at": "@explodes"}, {"name": "bass", "at": "@explodes"}]}),
    ("A column of black water, steam and rock shoots high into the sky.", I("explosion", (.5, .35), 1.5, to=(.5, .2), tz=1.9), {"in": "cut", "grade": "lava"}),
    ("People run.", I("run", (.5, .5), 1.1, tz=1.4), {"in": "cut", "sfx": [{"name": "whoosh2"}]}),
    ("Pieces of the boardwalk are smashed apart.", I("broken-boardwalk", (.5, .5), 1.0, tz=1.35), {"in": "cut", "grade": "doc",
     "sfx": [{"name": "impact", "at": "@smashed", "gain": 0.5}]}),
    ("Nobody was badly hurt.", I("broken-boardwalk", (.4, .55), 1.5, tz=1.7), {"in": "cut"}),
    ("But it was a reminder of something most visitors forget.", V("geyser", 1.0, 1.1), {"music": "intrigue"}),
    ("Yellowstone is not just a park.", V("lake", 1.0, 1.1), {}),
    ("It sits on top of one of the biggest volcanic systems on Earth.", I("caldera-aerial", (.5, .5), 1.0, tz=1.35),
     {"overlays": [RM("title", 0.2)], "captions": False, "sfx": [{"name": "boom", "at": "@volcanic", "gain": 0.4}]}),
    ("And when scientists look closely at their instruments, they see something even stranger.", I("observatory", (.5, .5), 1.0, tz=1.3), {}),
    ("The ground here is moving.", HF("uplift"), {"in": "glitch", "captions": False}),
    ("It rises. It falls.", HF("uplift", 2.0), {"in": "cut", "captions": False}),
    ("It shakes thousands of times every year.", HF("seismo", 1.5), {"in": "cut", "captions": False}),
    ("So what is going on under Yellowstone?", I("cross-section", (.5, .4), 1.0, to=(.5, .7), tz=1.4), {}),
    ("Is it waking up? Is it about to erupt?", V("volcano", 1.0, 1.15), {"in": "glitch", "grade": "lava"}),
    ("Or is something else happening down there?", I("cross-section", (.5, .7), 1.4, tz=1.7), {"in": "cut", "grade": "doc"}),
    ("Let's open the case file, and follow the clues one by one.", I("evidence-board", (.5, .5), 1.0, tz=1.3), {"music": "confident",
     "sfx": [{"name": "shutter", "at": "@case"}]}),
    ("Because the evidence tells a very different story from the headlines.", I("headlines", (.5, .5), 1.0, tz=1.3), {}),
    ("Exhibit A, the ground.", I("evidence-board", (.25, .5), 1.6, tz=1.8), {"in": "push", "overlays": [TAG("EXHIBIT A")]}),
    ("Exhibit B, the earthquakes.", I("evidence-board", (.5, .5), 1.6, tz=1.8), {"in": "push", "overlays": [TAG("EXHIBIT B")]}),
    ("Exhibit C, the magma.", I("evidence-board", (.75, .5), 1.6, tz=1.8), {"in": "push", "overlays": [TAG("EXHIBIT C")]}),
    ("And at the end, the verdict.", I("gavel", (.5, .5), 1.0, tz=1.3), {"in": "cut", "sfx": [{"name": "impact", "at": "@verdict"}]}),
]

CH2 = [
    ("Exhibit A. The ground is breathing.", HF("exA"), {"chapter": True, "music": "intrigue", "hud": "CASE FILE · EXHIBIT A"}),
    ("Across Yellowstone, scientists have placed dozens of GPS stations.", I("gps-station", (.5, .5), 1.0, tz=1.3), {}),
    ("They are so precise that they can detect the ground moving by just a few millimetres.", I("gps-station", (.55, .4), 1.5, tz=1.9),
     {"overlays": [TAG("PRECISION: MILLIMETRES")]}),
    ("And in two thousand and four, those stations picked up something alarming.", I("logbook", (.5, .5), 1.0, tz=1.35), {"sfx": [{"name": "glitch-hit", "at": "@alarming", "gain": 0.4}]}),
    ("The floor of the Yellowstone caldera, a huge volcanic depression around seventy kilometres long,", I("caldera-aerial", (.5, .5), 1.2, to=(.6, .5), tz=1.5),
     {"overlays": [TAG("CALDERA · ~70 KM")]}),
    ("started to rise. Fast.", HF("uplift", 1.4), {"in": "cut", "captions": False}),
    ("At its peak, parts of it were lifting by about seven centimetres every year.", HF("uplift", 2.6), {"in": "cut", "captions": False,
     "overlays": [KO(("~7 CM / YEAR", "accent"), times=["@seven"], size=90, dy=380)]}),
    ("In a few years, the ground rose about twenty five centimetres.", HF("uplift", 3.4), {"in": "cut", "captions": False}),
    ("That's the height of a school ruler.", I("ruler", (.5, .5), 1.0, tz=1.4), {"sfx": [{"name": "pop", "at": "@ruler"}]}),
    ("And it's not the only spot.", V("steam", 6.0, 1.15), {}),
    ("Near Norris Geyser Basin, the hottest part of the park, the ground has bulged up and sunk back several times in just the last few decades.", I("norris", (.5, .5), 1.0, tz=1.3),
     {"overlays": [TAG("NORRIS GEYSER BASIN")]}),
    ("Imagine a whole region, bigger than many cities, slowly being pushed upwards from below.", I("bulge", (.5, .6), 1.0, to=(.5, .45), tz=1.3), {}),
    ("Then, around two thousand and ten, it slowed down.", HF("uplift", 3.8), {"in": "cut", "captions": False}),
    ("And later, it started to sink again.", HF("uplift", 5.0), {"in": "cut", "captions": False}),
    ("Up, then down. Up, then down.", I("lake-calm", (.5, .5), 1.1, tz=1.25), {}),
    ("Like the chest of a giant, sleeping animal.", I("sleeping-giant", (.5, .5), 1.0, tz=1.35), {"voice_fx": {"at": "@animal", "fx": "echo"}}),
    ("So what is pushing it?", I("cross-section", (.5, .6), 1.2, tz=1.5), {"in": "glitch", "music_fx": "muffle"}),
    ("Scientists think the answer is a mix of fresh magma moving deep underground,", I("cross-section", (.5, .85), 1.5, tz=1.8), {"in": "cut", "grade": "lava"}),
    ("and hot water and gas moving through the rocks above it.", V("hotspring", 6.0, 1.2), {"grade": "doc"}),
    ("When fluids collect, the ground swells.", I("bulge", (.5, .5), 1.3, tz=1.6), {}),
    ("When they escape, it sinks back.", V("geyser", 6.0, 1.2), {"in": "cut"}),
    ("It sounds terrifying. But here's the first twist in the case.", I("evidence-board", (.25, .5), 1.4, tz=1.7), {"music": "confident", "sfx": [{"name": "reveal", "at": "@twist"}]}),
    ("This breathing has been happening for as long as we've been measuring it.", I("logbook", (.5, .5), 1.0, tz=1.3), {}),
    ("Yellowstone has gone up and down many times, and it hasn't erupted.", V("lake", 8.0, 1.15), {}),
    ("So the ground moving is a clue. But it isn't a confession.", K("A CLUE.", ("NOT A CONFESSION.", "accent"), times=[0.0, "@isn't"], size=150),
     {"sfx": [{"name": "impact", "at": "@isn't", "gain": 0.5}]}),
]

CH3 = [
    ("Exhibit B. The earthquakes.", HF("exB"), {"chapter": True, "music": "tense", "hud": "CASE FILE · EXHIBIT B"}),
    ("Yellowstone is one of the most seismically active places in America.", V("canyon", 1.0, 1.1), {}),
    ("Every year, instruments record somewhere between one and a half thousand and two and a half thousand earthquakes here.", HF("seismo1"),
     {"in": "glitch", "captions": False}),
    ("Most of them are tiny. You would never feel them.", V("bison", 1.0, 1.15), {}),
    ("Each one is recorded by a network of seismometers spread across the park.", I("seismometer", (.5, .5), 1.0, tz=1.3), {}),
    ("By looking at how deep a quake starts and how its waves move,", HF("seismo1", 2.0), {"in": "cut", "captions": False}),
    ("scientists can tell whether it's rock snapping along a fault, or fluids squeezing through cracks.", I("fault-cracks", (.5, .5), 1.0, tz=1.35), {}),
    ("And if magma were really forcing its way up, they'd expect a very different pattern.", I("cross-section", (.5, .75), 1.3, to=(.5, .4), tz=1.6), {"grade": "lava"}),
    ("Shallower and shallower quakes, rising toward the surface, week after week.", I("quake-depth", (.5, .5), 1.0, tz=1.3), {"grade": "doc"}),
    ("But sometimes they come in swarms. Hundreds of small quakes, packed into a few days or weeks.", HF("seismo2", 0.5), {"in": "glitch", "captions": False}),
    ("In two thousand and seventeen, one swarm near the western edge of the park produced around two thousand four hundred earthquakes over about three months.",
     HF("seismo2", 2.0), {"in": "cut", "captions": False}),
    ("Headlines went wild. Was this the beginning of the end?", I("headlines", (.5, .5), 1.3, tz=1.6), {"sfx": [{"name": "typing", "at": 0.1}]}),
    ("It wasn't.", K(("IT WASN'T.", "accent"), size=200), {"sfx": [{"name": "bass", "at": 0.0}]}),
    ("Swarms like this are normal at Yellowstone. They happen when hot fluids move through cracks, or when old faults slip.", I("fault-cracks", (.5, .5), 1.4, tz=1.7), {}),
    ("Still, the earthquakes here are not always small.", V("rocks", 1.0, 1.15), {"in": "glitch", "music": "tense"}),
    ("In nineteen fifty nine, just outside the park, a magnitude seven point three earthquake hit near Hebgen Lake.", I("hebgen-1959", (.5, .5), 1.0, tz=1.3),
     {"overlays": [RM("hebgen", "@nineteen-0.1")], "captions": False, "shake": ["@seven"], "sfx": [{"name": "boom", "at": "@seven", "gain": 0.5}]}),
    ("It triggered a giant landslide that killed twenty eight people,", I("landslide", (.5, .5), 1.0, tz=1.35), {"shake": [0.2]}),
    ("and blocked a river so suddenly that a new lake formed.", I("quake-lake", (.5, .5), 1.0, tz=1.3), {"overlays": [TAG("QUAKE LAKE · MONTANA")]}),
    ("That earthquake didn't cause an eruption.", V("lake", 12.0, 1.15), {}),
    ("But it shows the real, everyday danger of this region.", I("warning-sign", (.5, .5), 1.0, tz=1.3), {}),
    ("Not a super volcano going off tomorrow.", V("volcano", 6.0, 1.15), {"grade": "lava"}),
    ("But earthquakes, landslides and sudden explosions of hot water.", I("explosion", (.5, .5), 1.3, tz=1.6), {"grade": "doc",
     "overlays": [KO("EARTHQUAKES.", "LANDSLIDES.", ("STEAM BLASTS.", "accent"), times=["@earthquakes", "@landslides", "@explosions"], size=100)], "captions": False}),
    ("So far, the evidence is pointing away from doomsday.", I("evidence-board", (.75, .5), 1.4, tz=1.7), {"music": "intrigue"}),
    ("But we still haven't looked at the biggest piece of the puzzle.", I("cross-section", (.5, .8), 1.4, tz=1.8), {}),
    ("What is actually down there?", I("cross-section", (.5, .9), 2.0, tz=2.3), {"in": "cut", "music_fx": "muffle", "voice_fx": {"at": "@there", "fx": "echo"}}),
]

CH4 = [
    ("Exhibit C. The magma.", HF("exC"), {"chapter": True, "music": "intrigue", "hud": "CASE FILE · EXHIBIT C"}),
    ("Most people imagine a giant lake of lava sitting under the park, ready to burst.", I("lava-lake-myth", (.5, .5), 1.0, tz=1.3), {"grade": "lava",
     "overlays": [TAG("THE MYTH")]}),
    ("The truth is very different.", I("lava-lake-myth", (.5, .5), 1.4, tz=1.4), {"in": "glitch", "grade": "doc"}),
    ("Using earthquake waves like a medical scan, scientists have mapped what lies beneath Yellowstone.", I("tomography", (.5, .5), 1.0, tz=1.3), {}),
    ("There is a big reservoir of magma, starting just a few kilometres below the surface.", HF("mush"), {"in": "push", "captions": False}),
    ("But it isn't a liquid lake. It's mostly solid, hot rock.", HF("mush", 1.0), {"in": "cut", "captions": False}),
    ("A crystal mush, like a frozen slushy.", I("slushy", (.5, .5), 1.0, tz=1.4), {"sfx": [{"name": "pop", "at": "@slushy"}]}),
    ("Estimates suggest only around a tenth to a fifth of it is actually melted.", HF("mush", 1.8), {"in": "cut", "captions": False}),
    ("Many scientists think a super eruption would need a much bigger share of liquid than that.", HF("mush", 3.4), {"in": "cut", "captions": False}),
    ("And a study published in twenty twenty five found something interesting near the top of that reservoir.", I("lab-paper", (.5, .5), 1.0, tz=1.3),
     {"overlays": [TAG("STUDY · 2025")]}),
    ("A layer full of gas bubbles, which seems to release pressure slowly, a bit like a valve,", I("gas-cap", (.5, .5), 1.0, tz=1.35), {}),
    ("instead of letting it build up to an explosion.", V("steam", 12.0, 1.2), {}),
    ("There's one more clue hidden in the title of this case.", I("evidence-board", (.75, .5), 1.4, tz=1.7), {"music": "confident", "sfx": [{"name": "reveal", "at": "@title"}]}),
    ("Yellowstone really is moving. Just not in the way you think.", K("YELLOWSTONE", ("IS MOVING", "accent"), times=[0.0, "@moving"], size=170),
     {"sfx": [{"name": "bass", "at": "@moving"}]}),
    ("Deep below, a plume of hot rock rises from inside the Earth.", I("plume", (.5, .6), 1.0, to=(.5, .35), tz=1.35), {"grade": "lava"}),
    ("It stays roughly in the same place.", HF("hotspot"), {"in": "push", "captions": False}),
    ("But the North American continent slides over it by a couple of centimetres every year.", HF("hotspot", 1.0), {"in": "cut", "captions": False}),
    ("Over millions of years, that hot spot has burned a trail of old volcanoes across Idaho,", HF("hotspot", 2.6), {"in": "cut", "captions": False}),
    ("like a candle moving under a sheet of paper.", I("candle-paper", (.5, .5), 1.0, tz=1.35), {"grade": "doc"}),
    ("You can still see that trail from space.", I("snake-river-space", (.5, .5), 1.0, tz=1.3), {}),
    ("A long, flat, curving valley called the Snake River Plain,", I("snake-river-space", (.6, .5), 1.4, to=(.4, .5), tz=1.7), {"overlays": [TAG("SNAKE RIVER PLAIN · IDAHO")]}),
    ("lined with the ghosts of calderas that erupted millions of years ago, when the continent sat in a different place.", V("canyon", 8.0, 1.15), {}),
    ("Yellowstone is simply where the flame is right now.", V("geyser", 8.0, 1.2), {"voice_fx": {"at": "@now", "fx": "echo"}}),
]

CH5 = [
    ("So, the verdict. What would an eruption really mean?", HF("verdict"), {"chapter": True, "music": "tense", "hud": "CASE FILE · THE VERDICT"}),
    ("First, Yellowstone has had three giant eruptions.", HF("eruptions"), {"in": "push", "captions": False}),
    ("About two point one million years ago, about one point three million years ago, and about six hundred and thirty thousand years ago.",
     HF("eruptions", 0.6), {"in": "cut", "captions": False}),
    ("The biggest one threw out roughly two and a half thousand times more material than the famous Mount St Helens eruption in nineteen eighty.",
     I("st-helens", (.5, .5), 1.0, tz=1.3), {"grade": "lava", "overlays": [RM("x2500", "@two-0.2")], "captions": False}),
    ("If something like that happened today, it would be one of the worst natural disasters in human history.", I("super-eruption", (.5, .5), 1.0, tz=1.35),
     {"shake": ["@worst"], "sfx": [{"name": "boom", "at": "@worst", "gain": 0.6}]}),
    ("Areas close to the park could be buried under more than a metre of ash.", HF("ashmap", 0.4), {"in": "push", "captions": False, "grade": "doc"}),
    ("Cities across the middle of America could get a few centimetres.", HF("ashmap", 1.6), {"in": "cut", "captions": False}),
    ("Even the coasts might see a light dusting.", HF("ashmap", 3.4), {"in": "cut", "captions": False}),
    ("Ash is not soft like snow. It's tiny pieces of rock and glass.", I("ash-macro", (.5, .5), 1.0, tz=1.4), {}),
    ("It can collapse roofs, ruin crops, stop planes and cars, and contaminate water.", I("ash-town", (.5, .5), 1.0, tz=1.3),
     {"overlays": [KO("ROOFS.", "CROPS.", "PLANES.", ("WATER.", "accent"), times=["@roofs", "@crops", "@planes", "@water"], size=100)], "captions": False,
      "sfx": [{"name": "pop", "at": "@roofs"}, {"name": "pop", "at": "@crops"}, {"name": "pop", "at": "@planes"}, {"name": "pop", "at": "@water"}]}),
    ("And the gases thrown into the sky could cool the whole planet for several years.", I("grey-sky", (.5, .5), 1.0, tz=1.3), {}),
    ("Crops would struggle. Food prices would rise around the world.", V("crops", 1.0, 1.15), {}),
    ("It would be a disaster on a global scale, not just an American one.", I("earth-ash", (.5, .5), 1.0, tz=1.3), {}),
    ("But here's the most important finding in this whole investigation.", I("evidence-board", (.5, .5), 1.2, tz=1.5), {"music": "confident", "music_fx": "muffle"}),
    ("That kind of super eruption is incredibly unlikely.", K("INCREDIBLY", ("UNLIKELY", "accent"), times=[0.0, "@unlikely"], size=170), {"sfx": [{"name": "bass", "at": "@unlikely"}]}),
    ("Scientists estimate the chance in any given year at around one in seven hundred thousand.", HF("odds"), {"in": "push", "captions": False}),
    ("And despite what you may have heard, Yellowstone is not overdue.", I("headlines", (.5, .5), 1.4, tz=1.7), {"overlays": [RM("notoverdue", "@not-0.1")], "captions": False}),
    ("Volcanoes don't run on timetables.", I("clock-steam", (.5, .5), 1.0, tz=1.3), {}),
    ("The gaps between the three big eruptions were about eight hundred thousand years and about six hundred and seventy thousand years.", HF("eruptions", 3.2), {"in": "cut", "captions": False}),
    ("That's not a pattern you can use to predict anything.", I("evidence-board", (.25, .5), 1.3, tz=1.6), {}),
    ("And today's measurements show no sign of the huge changes scientists would expect before a giant eruption.", I("observatory", (.45, .5), 1.2, tz=1.5), {}),
    ("If Yellowstone does erupt in our lifetime, the most likely event is much smaller.", V("geyser", 12.0, 1.15), {"music": "intrigue"}),
    ("A lava flow, like the last one around seventy thousand years ago.", I("lava-flow", (.5, .5), 1.0, tz=1.3), {"grade": "lava", "overlays": [TAG("LAST LAVA FLOW · ~70,000 YRS AGO")]}),
    ("Or another hydrothermal explosion, like the one at Biscuit Basin.", I("explosion", (.5, .5), 1.2, tz=1.5), {"grade": "doc"}),
    ("Case closed? Not quite.", I("evidence-board", (.5, .5), 1.0, tz=1.15), {"sfx": [{"name": "shutter", "at": 0.2}]}),
    ("There's one question left. And I want to answer it myself.", I("notebook", (.5, .5), 1.0, tz=1.3), {}),
]

CH6 = [
    ("Would I live near Yellowstone?", HF("host"), {"chapter": True, "music": "warm", "hud": "HOST TAKE", "grade": "warm"}),
    ("Honestly? Yes, I would.", V("park", 8.0, 1.1), {}),
    ("After going through all of this evidence, what surprised me most is how closely this place is watched.", I("observatory", (.5, .5), 1.3, tz=1.5), {}),
    ("Seismometers, GPS stations, satellites and scientists check it every single day.", I("gps-station", (.5, .5), 1.2, tz=1.5), {}),
    ("If magma really started rushing upwards, there would very likely be months or even years of warning signs.", I("seismometer", (.5, .5), 1.2, tz=1.5), {}),
    ("What would actually worry me is not the super volcano. It's the everyday stuff.", V("hotspring", 10.0, 1.15), {}),
    ("Earthquakes, sudden steam explosions, and boiling water hidden under thin crust.", I("thin-crust", (.5, .5), 1.0, tz=1.35), {}),
    ("Every year, people get badly hurt because they step off the boardwalk.", I("warning-sign", (.5, .5), 1.3, tz=1.6), {}),
    ("So if I lived there, I'd have an earthquake plan, I'd respect the warning signs, and I'd stay on the path.", I("boardwalk", (.5, .5), 1.3, tz=1.6),
     {"overlays": [KO("EARTHQUAKE PLAN.", "RESPECT THE SIGNS.", ("STAY ON THE PATH.", "accent"), times=["@earthquake", "@respect", "@stay"], size=90)], "captions": False}),
    ("And I'd spend my weekends watching Old Faithful,", V("geyser", 2.0, 1.1), {}),
    ("which still goes off roughly every hour and a half, as reliably as it has since the first explorers wrote about it.", I("old-faithful", (.5, .5), 1.0, tz=1.3),
     {"overlays": [TAG("OLD FAITHFUL · ~90 MIN")]}),
    ("Yellowstone isn't a ticking time bomb.", I("clock-steam", (.5, .5), 1.3, tz=1.6), {}),
    ("It's a living volcano that breathes, shakes and steams.", V("steam", 18.0, 1.15), {}),
    ("And it's one of the best studied places on our planet.", V("bison", 8.0, 1.15), {}),
    ("But now I want to hear from you. Would you live near Yellowstone? Tell me in the comments.", I("sunset-park", (.5, .5), 1.0, tz=1.3),
     {"captions": False, "overlays": [RM("ending", 0.2)], "sfx": [{"name": "sparkle", "at": 0.2}]}),
]

CHAPTERS = [CH1, CH2, CH3, CH4, CH5, CH6]

# Case-file transition grammar: hard cuts carry most of the edit, horizontal push between exhibits, glitch on data.
TRANS_SFX = {"whip": "swoosh", "zoom": "sweep", "flash": "whoosh", "glitch": "glitch", "dip": "tunnel",
             "iris": "swoosh-fast", "slide": "sweep", "leak": "whoosh2", "blur": "swoosh", "push": "swoosh-fast"}


def kind(v):
    return "img" if "img" in v else "video" if "video" in v and not v["video"].startswith("motion/") else "mg"


def auto(shots):
    out, prev, n = [], None, 0
    for sh in shots:
        sh = dict(sh)
        k = kind(sh["v"])
        if sh.pop("chapter", False):
            sh.setdefault("in", "push")
            sh.setdefault("pause_before", 0.35)
            sh["captions"] = False
            sh["sfx"] = [{"name": "shutter", "at": 0.5, "gain": 0.8}, {"name": "typing", "at": 0.75, "gain": 0.5},
                         {"name": "impact", "at": 1.6, "gain": 0.7}] + sh.get("sfx", [])
        if "in" not in sh and prev:
            n += 1
            sh["in"] = ("glitch" if prev != "mg" else "cut") if k == "mg" else \
                ["push", "cut", "zoom", "cut"][n % 4] if prev == "mg" else \
                ["cut", "cut", "zoom", "cut", "push", "cut", "dip", "cut"][n % 8]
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
    for i in range(1, 11):
        w = HERE / "chapters" / f"take{i}.wav"
        out += [f"chapters/take{i}.wav"] if w.exists() else [f"chapters/take{i}{h}.wav" for h in "ab"]
    assert all((HERE / a).exists() for a in out), [a for a in out if not (HERE / a).exists()]
    return out


def main():
    shots, cues, used = [], [{"shot": 0, "music": TRACKS["tense"][0], "start": TRACKS["tense"][1], "volume": TRACKS["tense"][2]}], {"tense"}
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
    spec = {"out": "../output/yellowstone-full.mp4", "audio": takes(), "take_gap": 0.4, "speed": 1.0,
            "music_cues": cues, "music_volume": 0.36, "fade_out": 2.5, "progress": True,
            "look": {"captions": "mono", "accent": ACCENT, "hud_pos": "right", "hud_dot": [46, 196, 182], "grade": "doc"}, "shots": shots}
    (HERE / "video.json").write_text(json.dumps(spec, indent=1, ensure_ascii=False))
    n_img = sum(1 for s in shots if kind(s["v"]) == "img")
    n_vid = sum(1 for s in shots if kind(s["v"]) == "video")
    n_ov = sum(1 for s in shots for o in s.get("overlays", []) if o["mg"] == "clip")
    print(f"{len(shots)} shots: {n_img} AI images, {n_vid} stock videos, {len(shots) - n_img - n_vid} motion-graphic shots, "
          f"{n_ov} Remotion overlays; {len(cues)} music cues")


if __name__ == "__main__":
    main()
