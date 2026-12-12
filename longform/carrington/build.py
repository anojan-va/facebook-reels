"""Build video.json for "In 1859, the Sun Attacked Earth. It Will Happen Again." (~12 min). Archive look: Victorian serif
captions, aurora-crimson accent, sepia "archive" grade on the 1859 story, film-burn transitions, telegram chapter cards,
NASA SDO footage (public domain) and a real-elevation aurora map (maps/aurmap.py).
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
ACCENT = [235, 80, 95]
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


def SUN(n, st=0.0, z=1.0, **kw):            # NASA SDO footage: keep its real colours (no stock grade, no look grade)
    return {"video": f"stock/{n}.mp4", "start": st, "zoom": z, "drift": kw.pop("drift", 0.05), "grade": False, **kw}


NOG = {"grade": "none"}

CH1 = [
    ("In the early hours of the second of September, eighteen fifty nine,", I("rockies-aurora", (.5, .45), 1.0, tz=1.3), {"punch": True, "sfx": ["hook"]}),
    ("gold miners in the Rocky Mountains woke up and started cooking breakfast.", I("miners-fire", (.5, .5), 1.0, tz=1.35), {"overlays": [TAG("ROCKY MOUNTAINS · 2 SEPT 1859")]}),
    ("The sky was so bright, they thought the sun had risen.", I("rockies-aurora", (.5, .3), 1.3, to=(.5, .2), tz=1.6), {}),
    ("It hadn't. It was the middle of the night.", V("fire-close", 1.0, 1.1), {"in": "cut"}),
    ("Above them, the sky was glowing red and green, from horizon to horizon.", V("aurora-valley", 1.0, 1.1), NOG),
    ("And it wasn't just the Rockies.", I("telegraph-poles", (.5, .4), 1.0, tz=1.25), {}),
    ("The lights were seen as far south as the Caribbean and Hawaii.", I("caribbean-aurora", (.5, .45), 1.0, tz=1.3), {}),
    ("At the same time, in telegraph offices across America and Europe, the wires started to spark.", I("telegraph-office2", (.5, .5), 1.0, tz=1.3),
     {"sfx": [{"name": "zap", "at": "@spark"}]}),
    ("Operators got electric shocks.", I("telegraph-sparks", (.5, .5), 1.0, tz=1.4), {"in": "flash", "shake": ["@shocks"], "sfx": [{"name": "zap", "at": "@shocks"}]}),
    ("Paper caught fire.", I("paper-fire", (.5, .5), 1.1, tz=1.5), {"in": "cut", "sfx": [{"name": "glitch-hit", "at": "@fire", "gain": 0.4}]}),
    ("And some of them discovered they could unplug their batteries, and keep sending messages anyway.", I("telegraph-sparks", (.5, .5), 1.2, tz=1.45), {}),
    ("The world had just been hit by the biggest solar storm in recorded history.", SUN("sdo-eruption", 2.0, 1.05), {"in": "burn", **NOG,
     "sfx": [{"name": "boom", "at": "@biggest", "gain": 0.5}]}),
    ("Today, we call it the Carrington Event.", SUN("sdo-flare-closeup", 6.0, 1.1), {**NOG, "overlays": [RM("title", 0.2)], "captions": False}),
    ("This is the true story of what happened that night.", I("newspaper-aurora", (.5, .5), 1.0, tz=1.3), {"music": "intrigue"}),
    ("And of what would happen if the same storm hit us tomorrow, in a world that runs on electricity.", V("city-lights", 1.0, 1.1), NOG),
    ("Because in twenty twelve, it almost did.", SUN("sdo-arch", 8.0, 1.1), {**NOG, "music_fx": "muffle", "voice_fx": {"at": "@did", "fx": "echo"}}),
]

CH2 = [
    ("It all started the day before, with one man in a quiet garden south of London.", HF("tg1"), CHAP({"music": "intrigue"})),
    ("His name was Richard Carrington.", I("observatory-garden", (.5, .5), 1.0, tz=1.3), {"overlays": [TAG("REDHILL · SURREY")]}),
    ("He was thirty three years old, and he had built his own observatory.", I("observatory-garden", (.45, .4), 1.3, tz=1.55), {}),
    ("Every clear day, he did the same careful job.", V("candle", 1.0, 1.1), {}),
    ("He pointed his telescope at the sun,", I("astronomer-telescope", (.5, .5), 1.0, tz=1.3), {}),
    ("and projected its image onto a screen, so he could draw the dark spots on its surface.", I("sun-projection", (.5, .5), 1.0, tz=1.35), {}),
    ("On the morning of the first of September, eighteen fifty nine, there was a huge group of sunspots.", SUN("sdo-whitelight", 1.8, 1.1, to=(.4, .6)), {**NOG,
     "overlays": [TAG("A GIANT SUNSPOT GROUP · NASA SDO, 2014")]}),
    ("Carrington was sketching them, when something impossible happened.", I("sunspot-sketch", (.5, .5), 1.0, tz=1.35), {"music_fx": "muffle"}),
    ("Two points of brilliant white light suddenly burst out of the sunspots.", SUN("sdo-flare-closeup", 14.0, 1.15), {"in": "flash", **NOG,
     "sfx": [{"name": "reveal", "at": "@burst"}]}),
    ("They were so bright, they outshone the surface of the sun itself.", SUN("sdo-red-close", 4.0, 1.1), NOG),
    ("Carrington later wrote that he hurried off to find someone to witness it.", I("astronomer-telescope", (.4, .5), 1.4, tz=1.6), {}),
    ("When he came back, less than a minute later,", I("sun-projection", (.5, .45), 1.4, tz=1.7), {}),
    ("he was, in his own words, mortified to find that it was already much changed and enfeebled.", I("sunspot-sketch", (.5, .5), 1.3, tz=1.5),
     {"overlays": [RM("quote", "@mortified-0.2")], "captions": False}),
    ("The whole thing lasted about five minutes.", K("ABOUT", ("5 MINUTES", "accent"), times=[0.0, "@five"], size=180), {"sfx": [{"name": "tick", "at": "@five"}]}),
    ("Another astronomer, Richard Hodgson, saw the same flash from his own telescope.", I("london-dawn", (.5, .5), 1.0, tz=1.3), {}),
    ("Without knowing it, the two men had just seen the first solar flare ever recorded.", SUN("sdo-teal-flare", 4.0, 1.1), {**NOG,
     "overlays": [RM("carrington", "@first-0.2")], "captions": False}),
    ("And at the same moment, at Kew Observatory near London, the needles of the magnetic instruments twitched.", I("magnetometer", (.5, .5), 1.0, tz=1.4),
     {"overlays": [RM("kew", "@kew")], "captions": False, "sfx": [{"name": "tick", "at": "@twitched"}]}),
    ("Something had happened on the sun, and the Earth had felt it.", V("magnetosphere" if False else "star-trails", 1.0, 1.1), NOG),
    ("But the flash was only the start.", SUN("sdo-arch", 0.5, 1.05), {"in": "burn", **NOG, "music": "tense"}),
    ("Behind it, the sun had thrown off a giant cloud of charged gas and magnetic field,", I("cme-earth", (.4, .5), 1.0, to=(.55, .5), tz=1.3), NOG),
    ("billions of tonnes of it, heading straight for us.", SUN("sdo-eruption", 8.0, 1.15), {**NOG, "sfx": [{"name": "riser", "at": 0.0, "gain": 0.4}]}),
    ("Clouds like this usually take a few days to cross the gap between the sun and the Earth.", HF("transit", 0.4), {"in": "burn", "captions": False}),
    ("This one did it in about seventeen and a half hours.", HF("transit", 3.0), {"in": "cut", "captions": False, "sfx": [{"name": "impact", "at": "@seventeen"}]}),
]

CH3 = [
    ("Seventeen and a half hours after the flash, it arrived.", HF("tg2"), CHAP({"music": "confident"})),
    ("When that cloud hit the Earth's magnetic field, the whole field shook.", I("earth-field", (.5, .5), 1.0, tz=1.35), {**NOG, "shake": ["@shook"],
     "sfx": [{"name": "boom", "at": "@hit", "gain": 0.5}]}),
    ("And the sky lit up.", V("aurora-green", 1.0, 1.1), {"in": "flash", **NOG, "sfx": [{"name": "sparkle", "at": 0.2}]}),
    ("Normally, the northern lights stay close to the Arctic.", V("aurora-lake", 1.0, 1.1), NOG),
    ("That night, they spread across almost the whole planet.", MAP("aur" if False else "x", 0.0) if False else {"video": "motion/aurmap.mp4", "start": 0.3, "zoom": 1.0, "drift": 0, "grade": False},
     {"in": "zoom"}),
    ("People saw them in Cuba, in Hawaii, in southern Japan and China.", {"video": "motion/aurmap.mp4", "start": 3.5, "zoom": 1.0, "drift": 0, "grade": False}, {"in": "cut"}),
    ("In the northeastern United States, there were reports that the light was bright enough to read a newspaper.", I("newspaper-aurora", (.5, .55), 1.2, tz=1.5), {}),
    ("But the strangest stories came from the telegraph offices.", I("telegraph-office2", (.5, .5), 1.2, tz=1.45), {"music_fx": "muffle"}),
    ("In eighteen fifty nine, the telegraph was the internet of its day.", K("THE TELEGRAPH", ("= THE INTERNET OF 1859", "accent"), times=[0.0, "@internet"], size=120), {}),
    ("Thousands of kilometres of wire, carrying messages across continents.", I("telegraph-poles", (.5, .5), 1.1, to=(.7, .5), tz=1.4), {}),
    ("And all that wire was now soaking up electricity from the storm.", V("aurora-trees", 1.0, 1.1), NOG),
    ("Sparks jumped from the equipment. Operators were shocked. In some offices, the paper tape caught fire.", I("telegraph-sparks", (.5, .5), 1.2, tz=1.5),
     {"overlays": [KO("SPARKS.", "SHOCKS.", ("FIRE.", "accent"), times=["@sparks", "@shocked", "@fire"], size=110)], "captions": False,
      "sfx": [{"name": "zap", "at": "@sparks"}, {"name": "zap", "at": "@shocked"}, {"name": "glitch-hit", "at": "@fire", "gain": 0.4}]}),
    ("Then, on the morning of the second of September, an operator in Boston tried something new.", I("boston-street", (.5, .5), 1.0, tz=1.3), {"overlays": [TAG("BOSTON · 2 SEPT 1859")]}),
    ("He and a colleague in Portland, Maine, disconnected their batteries completely.", I("telegraph-office", (.6, .55), 1.3, tz=1.55), {"sfx": [{"name": "click", "at": "@disconnected"}]}),
    ("And for about two hours, they kept sending messages, powered only by the electricity of the aurora.", V("aurora-blue", 1.0, 1.1), {**NOG,
     "voice_fx": {"at": "@aurora", "fx": "echo"}}),
    ("Carrington had seen the flash on the sun. The world had felt the storm that followed.", SUN("sdo-red-flare", 2.0, 1.1), NOG),
    ("And for the first time, scientists began to suspect that the two were connected.", I("magnetometer", (.55, .45), 1.3, tz=1.6), {}),
    ("But here's the thing. In eighteen fifty nine, almost nobody depended on electricity.", V("candles", 1.0, 1.1), {"music_fx": "muffle"}),
    ("There were no power grids. No satellites. No phones.", K("NO POWER GRIDS.", "NO SATELLITES.", ("NO PHONES.", "accent"), times=[0.0, "@satellites", "@phones"], size=130),
     {"sfx": [{"name": "pop", "at": "@satellites"}, {"name": "pop", "at": "@phones"}]}),
    ("The storm was a spectacle, and a scientific mystery. But it wasn't a disaster.", V("aurora-purple", 1.0, 1.1), NOG),
    ("Today, it would be a very different story.", V("city-lights", 6.0, 1.15), {**NOG, "in": "burn"}),
]

CH4 = [
    ("Storms like this have hit us again. Smaller ones, and some almost as big.", HF("tg3"), CHAP({"music": "tense", **NOG})),
    ("In May nineteen twenty one, another huge storm struck.", HF("eras1", 0.6), {"in": "burn", "captions": False}),
    ("Telegraph and railway signals failed across the United States.", I("railway-1921", (.5, .5), 1.0, tz=1.3), {"grade": "archive"}),
    ("In Brewster, New York, a fire started in the telegraph equipment, and the station burned down.", I("railway-1921", (.5, .4), 1.3, tz=1.6),
     {"grade": "archive", "overlays": [RM("brewster", "@brewster")], "captions": False}),
    ("Some scientists think that storm was nearly as strong as Carrington.", HF("storm", 0.6), {"in": "zoom", "captions": False}),
    ("Then, in March nineteen eighty nine, a much weaker storm hit Canada.", HF("eras2", 0.6), {"in": "burn", "captions": False}),
    ("The province of Quebec had built a huge power grid, with very long transmission lines.", V("lines-storm", 1.0, 1.1), {}),
    ("The storm pushed extra currents into those lines.", V("lines-sunset", 1.0, 1.12), {"sfx": [{"name": "zap", "at": "@currents", "gain": 0.4}]}),
    ("In about ninety seconds, the whole grid collapsed.", HF("quebec", 0.4), {"in": "flash", "captions": False, "sfx": [{"name": "impact", "at": "@collapsed"}]}),
    ("Around six million people were left without power, in the middle of a Canadian winter, for about nine hours.", I("quebec-blackout", (.5, .5), 1.0, tz=1.3), {}),
    ("In October two thousand and three, a series of storms caused a blackout in the Swedish city of Malmö, and airlines rerouted flights away from the poles.",
     I("plane-polar", (.5, .5), 1.0, tz=1.3), {}),
    ("In February twenty twenty two, a minor storm made the upper atmosphere swell.", HF("eras5", 0.6), {"in": "burn", "captions": False}),
    ("SpaceX had just launched forty nine Starlink satellites.", HF("starlink", 0.4), {"in": "zoom", "captions": False}),
    ("The extra drag pulled thirty eight of them back down, where they burned up.", I("reentry", (.5, .5), 1.0, tz=1.35), {}),
    ("And in May twenty twenty four, millions of people saw it for themselves.", I("phones-aurora", (.5, .5), 1.0, tz=1.3), {"music": "confident"}),
    ("It was the strongest geomagnetic storm in over twenty years.", HF("eras6", 0.6), {"in": "burn", "captions": False}),
    ("The northern lights were photographed as far south as Florida and Mexico.", I("florida-aurora", (.5, .5), 1.0, tz=1.3), {}),
    ("Nearly half of all the active satellites in low orbit had to adjust their paths at once.", I("satellites-aurora", (.5, .5), 1.0, tz=1.3), {}),
    ("Some farmers in North America reported their GPS guided tractors drifting off course in the middle of planting season.", I("tractor-aurora", (.5, .5), 1.0, tz=1.3), {}),
    ("And yet, compared to the Carrington Event, all of these were small.", HF("storm", 4.0), {"in": "zoom", "captions": False}),
]

CH5 = [
    ("So what would happen if a storm as big as eighteen fifty nine hit us tomorrow?", HF("tg4"), CHAP({"music": "tense", **NOG})),
    ("First, you'd get a warning.", I("control-room", (.5, .5), 1.0, tz=1.3), {}),
    ("Satellites watch the sun every day, and they'd see the eruption leave the sun, hours or days before it arrived.", SUN("sdo-limb2", 2.0, 1.05), NOG),
    ("Then the cloud hits.", I("cme-earth", (.6, .5), 1.4, tz=1.7), {"in": "flash", "sfx": [{"name": "boom", "at": "@hits"}]}),
    ("And just like the telegraph wires in eighteen fifty nine, our power lines would start to soak up extra electricity.", V("pylon-sun", 1.0, 1.1), {}),
    ("Long power lines act like giant antennas.", I("grid-towers", (.5, .5), 1.0, tz=1.3), {}),
    ("The extra current flows into the huge transformers that keep the grid running.", I("transformer", (.5, .5), 1.0, tz=1.35), {}),
    ("They overheat. Some could be damaged beyond repair.", I("transformer-fire", (.5, .5), 1.0, tz=1.4), {"shake": ["@damaged"], "sfx": [{"name": "boom", "at": "@damaged", "gain": 0.5}]}),
    ("And these aren't the kind of machines you keep spare in a warehouse. They're built to order, and replacing one can take a year or more.",
     I("transformer", (.4, .55), 1.4, tz=1.6), {"overlays": [KO(("A YEAR OR MORE", "accent"), times=["@year"], size=110, dy=320)], "captions": False}),
    ("In space, satellites would be hit by radiation, and dragged by a swollen atmosphere.", I("satellites-aurora", (.4, .5), 1.3, tz=1.6), {}),
    ("GPS could become unreliable. And GPS doesn't just guide your phone.", V("city-grid", 1.0, 1.1), {}),
    ("Its time signals help synchronise mobile networks, power grids and banking systems.", V("network", 1.0, 1.1), {}),
    ("Radio communications on the sunlit side of the Earth could black out. Flights near the poles would be rerouted.", I("radio-mast", (.5, .5), 1.0, tz=1.3), {}),
    ("And if the grid goes down in some regions, everything that runs on electricity goes with it.", I("blackout-city", (.5, .5), 1.0, tz=1.3), {"music_fx": "muffle"}),
    ("Water pumps. Fuel pumps. Refrigerators. Card payments. Hospitals running on backup generators.", I("fuel-dark", (.5, .5), 1.0, tz=1.25),
     {"overlays": [KO("WATER PUMPS.", "FUEL PUMPS.", "FRIDGES.", "CARD PAYMENTS.", ("HOSPITALS.", "accent"),
                       times=["@water", "@fuel", "@refrigerators", "@card", "@hospitals"], size=84)], "captions": False,
      "sfx": [{"name": "click", "at": "@water"}, {"name": "click", "at": "@fuel"}, {"name": "click", "at": "@refrigerators"}, {"name": "click", "at": "@card"}, {"name": "click", "at": "@hospitals"}]}),
    ("In two thousand and eight, a report for the United States National Academy of Sciences tried to put a price on it.", I("control-room", (.4, .5), 1.3, tz=1.5), {}),
    ("Their estimate for a worst case storm was one to two trillion dollars in the first year, in the United States alone.", HF("cost", 0.4), {"in": "burn", "captions": False}),
    ("And a full recovery could take four to ten years.", HF("cost", 3.0), {"in": "cut", "captions": False, "sfx": [{"name": "impact", "at": "@four"}]}),
    ("Other studies are more optimistic. Power companies have learned a lot since nineteen eighty nine.", V("lines-city", 1.0, 1.1), {}),
    ("But nobody knows exactly how our modern world would cope, because it has never been tested.", V("city-snow", 1.0, 1.1), {"voice_fx": {"at": "@tested", "fx": "echo"}}),
]

CH6 = [
    ("Which brings us to July twenty twelve.", HF("tg5"), CHAP({"music": "intrigue", **NOG})),
    ("On the twenty third of July, the sun launched one of the fastest clouds of plasma ever recorded.", SUN("sdo-red-limb", 4.0, 1.05), NOG),
    ("It was pointed at the part of space that Earth had passed through about a week earlier.", I("cme-earth", (.5, .5), 1.0, tz=1.3), {}),
    ("A NASA spacecraft called STEREO A happened to be in its path, and measured it as it went by.", I("stereo-sun", (.5, .5), 1.0, tz=1.35), {}),
    ("When scientists studied the data, they were shocked.", I("control-room", (.55, .5), 1.5, tz=1.7), {"music_fx": "muffle"}),
    ("One of them, Daniel Baker, said the twenty twelve storm was in all respects at least as strong as the Carrington Event.", SUN("sdo-arch", 14.0, 1.1),
     {**NOG, "overlays": [RM("baker", "@daniel-0.2")], "captions": False}),
    ("The only difference was, it missed.", I("cme-earth", (.75, .5), 1.6, tz=1.9), {"overlays": [RM("missed", "@missed-0.1")], "captions": False}),
    ("If that eruption had happened about a week earlier, Earth would have been in the line of fire.", SUN("sdo-eruption", 12.0, 1.15), NOG),
    ("So how likely is it to happen again?", V("star-trails", 4.0, 1.1), {"music": "sad"}),
    ("In twenty twelve, one scientist estimated the chance of a Carrington sized storm hitting Earth at about twelve percent per decade.", HF("odds", 0.4),
     {"in": "burn", "captions": False}),
    ("Other estimates are lower. But almost everyone agrees on one thing.", V("aurora-purple", 9.0, 1.12), {}),
    ("It's not a question of if. It's a question of when.", K("NOT IF.", ("WHEN.", "accent"), times=[0.0, "@when"], size=200), {"sfx": [{"name": "bass", "at": "@when"}]}),
    ("The good news is, we're watching.", I("l1-satellite", (.5, .5), 1.0, tz=1.3), {"music": "warm"}),
    ("Spacecraft sit about one and a half million kilometres from Earth, in the direct path of the solar wind.", HF("l1", 0.4), {"in": "zoom", "captions": False}),
    ("When a storm passes them, they give us between fifteen and sixty minutes of warning.", HF("l1", 3.0), {"in": "cut", "captions": False}),
    ("That's enough time for power companies to reduce the load on their lines, and protect their most important equipment.", I("control-room", (.5, .5), 1.1, tz=1.35), {}),
    ("In eighteen fifty nine, nobody saw it coming. Next time, we will.", SUN("sdo-yellow", 2.0, 1.05), {**NOG, "voice_fx": {"at": "@will", "fx": "echo"}}),
]

CH7 = [
    ("So, should we be worried?", HF("tghost"), CHAP({"music": "warm", **NOG})),
    ("Honestly, after making this video, I'm less scared and more amazed.", V("aurora-valley", 6.0, 1.12), NOG),
    ("Amazed that a man drawing sunspots in his garden saw it happen.", I("sun-projection", (.5, .5), 1.2, tz=1.4), {"grade": "archive"}),
    ("And that two telegraph operators had a conversation powered by the northern lights.", I("telegraph-office", (.5, .5), 1.3, tz=1.5), {"grade": "archive"}),
    ("I don't think a solar storm will send us back to the stone age.", V("city-lights", 3.0, 1.1), NOG),
    ("But I do think it's worth being ready for a long blackout, whatever causes it.", I("blackout-city", (.5, .5), 1.2, tz=1.4), NOG),
    ("A bit of water, a torch, some batteries, and a little cash at home.", I("emergency-kit", (.5, .5), 1.0, tz=1.35),
     {**NOG, "overlays": [KO("WATER.", "TORCH.", "BATTERIES.", ("CASH.", "accent"), times=["@water", "@torch", "@batteries", "@cash"], size=96)], "captions": False}),
    ("The same things you'd want after a big storm or an earthquake.", V("candles", 4.0, 1.1), NOG),
    ("And the next time the sun gets angry, I'm not going to hide.", SUN("sdo-lights", 4.0, 1.05), NOG),
    ("I'm going outside to look at the sky.", I("sky-watcher", (.5, .5), 1.0, tz=1.3), NOG),
    ("Now I want to hear from you.", V("aurora-green", 6.0, 1.12), NOG),
    ("Did you see the northern lights in May twenty twenty four? Where were you?", I("phones-aurora", (.5, .45), 1.2, tz=1.45), NOG),
    ("Tell me in the comments.", I("globe-aurora", (.5, .5), 1.0, tz=1.25), {**NOG, "captions": False, "overlays": [RM("ending", 0.1)], "sfx": [{"name": "sparkle", "at": 0.2}]}),
]

CHAPTERS = [CH1, CH2, CH3, CH4, CH5, CH6, CH7]

# Archive transition grammar: a film burn into every telegram chapter and onto data cards, hard cuts and slow zooms inside, dips now and then.
TRANS_SFX = {"whip": "swoosh", "zoom": "sweep", "flash": "whoosh", "glitch": "glitch", "dip": "tunnel",
             "iris": "swoosh-fast", "slide": "sweep", "leak": "whoosh2", "blur": "swoosh", "push": "swoosh-fast", "warp": "tunnel", "wave": "whoosh2", "burn": "whoosh"}


def kind(v):
    return "img" if "img" in v else "video" if "video" in v and not v["video"].startswith("motion/") else "mg"


def auto(shots):
    out, prev, n = [], None, 0
    for sh in shots:
        sh = dict(sh)
        k = kind(sh["v"])
        if sh.pop("chapter", False):
            sh.setdefault("in", "burn")
            sh.setdefault("pause_before", 0.35)
            sh["captions"] = False
            sh["sfx"] = [{"name": "typing", "at": 0.7, "gain": 0.6}, {"name": "typing", "at": 1.6, "gain": 0.5},
                         {"name": "impact", "at": 2.95, "gain": 0.7}] + sh.get("sfx", [])
        if "in" not in sh and prev:
            n += 1
            sh["in"] = ("burn" if prev != "mg" else "cut") if k == "mg" else \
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
        if len(ws) < min_words or kind(v) == "mg" or ex.get("chapter") or (v.get("grade") is False and "img" in v):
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


def fit_clips(shots):
    """Using the last render's timing (timeline.json, same shot count), move each stock clip's start so the shot ends
    before the clip does, and slow the clip down slightly if it is still too short (a looping clip jumps back to frame 0)."""
    import subprocess
    tl_path = HERE / "../output/carrington-full_work/timeline.json"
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
    shots, cues, used = [], [{"shot": 0, "music": TRACKS["tense"][0], "start": TRACKS["tense"][1], "volume": TRACKS["tense"][2]}], {"tense"}
    for n, ch in enumerate(CHAPTERS, 1):
        want = words((HERE / "chapters" / f"ch{n}.txt").read_text())
        got = [w for text, _, _ in ch for w in words(text)]
        if want != got:
            i = next(i for i, (a, b) in enumerate(zip(want + ["<end>"], got + ["<end>"])) if a != b)
            raise SystemExit(f"ch{n}: shot text differs from the script at word {i}: script {want[i:i + 6]} vs shots {got[i:i + 6]}")
        for sh in auto([{"text": text, "v": v, **ex} for text, v, ex in split_long(split_long(ch), min_words=9)]):
            if not shots:
                sh.pop("in", None)
            sh.setdefault("grade", "archive" if n <= 3 else "none")   # grades are sticky: 1859 story in sepia, modern chapters natural
            m = sh.pop("music", None)
            if m:
                cue = {"shot": len(shots), "music": TRACKS[m][0], "volume": TRACKS[m][2]}
                if m not in used:
                    cue["start"] = TRACKS[m][1]
                    used.add(m)
                cues.append(cue)
            shots.append(sh)
    fit_clips(shots)
    spec = {"out": "../output/carrington-full.mp4", "audio": takes(), "take_gap": 0.4, "speed": 1.0,
            "music_cues": cues, "music_volume": 0.36, "fade_out": 2.5, "progress": True,
            "look": {"captions": "serif", "accent": ACCENT, "grade": "archive"}, "shots": shots}
    (HERE / "video.json").write_text(json.dumps(spec, indent=1, ensure_ascii=False))
    n_img = sum(1 for s in shots if kind(s["v"]) == "img")
    n_vid = sum(1 for s in shots if kind(s["v"]) == "video")
    n_ov = sum(1 for s in shots for o in s.get("overlays", []) if o["mg"] == "clip")
    print(f"{len(shots)} shots: {n_img} AI images, {n_vid} stock videos, {len(shots) - n_img - n_vid} motion-graphic shots, "
          f"{n_ov} Remotion overlays; {len(cues)} music cues")


if __name__ == "__main__":
    main()
