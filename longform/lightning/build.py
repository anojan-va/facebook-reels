"""Build video.json for "One Lightning Bolt, Slowed Down" (~12 min).
One strike stretched across the whole video: a running clock (stopwatch chapter cards) replaces normal chapters, a
"let's say" groundskeeper on a Florida football field gives the viewer someone to worry about. Storm look: "volt"
captions (heavy caps, electric-violet active word with a bolt underline), cool violet "storm" grade, "strike"
transitions (a bolt cracks across the frame with a white flash) into every clock card, oscilloscope stat cards,
real Mixkit storm footage + NASA public-domain lightning from orbit, real rain / thunder / crackle sound.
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


VIOLET = [178, 132, 255]
RED = [235, 70, 60]


def _lines(lines):
    return [[l, "white"] if isinstance(l, str) else [l[0], VIOLET if l[1] == "accent" else RED if l[1] == "red" else l[1]] for l in lines]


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
OPEN = "tense"   # out-of-this-world: ocean opened on silent-descent, ant on trapanomics


def CHAP(extra=None):
    return {"chapter": True, **(extra or {})}


DROP = {"music_fx": "drop"}                       # monetization-safe: music cuts out on the twist
MUFFLE = {"music_fx": "muffle"}

CRACK = lambda at, g=0.8: {"name": "crackle", "at": at, "gain": g}

CH1 = [
    ("Somewhere on Earth,", V("bolt-big", 0.2, 1.05, nosplit=True), {"punch": True, "sfx": [{"name": "thunder-close", "at": 0.25}]}),
    ("lightning is hitting the ground right now.", V("bolt-city", 2.6, 1.08, nosplit=True), {"in": "cut"}),
    ("And again.", V("bolt-branch", 2.4, 1.1), {"in": "cut", "sfx": [{"name": "thunder-mid", "at": 0.3, "gain": 0.6}]}),
    ("And again.", V("bolt-rain", 1.0, 1.1), {"in": "cut", "sfx": [{"name": "thunder-far", "at": 0.3, "gain": 0.6}]}),
    ("About forty five flashes every single second, all day, every day.", HF("flashes", 0.2), {"captions": False}),
    ("Each one is over in less than a blink.", V("bolt-flash", 0.25, 1.05, nosplit=True), {}),
    ("So you've never actually seen one.", V("bolt-cloud", 0.8, 1.1, nosplit=True), {}),
    ("Not properly.", I("leader-branches", (.5, .5), 1.0, tz=1.2), {"in": "cut"}),
    ("You've seen the after image your brain stitched together.", V("bolt-branch", 2.6, 1.12, nosplit=True), {}),
    ("So let's do something different.", V("storm-roll", 1.0, 1.08), {}),
    ("Let's take one bolt, just one, and slow it down until a fraction of a second fills this whole video.", V("storm-purple", 8.0, 1.08),
     {"captions": False, "overlays": [RM("title", "@one")]}),
    ("Let's say it's a hot afternoon in late July, in Florida, which gets more lightning than almost anywhere else in the United States.",
     I("florida-field", (.5, .5), 1.0, tz=1.25), {}),
    ("A groundskeeper is finishing his rounds on an empty football field.", I("groundskeeper-back", (.5, .5), 1.0, tz=1.3), {}),
    ("There's a tall metal goalpost at each end.", I("goalpost-storm", (.5, .4), 1.0, tz=1.3), {}),
    ("A big oak by the car park.", I("oak-storm", (.5, .5), 1.0, tz=1.25), {}),
    ("And a storm cloud he hasn't really looked at yet.", V("cumulus-tower", 1.0, 1.08), {}),
    ("In about twenty minutes, something is going to come out of that cloud, and it's going to pick one of those things to hit.", V("storm-blue", 2.0, 1.1), {}),
    ("Maybe the goalpost.", I("goalpost-storm", (.5, .3), 1.4, tz=1.6), {"in": "cut", "sfx": [CRACK(0.1, 0.5)]}),
    ("Maybe the tree.", I("oak-storm", (.5, .4), 1.4, tz=1.6), {"in": "cut", "sfx": [CRACK(0.1, 0.5)]}),
    ("Maybe him.", I("groundskeeper-back", (.5, .55), 1.5, tz=1.75), {"in": "cut", "sfx": [{"name": "bass", "at": "@him"}]}),
    ("Let's start the clock.", V("clouds-dark", 2.0, 1.1), MUFFLE),
]

CH2 = [
    ("The cloud above the field is about ten kilometres tall.", HF("c_battery"), CHAP({"music": "intrigue"})),
    ("From down here it looks soft.", V("cumulus-soft", 4.0, 1.08), {}),
    ("Inside, it's a blender.", V("cloud-inside", 0.2, 1.05), {"in": "cut"}),
    ("Warm, wet air is rushing upward, freezing into tiny ice crystals and soft little pellets of hail called graupel.", I("cloud-cutaway", (.5, .5), 1.0, tz=1.3),
     {"overlays": [KO(("GRAUPEL", "accent"), times=["@graupel"], size=110, dy=-330)]}),
    ("They crash into each other millions of times a second.", I("graupel-macro", (.5, .5), 1.0, tz=1.35), {"sfx": [CRACK("@crash", 0.5)]}),
    ("And every time they collide, they swap a tiny bit of electric charge.", V("cloud-inside", 1.2, 1.1), {}),
    ("The light ice crystals get carried up to the top of the cloud, and they take a positive charge with them.", I("ice-crystals", (.5, .5), 1.0, tz=1.3),
     {"overlays": [KO(("+", "accent"), times=["@positive"], size=180, dy=-300)]}),
    ("The heavier graupel sinks toward the middle and the bottom, and it goes negative.", I("cloud-cutaway", (.5, .7), 1.4, tz=1.7),
     {"overlays": [KO(("−", "red"), times=["@negative"], size=180, dy=-300)]}),
    ("So without anyone noticing, the cloud has turned itself into a giant battery.", V("cumulus-sun", 2.0, 1.08), {}),
    ("Hundreds of millions of volts between the top and the bottom.", HF("cloudv", 0.2), {"captions": False}),
    ("And the ground notices.", V("storm-valley", 1.0, 1.1), {}),
    ("Underneath the storm, positive charge gathers in the grass, in the trees, in the goalposts, and in the groundskeeper.", I("ground-glow", (.5, .55), 1.0, tz=1.3), {}),
    ("It follows the cloud across the land like a shadow.", V("rain-shaft", 2.0, 1.08), {}),
    ("If he took his cap off right now, he might feel his hair start to lift.", I("hair-lift", (.5, .4), 1.0, tz=1.35), {"sfx": [{"name": "charge-up", "at": "@lift"}]}),
    ("That's not a cool party trick.", I("hair-lift", (.5, .3), 1.45, tz=1.65), {"in": "cut"}),
    ("That's one of the very few warnings you ever get.", V("storm-pylons", 1.0, 1.1), {}),
    ("He doesn't take his cap off.", V("field-line", 2.0, 1.1), MUFFLE),
]

CH3 = [
    ("Here's the problem the cloud has.", HF("c_leader"), CHAP({"music": "tense"})),
    ("Air is an amazing insulator.", V("clouds-grey", 2.0, 1.08), {}),
    ("To push a spark through just one metre of dry air, you need around three million volts.", HF("volts", 0.2), {"captions": False}),
    ("And the cloud is three kilometres up.", V("storm-roll", 8.0, 1.12), {}),
    ("So it doesn't try to do it in one go.", V("storm-roll", 3.0, 1.1), {}),
    ("It cheats.", I("stepped-leader", (.5, .35), 1.5, tz=1.7), {"in": "cut", "sfx": [CRACK(0.05)]}),
    ("From the bottom of the cloud, a thin finger of charged air pushes out about fifty metres.", I("stepped-leader", (.5, .5), 1.0, tz=1.25), {"sfx": [CRACK("@pushes", 0.6)]}),
    ("Then it stops.", I("leader-branches", (.5, .5), 1.2, tz=1.25), {"in": "cut", **MUFFLE}),
    ("For roughly fifty millionths of a second, nothing.", HF("leader", 0.2), {"captions": False}),
    ("Then it jumps another fifty metres in a slightly different direction.", I("leader-branches", (.4, .5), 1.4, tz=1.6), {"sfx": [CRACK("@jumps", 0.6)]}),
    ("Stop.", I("roots-sky", (.4, .45), 1.3, tz=1.35), {"in": "cut"}),
    ("Jump.", I("roots-sky", (.55, .5), 1.5, tz=1.6), {"in": "cut", "sfx": [CRACK(0.05, 0.6)]}),
    ("Stop.", I("roots-sky", (.5, .6), 1.7, tz=1.75), {"in": "cut"}),
    ("Scientists call this the stepped leader.", I("roots-sky", (.5, .5), 1.0, tz=1.25),
     {"overlays": [KO("THE", ("STEPPED LEADER", "accent"), times=["@stepped", "@stepped"], size=100, dy=-330)]}),
    ("And it's not one finger, it's dozens.", I("leader-branches", (.5, .5), 1.0, tz=1.3), {}),
    ("They branch and split and wander,", V("bolt-branch", 2.3, 1.1, nosplit=True), {}),
    ("like the cloud is feeling its way down a dark staircase, trying every route at once.", I("stepped-leader", (.5, .55), 1.0, tz=1.4), {"in": "cut"}),
    ("You can't see any of this.", V("clouds-dark", 10.0, 1.1), {}),
    ("It glows, but faintly, and it's far too fast.", V("cloud-flash", 2.4, 1.1), {}),
    ("The whole journey down takes about a fiftieth of a second.", I("roots-sky", (.5, .5), 1.2, tz=1.45), {}),
    ("To a high speed camera, though, it looks exactly like roots growing down from the sky.", V("bolt-branch", 1.0, 1.1, rate=0.5, nosplit=True), {}),
    ("And the closer those roots get, the more the ground starts to answer.", V("storm-pole", 2.0, 1.08), MUFFLE),
]

CH4 = [
    ("This is the part that genuinely surprised me.", HF("c_ground"), CHAP({"music": "intrigue"})),
    ("When the leader gets within about fifty metres of the field, the ground doesn't wait any more.", I("connection", (.5, .3), 1.2, tz=1.45), {}),
    ("Tiny sparks start climbing up off the tallest, sharpest things below.", I("streamer-goalpost", (.5, .5), 1.0, tz=1.35), {"sfx": [CRACK("@sparks", 0.6)]}),
    ("Scientists call them streamers.", I("streamer-goalpost", (.5, .4), 1.5, tz=1.7), {"overlays": [KO(("STREAMERS", "accent"), times=["@streamers"], size=110, dy=-330)]}),
    ("They rise from the top of the goalpost.", I("streamer-goalpost", (.5, .35), 1.8, tz=2.0), {"in": "cut"}),
    ("From the highest branches of the oak.", I("streamer-tree", (.5, .4), 1.0, tz=1.3), {"in": "cut", "sfx": [CRACK(0.1, 0.5)]}),
    ("From the grass itself.", I("current-ground", (.5, .8), 1.3, tz=1.5), {"in": "cut"}),
    ("And from the groundskeeper.", I("streamer-umbrella", (.5, .55), 1.0, tz=1.2), {"in": "cut", "sfx": [{"name": "bass", "at": "@groundskeeper"}]}),
    ("From his shoulders, his head, the umbrella he's just put up.", I("streamer-umbrella", (.5, .35), 1.4, tz=1.7), {"sfx": [CRACK("@umbrella", 0.6)]}),
    ("Think about that.", V("storm-blue", 10.0, 1.12), {}),
    ("Lightning isn't just something that falls on you.", V("bolt-cloud", 0.8, 1.12, nosplit=True), {}),
    ("Everything under the storm is reaching up to meet it, and you're taking part, whether you like it or not.", V("storm-purple", 1.5, 1.08), {}),
    ("Somewhere above the field, one branch of the leader and one streamer find each other.", I("connection", (.5, .5), 1.0, tz=1.35), {}),
    ("Whichever pair touches first wins the race.", V("bolt-rain", 2.6, 1.1), {}),
    ("Every other branch is abandoned instantly.", V("bolt-branch", 2.6, 1.15), {}),
    ("This time, it's the goalpost.", I("goalpost-storm", (.5, .35), 1.2, tz=1.5), {"sfx": [{"name": "glitch-hit", "at": "@goalpost", "gain": 0.5}]}),
    ("Forty metres from where he's standing.", I("knocked-down", (.5, .5), 1.0, tz=1.1), {}),
    ("The circuit is closed.", I("connection", (.5, .45), 1.7, tz=1.9), {**DROP, "in": "cut", "sfx": [CRACK("@closed", 1.0)]}),
]

CH5 = [
    ("What happens next is the flash.", HF("c_stroke"), CHAP({"music": "tense", "sfx": [{"name": "thunder-close", "at": 0.6}]})),
    ("A pulse of current rushes up the channel the leader just built, from the ground back into the cloud, at up to a third of the speed of light.",
     I("return-stroke", (.5, .5), 1.0, tz=1.3), {"shake": ["@pulse"]}),
    ("That's the bright bolt you see, and it's actually travelling upward, not down.", V("bolt-big", 0.3, 1.1, rate=0.45, nosplit=True), {}),
    ("It carries around thirty thousand amps.", HF("amps", 0.2), {"captions": False}),
    ("Some strokes carry ten times that.", V("bolt-flash", 0.25, 1.12, nosplit=True), {}),
    ("The channel it travels through is only about as wide as your thumb, and in a few millionths of a second it heats up to around thirty thousand degrees.",
     I("channel-close", (.5, .5), 1.0, tz=1.35), {}),
    ("That's roughly five times hotter than the surface of the Sun.", HF("temp", 0.2), {"captions": False}),
    ("For a moment, a line of air three kilometres long, as thin as a finger, is the hottest thing for hundreds of kilometres in any direction.",
     I("sun-surface", (.5, .5), 1.0, tz=1.25), {}),
    ("The goalpost doesn't explode, because steel carries current well, and most of it pours straight into the wet ground.", V("rain-sidewalk", 2.0, 1.1), {}),
    ("But the ground around it now has a lot of current spreading out through it.", I("current-ground", (.5, .6), 1.0, tz=1.3), {"sfx": [CRACK("@spreading", 0.7)]}),
    ("That's how many people actually get hurt by lightning.", V("rain-puddle", 2.0, 1.1), {}),
    ("Not a direct hit, but standing nearby when the current spreads through the earth.", V("rain-puddle2", 3.0, 1.1), {}),
    ("The groundskeeper feels a jolt through his feet.", I("knocked-down", (.5, .6), 1.4, tz=1.6), {"sfx": [{"name": "impact", "at": "@jolt"}], "shake": ["@jolt"]}),
    ("He's knocked down.", I("knocked-down", (.55, .6), 1.0, tz=1.2), {"in": "cut"}),
    ("But he's alive.", V("rain-leaf", 2.0, 1.1), {"in": "cut"}),
    ("And the bolt isn't finished.", V("bolt-cloud", 0.8, 1.12, nosplit=True), {**DROP, "in": "cut", "sfx": [{"name": "bass", "at": "@finished"}]}),
]

CH6 = [
    ("Lightning almost never strikes just once.", HF("c_again"), CHAP({"music": "tense"})),
    ("The first stroke has drained one pocket of charge from the cloud.", V("storm-sea", 1.0, 1.1), {}),
    ("But there are others.", I("cloud-cutaway", (.4, .45), 1.5, tz=1.7), {}),
    ("A few hundredths of a second later, a new leader comes racing down the exact same path.", I("flicker", (.5, .5), 1.0, tz=1.3), {}),
    ("This one doesn't need to step or search.", V("bolt-cloud", 0.8, 1.15, nosplit=True), {}),
    ("The channel is still hot and still open, so it shoots straight down, and the ground lights up again.", I("return-stroke", (.5, .45), 1.2, tz=1.4),
     {"sfx": [{"name": "thunder-mid", "at": "@again", "gain": 0.6}]}),
    ("Then again.", V("bolt-flash", 0.2, 1.15, nosplit=True), {"in": "cut"}),
    ("And sometimes again.", V("bolt-big", 0.25, 1.2, nosplit=True), {"in": "cut"}),
    ("An average bolt is made of three or four of these strokes, each one a few hundredths of a second apart.", HF("strokes", 0.2), {"captions": False}),
    ("That's why lightning seems to flicker.", V("bolt-city", 2.6, 1.08, nosplit=True), {}),
    ("It's not your eyes.", V("bolt-trees", 3.65, 1.15, nosplit=True), {"in": "cut"}),
    ("It really is flashing on and off.", V("cloud-flash", 0.0, 1.12), {}),
    ("The whole thing, every stroke,", V("bolt-branch", 2.3, 1.12, nosplit=True), {}),
    ("is usually over in less than half a second.", K("UNDER", ("HALF A SECOND", "accent"), times=[0.0, "@half"], size=150), {"sfx": [{"name": "bass", "at": "@half"}]}),
    ("Which means we've now spent about six minutes of this video on something shorter than a blink.", V("clouds-dark", 18.0, 1.1), MUFFLE),
]

CH7 = [
    ("Now, the thunder. And this bit is simple, but I love it.", HF("c_sound"), CHAP({"music": "confident"})),
    ("Remember that channel jumping to thirty thousand degrees in millionths of a second?", I("channel-close", (.4, .5), 1.4, tz=1.6), {}),
    ("Air can't get out of the way that fast.", I("shockwave", (.5, .5), 1.0, tz=1.2), {}),
    ("It's heated so suddenly that it blasts outward faster than the speed of sound, and that shock wave is the thunder.", I("shockwave", (.5, .5), 1.2, tz=1.6),
     {"sfx": [{"name": "thunder-close", "at": "@thunder"}]}),
    ("The groundskeeper hears it as a single deafening crack, because the goalpost was so close.", I("knocked-down", (.5, .5), 1.2, tz=1.35), {"sfx": [{"name": "boom", "at": "@crack"}]}),
    ("But someone a few kilometres away hears it completely differently.", V("storm-pole", 4.0, 1.12), {}),
    ("Sound takes about three seconds to travel one kilometre.", V("storm-valley", 5.0, 1.12), {}),
    ("The bottom of the bolt is closer to them than the top, so the sound from different parts of the channel arrives at different times, all smeared together.",
     V("storm-sea", 4.0, 1.1), {}),
    ("That's the long rolling rumble.", V("storm-roll", 12.0, 1.1), {"sfx": [{"name": "thunder-far", "at": "@rolling"}]}),
    ("Which gives you a free tool.", V("clouds-sunset", 20.0, 1.1), {}),
    ("Count the seconds between the flash and the thunder, and divide by three.", HF("flashbang", 0.0), {"captions": False,
     "sfx": [{"name": "tick", "at": 1.0 + 0.5 * k, "gain": 0.6} for k in range(6)]}),
    ("That's roughly how many kilometres away it was.", HF("flashbang", 4.4), {"in": "cut", "captions": False}),
    ("If you hear thunder at all, you're close enough to be hit.", V("bolt-rain", 1.0, 1.1), {}),
    ("Lightning can strike more than ten kilometres from the storm itself.", V("rain-shaft", 8.0, 1.12), {}),
    ("The old saying is right.", V("window-drops", 2.0, 1.08), {}),
    ("When thunder roars, go indoors.", V("window-trees", 2.0, 1.08), {"in": "cut", "overlays": [RM("nws", "@thunder")]}),
]

CH8 = [
    ("So the bolt is gone. But it's left things behind.", HF("c_after"), CHAP({"music": "warm"})),
    ("At the base of the goalpost, the current spread through the sandy Florida soil, and where it was hot enough, it melted the sand into glass.",
     I("scorch", (.5, .7), 1.0, tz=1.3), {}),
    ("If you dug carefully, you might find a hollow, branching tube of glass in the ground, shaped exactly like the path the current took.", I("fulgurite-dig", (.5, .5), 1.0, tz=1.3), {}),
    ("They're called fulgurites.", I("fulgurite", (.5, .5), 1.0, tz=1.3), {"overlays": [KO(("FULGURITE", "accent"), times=["@fulgurites"], size=110, dy=-330)]}),
    ("Lightning, frozen in place.", V("sand-dunes", 2.0, 1.1), {}),
    ("Up in the air, the heat of the bolt has done something quietly useful.", V("cloud-tops", 0.2, 1.05), {}),
    ("It ripped apart nitrogen in the air, and some of it combined with oxygen.", V("storm-blue", 6.0, 1.1), {}),
    ("The rain will carry it down into the soil, where plants can use it.", V("rain-plants", 2.0, 1.1), {}),
    ("Every storm is a little bit of free fertiliser.", V("rain-leaf", 14.0, 1.12), {}),
    ("And on the groundskeeper's leg, there might be a strange red pattern.", I("lichtenberg", (.5, .5), 1.0, tz=1.25), {}),
    ("Branching, feathery, like a fern drawn on his skin.", I("lichtenberg", (.45, .5), 1.6, tz=1.85), {}),
    ("Doctors call it a Lichtenberg figure.", I("lichtenberg", (.5, .5), 1.2, tz=1.4), {"overlays": [KO(("LICHTENBERG FIGURE", "accent"), times=["@lichtenberg"], size=96, dy=-330)]}),
    ("It's where the current burst tiny blood vessels on its way through.", V("rain-plants", 8.0, 1.12), {}),
    ("It usually fades in a few days.", V("rain-leaf", 10.0, 1.1), {}),
    ("The good news is that about nine out of every ten people struck by lightning survive.", HF("survive", 0.2), {"captions": False}),
    ("Often with injuries they feel for years, but they survive.", V("rain-puddle", 10.0, 1.1), {}),
    ("One man took that to the extreme.", V("storm-valley", 6.0, 1.1), {}),
    ("Roy Sullivan, a park ranger in Virginia, was struck by lightning seven different times between nineteen forty two and nineteen seventy seven.", HF("sullivan", 0.2), {"captions": False}),
    ("He survived all seven.", I("ranger-hat", (.5, .5), 1.0, tz=1.25), {}),
    ("His hat caught fire at least twice.", I("ranger-hat", (.55, .5), 1.5, tz=1.75), {"in": "cut"}),
    ("I genuinely don't know if he was the unluckiest man alive or the luckiest.", V("clouds-sunset", 12.0, 1.1), MUFFLE),
]

CH9 = [
    ("Now, there's a part of this bolt that the groundskeeper can't see, and that scientists didn't believe in for a long time.", HF("c_above"), CHAP({"music": "intrigue"})),
    ("For decades, airline pilots told stories about strange red flashes shooting up from the tops of storm clouds, way above them, into space.",
     I("cockpit-storm", (.5, .5), 1.0, tz=1.3), {}),
    ("Most scientists filed it under tired pilots.", V("cloud-tops", 0.5, 1.15), {}),
    ("Then in nineteen eighty nine, a team from the University of Minnesota was testing a special low light camera, and they caught one by accident.",
     V("orbit-storm", 0.0, 1.05), {"overlays": [RM("minnesota", "@university")]}),
    ("A giant red flash, fifty to ninety kilometres above a storm, shaped like a jellyfish, with tendrils hanging down.", I("red-sprite", (.5, .45), 1.0, tz=1.3), {}),
    ("Gone in a few thousandths of a second.", HF("sprite", 0.2), {"captions": False}),
    ("They're called sprites.", I("red-sprite", (.5, .35), 1.5, tz=1.7), {"overlays": [KO(("SPRITES", "red"), times=["@sprites"], size=110, dy=-330)]}),
    ("Since then, we've found blue jets that shoot up out of cloud tops, and huge expanding rings of light called elves.", I("blue-jet", (.5, .5), 1.0, tz=1.3), {}),
    ("Astronauts on the International Space Station film them regularly.", V("orbit-night", 0.0, 1.05), {}),
    ("And then it gets even stranger.", V("anvil-gamma", 0.2, 1.05), {}),
    ("In the nineteen nineties, a space telescope built to watch distant exploding stars kept picking up short bursts of gamma rays.", I("space-telescope", (.5, .5), 1.0, tz=1.3),
     {"overlays": [RM("compton", "@space")]}),
    ("They weren't coming from deep space.", V("gamma-cloud", 1.0, 1.05), {}),
    ("They were coming from thunderstorms on Earth.", V("orbit-night", 3.0, 1.15), {}),
    ("Then in twenty eleven, NASA's Fermi telescope found that some of those bursts contained antimatter.", V("firefly-gamma", 0.0, 1.05), {"overlays": [RM("fermi", "@nasa's")]}),
    ("Beams of positrons, the antimatter twin of the electron, fired out of the tops of storms.", I("antimatter-beam", (.5, .5), 1.0, tz=1.3), {}),
    ("Thunderstorms make antimatter.", K("THUNDERSTORMS", ("MAKE ANTIMATTER.", "accent"), times=[0.0, "@antimatter"], size=150), {**DROP, "sfx": [{"name": "bass", "at": "@antimatter"}]}),
    ("I had to read that sentence three times.", V("orbit-storm", 3.0, 1.12), {}),
]

CH10 = [
    ("And then there's ball lightning.", HF("c_ball"), CHAP({"music": "tense"})),
    ("A glowing ball that drifts through the air during a storm, sometimes for several seconds.", I("ball-lightning", (.5, .5), 1.0, tz=1.3), {"sfx": [CRACK("@glowing", 0.4)]}),
    ("People have described it for centuries.", V("storm-sea", 6.0, 1.1), {}),
    ("Floating through windows, rolling along fences, then vanishing, sometimes with a bang.", I("ball-close", (.5, .5), 1.0, tz=1.3), {"sfx": [{"name": "boom", "at": "@bang", "gain": 0.6}]}),
    ("For a long time it sat in the same drawer as ghost stories, because nobody could ever measure one.", V("clouds-grey", 12.0, 1.1), {}),
    ("Then in twenty twelve, a team of Chinese scientists were filming ordinary lightning on the Tibetan Plateau, with cameras that split light into its colours.",
     I("tibet-plateau", (.5, .5), 1.0, tz=1.3), {}),
    ("And a ball of light appeared right where a bolt had hit the ground.", I("ball-lightning", (.55, .55), 1.4, tz=1.7), {}),
    ("It lasted about a second and a half.", HF("ball", 0.2), {"captions": False}),
    ("For the first time ever, they had its colours on record.", I("ball-close", (.5, .5), 1.4, tz=1.6), {}),
    ("And those colours showed silicon, iron and calcium.", K("SILICON", "IRON", ("CALCIUM", "accent"), times=["@silicon", "@iron", "@calcium"], size=150),
     {"sfx": [{"name": "pop", "at": "@silicon"}, {"name": "pop", "at": "@iron"}, {"name": "pop", "at": "@calcium"}]}),
    ("The same elements that are in soil.", V("sand-rock", 2.0, 1.1), {}),
    ("Which supports one idea about what ball lightning is: dirt, blasted into a glowing cloud of vapour by the strike, slowly burning as it drifts.",
     I("ball-close", (.45, .55), 1.0, tz=1.35), {}),
    ("We're still not completely sure.", V("storm-roll", 15.0, 1.1), {}),
    ("But after centuries of stories, somebody finally caught one on camera.", V("storm-blue", 4.0, 1.1), MUFFLE),
]

CH11 = [
    ("So, back to the football field.", HF("c_back"), CHAP({"music": "warm"})),
    ("Total time since the leader left the cloud, about a third of a second.", V("field-top", 2.0, 1.1), {}),
    ("The groundskeeper is sitting in the wet grass, ears ringing, with a story he'll tell for the rest of his life.", I("knocked-down", (.5, .5), 1.0, tz=1.3), {}),
    ("The goalpost has a scorch mark.", I("scorch", (.5, .6), 1.2, tz=1.4), {}),
    ("And somewhere underneath it, there's a new piece of glass in the sand.", I("fulgurite-dig", (.5, .6), 1.3, tz=1.55), {}),
    ("Honestly, making this video changed how I think about storms.", V("field-wide", 2.0, 1.1), {}),
    ("I used to imagine lightning as something that just falls out of the sky and hits whatever's unlucky.", I("return-stroke", (.5, .4), 1.0, tz=1.3), {}),
    ("It's not.", V("bolt-cloud", 1.0, 1.15, nosplit=True), {"in": "cut"}),
    ("It's the sky and the ground reaching for each other, and whatever's tallest, closest, or simply standing in the way, becomes part of the circuit.",
     I("connection", (.5, .5), 1.0, tz=1.3), {}),
    ("So here's what I actually do now.", V("rain-puddle", 16.0, 1.1), {}),
    ("If I can hear thunder, I go inside.", V("window-drops", 8.0, 1.12), {}),
    ("A proper building, or a car with a metal roof.", V("windshield2", 2.0, 1.08), {}),
    ("Not under a tree, and not in an open field holding an umbrella like our groundskeeper.", I("streamer-umbrella", (.5, .5), 1.0, tz=1.25), {}),
    ("Now I'm curious.", V("storm-sea", 1.0, 1.1), {}),
    ("Have you ever been close to a lightning strike? How close was it?", V("bolt-big", 0.3, 1.08, nosplit=True), {}),
    ("Tell me in the comments.", V("clouds-sunset", 25.0, 1.1), {"captions": False, "overlays": [RM("ending", 0.05)], "sfx": [{"name": "thunder-far", "at": 0.3, "gain": 0.4}]}),
]

CHAPTERS = [CH1, CH2, CH3, CH4, CH5, CH6, CH7, CH8, CH9, CH10, CH11]

# Storm transition grammar: a "strike" (bolt + white flash) into every clock card and onto stat cards, cuts / blur pulls /
# zooms / whips inside (no sink, ripple or burn: those were the last videos).
TRANS_SFX = {"whip": "swoosh", "zoom": "sweep", "flash": "whoosh", "glitch": "glitch", "dip": "tunnel",
             "blur": "swoosh", "strike": "crackle"}
CH_AMB = {1: ("rain-light", 0.07), 2: ("storm", 0.08), 3: ("storm", 0.07), 4: ("rain", 0.09), 5: ("rain", 0.11), 6: ("rain", 0.09),
          7: ("rain-long", 0.08), 8: ("rain-light", 0.06), 10: ("rain-light", 0.06), 11: ("rain-light", 0.05)}

def kind(v):
    return "img" if "img" in v else "video" if "video" in v and not v["video"].startswith("motion/") else "mg"


def auto(shots):
    out, prev, n = [], None, 0
    for sh in shots:
        sh = dict(sh)
        k = kind(sh["v"])
        if sh.pop("chapter", False):
            sh.setdefault("in", "strike")
            sh.setdefault("pause_before", 0.3)
            sh["captions"] = False
            sh["sfx"] = [{"name": "tick", "at": 0.5 + 0.12 * k, "gain": 0.5} for k in range(12)] + \
                        [{"name": "impact", "at": 0.55, "gain": 0.6}] + sh.get("sfx", [])
        if "in" not in sh and prev:
            n += 1
            sh["in"] = ("strike" if prev != "mg" else "cut") if k == "mg" else \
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
    for i in range(1, 12):
        w = HERE / "chapters" / f"take{i}.wav"
        out += [f"chapters/take{i}.wav"] if w.exists() else [f"chapters/take{i}{h}.wav" for h in "ab"]
    assert all((HERE / a).exists() for a in out), [a for a in out if not (HERE / a).exists()]
    return out


def fit_clips(shots):
    """Using the last render's timing (timeline.json, same shot count), move each stock clip's start so the shot ends
    before the clip does, and slow the clip down slightly if it is still too short (a looping clip jumps back to frame 0)."""
    import subprocess
    tl_path = HERE / "../output/lightning-full_work/timeline.json"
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
            sh.setdefault("grade", "storm")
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
    spec = {"out": "../output/lightning-full.mp4", "audio": takes(), "take_gap": 0.4, "speed": 1.0,
            "music_cues": cues, "music_volume": 0.36, "fade_out": 2.5, "progress": True,
            "look": {"captions": "volt", "accent": VIOLET, "grade": "storm"}, "shots": shots}
    (HERE / "video.json").write_text(json.dumps(spec, indent=1, ensure_ascii=False))
    n_img = sum(1 for s in shots if kind(s["v"]) == "img")
    n_vid = sum(1 for s in shots if kind(s["v"]) == "video")
    n_ov = sum(1 for s in shots for o in s.get("overlays", []) if o["mg"] == "clip")
    print(f"{len(shots)} shots: {n_img} AI images, {n_vid} stock videos, {len(shots) - n_img - n_vid} motion-graphic shots, "
          f"{n_ov} Remotion overlays; {len(cues)} music cues")


if __name__ == "__main__":
    main()
