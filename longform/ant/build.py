"""Build video.json for "You've Been Shrunk to the Size of an Ant. Survive 24 Hours." (~12 min).
Field-notebook look: masking-tape captions with a lime highlighter, warm saturated "macro" grade, ripple (water-drop)
transitions, hour-clock chapter cards, scale-ruler / stat / fall-speed / survival-log cards, real macro stock footage,
real ambience (rain, breeze, crickets, thunder from Mixkit). Usage: python3 build.py  ->  video.json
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


LIME = [150, 220, 60]
RED = [235, 70, 60]


def K(*lines, times=None, size=150, **kw):
    lines = [[l, "white"] if isinstance(l, str) else [l[0], LIME if l[1] == "accent" else RED if l[1] == "red" else l[1]] for l in lines]
    return {"mg": "kinetic", "lines": lines, "times": times or [0.0] * len(lines), "size": size, **kw}


def KO(*lines, times=None, size=120, dy=-60):   # kinetic words as an overlay on footage
    lines = [[l, "white"] if isinstance(l, str) else [l[0], LIME if l[1] == "accent" else RED if l[1] == "red" else l[1]] for l in lines]
    return {"mg": "kinetic", "lines": lines, "times": times or [0.0] * len(lines), "size": size, "dy": dy, "at": 0.0}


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


DROP = {"music_fx": "drop"}                       # monetization-safe: music cuts out on the twist
RAIN = {"amb": {"name": "rain", "gain": 0.12}}
BREEZE = {"amb": {"name": "breeze", "gain": 0.16}}
NIGHT = {"amb": {"name": "crickets", "gain": 0.09}, "grade": "night"}

CH1 = [
    ("It's eight in the morning.", V("lawn-morning", 2.0, 1.1), {"punch": True, "sfx": ["hook"], "music": "punchy"}),
    ("You're standing in a back garden, and something has gone very wrong.", I("garden-wide", (.5, .5), 1.0, tz=1.3), {}),
    ("A second ago you were one point eight metres tall.", I("back-normal", (.5, .45), 1.0, tz=1.2), {}),
    ("Now you're three millimetres.", I("garden-giant", (.5, .55), 1.5, to=(.5, .6), tz=1.05), {"in": "zoom", "sfx": [{"name": "boom", "at": "@three"}]}),
    ("The size of an ant.", V("ants-macro", 1.0, 1.1), {"in": "cut"}),
    ("The grass around you is as tall as a twenty storey building.", V("grass-tall", 1.0, 1.15), {}),
    ("A grain of sand is a boulder.", I("sand-boulder", (.6, .55), 1.1, tz=1.4), {}),
    ("And the weather app on a phone you can no longer lift says rain at four o'clock this afternoon.", I("phone-giant", (.5, .5), 1.0, tz=1.3), {}),
    ("That matters, because at your new size,", V("storm-clouds", 2.0, 1.1), {"music_fx": "muffle"}),
    ("a single big raindrop would hit you like a water balloon the size of a car.", I("drop-car", (.5, .45), 1.0, tz=1.35),
     {"sfx": [{"name": "thunder-deep", "at": "@car", "gain": 0.6}], "overlays": [KO(("A CAR-SIZED", "accent"), "WATER BALLOON", times=["@water", "@balloon"], size=100, dy=-330)]}),
    ("Your challenge is simple.", V("dew-blade", 1.0, 1.1), {}),
    ("Survive twenty four hours.", K("SURVIVE", ("24 HOURS", "accent"), times=[0.0, "@twenty"], size=190), {"sfx": [{"name": "bass", "at": "@twenty"}]}),
    ("Make it to eight o'clock tomorrow morning and the shrinking wears off.", V("root-sunrise", 2.0, 1.1), {}),
    ("But almost everything in this garden can kill you now.", V("grass-field", 3.0, 1.12), {"music": "tense"}),
    ("Some of it is obvious, like the spiders,", V("spider-gold", 1.0, 1.15), {}),
    ("and the ants that can smell you coming.", V("ants-soil", 2.0, 1.12), {}),
    ("Some of it is invisible, like the air itself.", I("breeze-dust", (.5, .5), 1.1, tz=1.35), BREEZE),
    ("And the thing most likely to kill you isn't a predator at all.", I("spider-loom", (.5, .45), 1.0, tz=1.3), {}),
    ("It's something your own body is already doing, right now.", I("cold-hug", (.5, .5), 1.2, tz=1.5), {"in": "glitch", "voice_fx": {"at": "@now", "fx": "echo"}}),
    ("I'll be your guide for the next twenty four hours.", V("grass-glow", 1.0, 1.1), {"music": "confident", "captions": False, "overlays": [RM("title", 0.1)]}),
    ("I'll tell you exactly what's trying to kill you, and the one simple rule that keeps you alive each time.", I("ant-beside", (.5, .5), 1.0, tz=1.3), {}),
    ("Let's start the clock.", HF("h0"), CHAP()),
]

CH2 = [
    ("Hour one. Your new body.", HF("h1"), CHAP()),
    ("First, the good news.", I("ant-beside", (.4, .5), 1.2, tz=1.4), {}),
    ("You're about six hundred times shorter than before, but your weight didn't shrink by six hundred.", HF("size", 0.3), {"in": "ripple", "captions": False}),
    ("It shrank by six hundred, times six hundred, times six hundred.", K("600", ("× 600", "accent"), ("× 600", "accent"), times=[0.0, "@times", "@times+0.9"], size=150),
     {"sfx": [{"name": "pop", "at": "@times"}, {"name": "pop", "at": "@times+0.9"}]}),
    ("You now weigh about a third of a milligram.", HF("weight", 0.2), {"captions": False}),
    ("That's a few times lighter than the ant walking past you.", V("ant-flower", 1.0, 1.15), {}),
    ("And here's the strange part.", V("ants-stem", 1.0, 1.1), {}),
    ("Your muscles shrank too, but their strength depends on how thick they are, not how heavy you are.", I("lift-crumb", (.5, .4), 1.0, tz=1.3), {}),
    ("So for your size, you're suddenly hundreds of times stronger.", I("strong-ant", (.5, .55), 1.1, tz=1.35), {"punch": {"at": "@stronger"}}),
    ("In theory, you could lift a crumb many times your own weight, just like that ant.", V("ants-trail", 1.0, 1.12), {}),
    ("Now the bad news.", I("giant-shoe", (.5, .5), 1.0, tz=1.25), {"in": "glitch"}),
    ("Try shouting for help.", I("shout-up", (.5, .55), 1.1, tz=1.4), {}),
    ("Your vocal cords are now tiny, and tiny strings vibrate fast.", V("bee-daisy", 4.0, 1.15), {}),
    ("Physicist James Kakalios worked out that Ant-Man's voice would jump from around two hundred hertz to thousands of hertz.", HF("voice", 0.2), {"captions": False}),
    ("You're even smaller than that.", I("sand-boulder", (.4, .5), 1.3, tz=1.5), {}),
    ("Your scream would be a squeak so high and so quiet, the giants above you probably couldn't hear it at all.", I("giant-shoe", (.4, .4), 1.3, tz=1.55), {}),
    ("And you can barely see them anyway.", I("blur-view", (.5, .5), 1.0, tz=1.15), {}),
    ("Your pupils are now six hundred times narrower,", I("eye-tiny", (.5, .5), 1.0, tz=1.4), {}),
    ("so they let in about three hundred and sixty thousand times less light.", HF("light", 0.2), {"captions": False}),
    ("Worse, light bends around an opening that small.", I("eye-tiny", (.5, .5), 1.4, tz=1.9), {}),
    ("Physicists call it diffraction, and it means everything you look at is a soft, dim blur.", V("rain-bokeh", 1.0, 1.1), {}),
    ("So, you're strong, you're silent, and you're nearly blind.", K("STRONG.", "SILENT.", ("BLIND.", "accent"), times=["@strong", "@silent", "@blind"], size=170),
     {"sfx": [{"name": "pop", "at": "@strong"}, {"name": "pop", "at": "@silent"}, {"name": "bass", "at": "@blind"}]}),
    ("Time to move.", V("ant-moss", 1.0, 1.1), {}),
]

CH3 = [
    ("Hour three. The fall.", HF("h3"), CHAP({"music": "intrigue"})),
    ("You've climbed onto a garden table, hoping to spot a way out.", I("table-edge", (.7, .4), 1.2, tz=1.5), {}),
    ("Then a gust of wind catches you, and you go over the edge.", V("grass-wind", 1.0, 1.15), {**BREEZE, "sfx": [{"name": "whoosh", "at": "@edge"}]}),
    ("A full metre drop.", I("falling-air", (.5, .45), 1.1, tz=1.4), {}),
    ("For your normal body, that's like falling off a six hundred metre tower.", HF("drop1m", 0.2), {"captions": False}),
    ("You should be dead. But you're not.", I("soft-landing", (.5, .5), 1.0, tz=1.3), {**DROP, "in": "cut", "sfx": [{"name": "impact", "at": "@dead"}]}),
    ("Here's why.", V("dandelion", 1.0, 1.1), {}),
    ("When something falls, air pushes back on its surface, while gravity pulls on its weight.", V("dandelion2", 1.0, 1.1), {}),
    ("For a big human, weight wins easily, and you'd hit terminal velocity at around two hundred kilometres an hour.", HF("fall", 0.0), {"captions": False}),
    ("But you just lost almost all your weight, and kept a lot of surface.", HF("fall", 5.0), {"in": "cut", "captions": False}),
    ("So the air wins.", I("falling-air", (.5, .5), 1.4, tz=1.7), {}),
    ("Physicists at the University of Illinois estimate a falling ant tops out at about six kilometres an hour.", V("ants-macro", 4.0, 1.15),
     {"overlays": [TAG("UNIVERSITY OF ILLINOIS · PHYSICS Q&A")]}),
    ("That's walking pace.", K("~6 KM/H", ("= WALKING PACE", "accent"), times=[0.0, "@walking"], size=150), {}),
    ("And you'd reach that speed within a fraction of a second, then just drift down the rest of the way.", V("dandelion", 5.0, 1.12), {}),
    ("In nineteen twenty six, the biologist J B S Haldane put it perfectly.", I("haldane-desk", (.5, .5), 1.0, tz=1.3), {"overlays": [RM("haldane", "@biologist")]}),
    ("You can drop a mouse down a thousand yard mine shaft,", I("mine-shaft", (.5, .5), 1.0, tz=1.5), {}),
    ("and on arriving at the bottom, it gets a slight shock and walks away.", I("mine-shaft", (.5, .65), 1.6, tz=2.0), {}),
    ("A rat is killed. A man is broken. A horse splashes.", K("A RAT IS KILLED.", "A MAN IS BROKEN.", ("A HORSE SPLASHES.", "red"), times=["@rat", "@man", "@horse"], size=110),
     {"sfx": [{"name": "impact", "at": "@killed"}, {"name": "impact", "at": "@broken"}, {"name": "bass", "at": "@splashes"}]}),
    ("At three millimetres, you're the mouse.", I("soft-landing", (.5, .4), 1.3, tz=1.55), {}),
    ("Gravity has basically stopped being your problem.", V("leaf-drip", 1.0, 1.1), {}),
    ("But that means the forces that used to be tiny, are now the ones in charge.", V("drops-surface", 1.0, 1.1), {"music_fx": "muffle"}),
    ("And the next one is going to try to drown you.", I("drop-stuck", (.5, .5), 1.1, tz=1.4), {"sfx": [{"name": "bass", "at": "@drown"}]}),
]

CH4 = [
    ("Hour four. The ants.", HF("h4"), CHAP({"music": "tense"})),
    ("You've landed in the soil at the bottom of the table, and you're not alone.", V("ant-grass", 4.0, 1.12), {}),
    ("A line of ants is marching past, and one of them stops.", I("ant-line", (.45, .5), 1.0, tz=1.3), {}),
    ("Its antennae swing toward you.", I("ant-antennae", (.55, .5), 1.1, tz=1.45), {"sfx": [{"name": "glitch", "at": "@antennae", "gain": 0.4}]}),
    ("Here's what's happening.", V("ants-nest", 1.0, 1.12), {}),
    ("Ants live in a world of smell.", I("ant-head", (.5, .45), 1.0, tz=1.3), {}),
    ("Every ant in a colony is coated in a thin layer of waxy chemicals,", V("ants-soil", 4.0, 1.2), {}),
    ("and those chemicals add up to a colony scent, like a family passport.", V("wood-ants", 1.0, 1.15), {}),
    ("An ant touches another ant with its antennae, and instantly knows, friend, or stranger.", V("ants-nest", 4.0, 1.15),
     {"overlays": [KO("FRIEND?", ("STRANGER?", "red"), times=["@friend", "@stranger"], size=110, dy=-320)]}),
    ("You don't smell like a friend.", I("ant-antennae", (.7, .5), 1.4, tz=1.7), {}),
    ("You don't smell like an ant at all.", V("ants-soil", 7.0, 1.15), {}),
    ("You smell like something new, soft, and possibly edible.", I("ant-head", (.5, .6), 1.4, tz=1.8), {"in": "glitch", "voice_fx": {"at": "@edible", "fx": "echo"}}),
    ("And some ants carry a chemical weapon.", V("wood-ants", 4.0, 1.25), {}),
    ("Wood ants can spray formic acid, an acid strong enough to sting human skin.", I("wood-ant-spray", (.45, .5), 1.0, tz=1.3), {"sfx": [{"name": "zap", "at": "@spray"}]}),
    ("On your new body, that's not a sting.", I("wood-ant-spray", (.7, .45), 1.4, tz=1.6), {}),
    ("That's a burn over your entire face.", K("NOT A STING.", ("A BURN.", "red"), times=[0.0, "@burn"], size=170), {"sfx": [{"name": "bass", "at": "@burn"}]}),
    ("So do not run.", V("ants-stem", 4.0, 1.15), {}),
    ("Running looks like prey.", V("spider-black", 1.0, 1.15), {}),
    ("Stand completely still, and let the ant lose interest.", I("ant-antennae", (.55, .5), 1.0, tz=1.15), {"music_fx": "muffle"}),
    ("Then, very slowly, back away from the trail.", V("ants-trail", 3.0, 1.12), {}),
    ("It works. The ant turns, and rejoins the line.", V("ant-moss", 4.0, 1.12), {"sfx": [{"name": "reveal", "at": "@works"}]}),
    ("Remember that smell trick, by the way.", V("ants-grass2", 1.0, 1.12), {}),
    ("Ants are going to come back into this story, and next time, it's going to be dark.", I("ants-night", (.5, .5), 1.0, tz=1.3), {"grade": "night"}),
]

CH5 = [
    ("Hour six. Thirst.", HF("h6"), CHAP({"music": "intrigue", "grade": "macro"})),
    ("It's late morning, it's getting warm, and you're thirsty.", I("garden-wide", (.6, .5), 1.2, tz=1.4), {}),
    ("Luckily, there's still a drop of dew sitting on a leaf.", V("dew-blade", 3.0, 1.15), {}),
    ("To you, it's a wobbling glass ball bigger than a car.", I("dew-giant", (.5, .5), 1.0, tz=1.35), {}),
    ("You lean in to drink. And that's a mistake.", I("drop-stuck", (.5, .5), 1.0, tz=1.25), {"in": "glitch", "sfx": [{"name": "bass", "at": "@mistake"}]}),
    ("Water molecules pull on each other, and at the surface, that pull acts like a thin, stretchy skin.", V("leaf-drops", 1.0, 1.15), {}),
    ("Scientists call it surface tension.", I("water-strider", (.5, .5), 1.0, tz=1.3), {"overlays": [KO(("SURFACE TENSION", "accent"), times=["@surface"], size=110, dy=-330)]}),
    ("For you at normal size, it's nothing.", V("dew-lawn", 4.0, 1.12), {}),
    ("You get out of the shower and carry a thin film of water that weighs maybe half a kilo. You don't even notice.", HF("film", 0.2), {"captions": False}),
    ("But at three millimetres, the same kind of film could weigh as much as you do.", HF("film", 4.5), {"in": "cut", "captions": False}),
    ("The moment your face touches that drop, the water grabs you and doesn't let go.", I("drop-stuck", (.5, .45), 1.3, tz=1.7), {}),
    ("It's like being glued into a giant bubble of jelly.", V("drops-surface", 4.0, 1.2), {}),
    ("Haldane saw this too.", I("haldane-desk", (.4, .5), 1.2, tz=1.4), {}),
    ("He wrote that an insect going for a drink is in as great danger as a man leaning out over a precipice.", V("leaf-drops", 5.0, 1.15), {}),
    ("That's why many insects drink through long mouthparts, and why some are covered in waxy, water proof hairs.", V("mosquito", 1.0, 1.15), {}),
    ("So here's your survival rule.", K("SURVIVAL RULE", times=[0.0], size=150), {"sfx": [{"name": "tick", "at": 0.1}]}),
    ("Never put your head into water.", V("dew-lawn", 1.0, 1.15), {}),
    ("Find a tiny droplet, smaller than your fist, and sip from the edge.", I("sip-edge", (.5, .5), 1.0, tz=1.3), {}),
    ("You're not thirsty any more.", V("leaf-drip", 4.0, 1.12), {}),
    ("But your body is about to make a much bigger demand.", I("cold-hug", (.5, .5), 1.0, tz=1.3), {"music_fx": "muffle"}),
]

CH6 = [
    ("Hour seven. Hunger, and cold.", HF("h7"), CHAP({"music": "sad"})),
    ("Remember the threat I said your body was already causing? This is it.", I("cold-hug", (.5, .45), 1.3, tz=1.6), BREEZE),
    ("Your body makes heat inside its volume, but it loses heat through its skin.", V("grass-wind", 5.0, 1.12), BREEZE),
    ("When you shrank by six hundred times, your volume collapsed far faster than your skin did.", HF("size", 3.0), {"captions": False}),
    ("For every gram of you, there's now about six hundred times more surface, leaking heat into the air.", HF("skin", 0.2), {"captions": False}),
    ("So even on a warm afternoon, a gentle breeze is pulling warmth out of you like a winter storm.", V("grass-field", 1.0, 1.12), BREEZE),
    ("Nature has a version of this problem.", V("beetle-sand", 1.0, 1.12), {}),
    ("The smallest mammals, like shrews, burn energy so fast that some species eat close to their own body weight in food every single day.", I("shrew-eat", (.45, .5), 1.0, tz=1.35), {}),
    ("Their hearts can beat more than a thousand times a minute.", K("1,000+", ("BEATS A MINUTE", "accent"), times=[0.0, "@times"], size=170), {"sfx": [{"name": "heartbeat", "at": 0.1}]}),
    ("And if they go without food for just a few hours, they can die.", I("shrew-eat", (.6, .45), 1.4, tz=1.7), {}),
    ("Now here's the scary part.", V("fly-sand", 1.0, 1.15), {"music_fx": "muffle"}),
    ("You are thousands of times smaller than the smallest shrew.", HF("shrew", 0.2), {"captions": False}),
    ("So food is no longer a meal. It's a constant job.", I("crumb-mountain", (.5, .5), 1.0, tz=1.25), {}),
    ("Luckily, at your size, one crumb of bread is a mountain of food,", I("crumb-mountain", (.35, .45), 1.4, tz=1.6), {}),
    ("and one drop of sugary juice could keep you going for hours.", I("juice-drop", (.5, .5), 1.0, tz=1.3), {}),
    ("Your strategy is simple.", V("honey-drip", 1.0, 1.12), {}),
    ("Find something sweet, stay out of the wind, and keep eating.", I("pebble-shelter", (.5, .5), 1.0, tz=1.3),
     {"overlays": [KO("SWEET.", "SHELTER.", ("EAT.", "accent"), times=["@sweet", "@wind", "@eating"], size=100, dy=-330)]}),
    ("Then you hear it. A low rumble across the sky.", I("dark-sky", (.5, .4), 1.0, tz=1.25), {"music_fx": "muffle", "sfx": [{"name": "thunder", "at": "@rumble"}]}),
    ("It's four o'clock. And the rain is here.", V("lightning", 1.0, 1.05), {"sfx": [{"name": "thunder-deep", "at": "@rain"}], **RAIN}),
]

CH7 = [
    ("Hour eight. The rain.", HF("h8"), CHAP({"music": "tense", **RAIN})),
    ("The first drop lands a few centimetres away, and the ground jumps.", I("drop-splash", (.5, .5), 1.0, tz=1.3), {**RAIN, "sfx": [{"name": "boom", "at": "@jumps"}], "shake": ["@jumps"]}),
    ("To you, it's an explosion.", V("puddle-rings", 1.0, 1.15), RAIN),
    ("Let's do the maths.", HF("dropsize", 0.2), {"captions": False}),
    ("A big raindrop is about four millimetres across, so it's wider than you are tall.", HF("dropsize", 2.6), {"in": "cut", "captions": False}),
    ("It weighs around thirty milligrams, about a hundred times more than you. And it's falling at roughly nine metres per second.", HF("dropmass", 0.2), {"captions": False}),
    ("Scale that up to your normal size, and you get a ball of water more than two metres wide, as heavy as an elephant, falling at thirty kilometres an hour.", HF("balloon", 0.2), {"captions": False}),
    ("A water balloon the size of a car.", I("water-ball-street", (.5, .5), 1.0, tz=1.3), {"sfx": [{"name": "bass", "at": "@car"}]}),
    ("So is this the end? Here's the twist.", I("drop-above", (.5, .4), 1.1, tz=1.4), {**DROP, **RAIN, "in": "glitch"}),
    ("In twenty twelve, engineers at Georgia Tech filmed mosquitoes flying through rain.", I("mosquito-rain", (.5, .5), 1.0, tz=1.3), {"overlays": [RM("gatech", "@engineers")], **RAIN}),
    ("A raindrop can be fifty times heavier than a mosquito.", HF("mosq", 0.2), {"captions": False}),
    ("And yet, the mosquitoes survived.", V("mosquito", 4.0, 1.2), {"music": "confident"}),
    ("Because they're so light, they barely slow the drop down. They don't stop it.", V("pond-rain", 1.0, 1.12), RAIN),
    ("They just get carried along with it, riding the drop for up to twenty body lengths, before slipping off.", HF("mosq", 3.2), {"in": "cut", "captions": False}),
    ("You're even lighter than a mosquito.", I("ride-drop", (.5, .5), 1.0, tz=1.3), RAIN),
    ("So the hit itself probably won't crush you. You'll just be swept away.", V("rain-grass", 1.0, 1.15), RAIN),
    ("The real danger is where that water ends up. A puddle.", I("puddle-ocean", (.5, .5), 1.0, tz=1.3), RAIN),
    ("And you already know what water does to someone your size.", V("puddle-grass", 1.0, 1.15), RAIN),
    ("Your survival rule for the rain is simple.", K("SURVIVAL RULE", ("GET UNDER SOMETHING", "accent"), times=[0.0, "@simple"], size=130), {"sfx": [{"name": "tick", "at": 0.1}], **RAIN}),
    ("Get under something, a leaf, a stone, the underside of that garden table,", I("leaf-umbrella", (.5, .45), 1.0, tz=1.3), RAIN),
    ("and stay off the ground until it stops.", I("under-table", (.5, .5), 1.0, tz=1.3), RAIN),
]

CH8 = [
    ("Hour twelve. Night falls.", HF("h12"), CHAP({"music": "sad", **NIGHT})),
    ("The rain has stopped.", V("web-night", 1.0, 1.1), NIGHT),
    ("The garden is dark, wet and cold, and you're finally not the only one awake.", I("night-garden", (.5, .5), 1.0, tz=1.3), NIGHT),
    ("Remember the ants? Some species hunt at night,", I("ants-night", (.5, .5), 1.1, tz=1.4), NIGHT),
    ("and to them, you're a soft, easy meal that smells like a stranger.", I("ant-head", (.5, .5), 1.3, tz=1.6), NIGHT),
    ("Spiders build webs made of silk that, weight for weight, is tougher than steel.", I("web-night", (.5, .45), 1.0, tz=1.3), NIGHT),
    ("Walk into one strand, and you're not walking out.", V("spider-gold2", 1.0, 1.15), {**NIGHT, "voice_fx": {"at": "@out", "fx": "echo"}}),
    ("Your best defence is the thing that's tried to kill you all day.", I("night-cold", (.5, .5), 1.0, tz=1.3), NIGHT),
    ("The cold slows insects down too.", I("night-cold", (.4, .6), 1.3, tz=1.5), NIGHT),
    ("So you find a dry crack under a stone, eat the last of your crumb, and you wait.", I("stone-crack", (.5, .5), 1.0, tz=1.3), NIGHT),
    ("Midnight. Two in the morning.", K("00:00", ("02:00", "accent"), times=[0.0, "@two"], size=170), {"sfx": [{"name": "tick", "at": 0.1}, {"name": "tick", "at": "@two"}], **NIGHT}),
    ("Your body is burning fuel just to stay warm, and every hour feels like a whole day.", V("web-meadow", 1.0, 1.12), NIGHT),
    ("Four in the morning, the coldest hour, and the garden is completely silent.", I("night-garden", (.6, .5), 1.3, tz=1.5), NIGHT),
    ("Six in the morning. The sky turns grey.", I("dawn-grass", (.5, .5), 1.0, tz=1.25), {"grade": "macro", "music": "warm"}),
    ("Eight o'clock. And just like that, you're back.", V("root-sunrise", 4.0, 1.12), {"overlays": [RM("survived", "@eight")], "sfx": [{"name": "reveal", "at": "@eight"}]}),
    ("One point eight metres tall, standing in the wet grass,", I("back-normal", (.5, .5), 1.0, tz=1.25), {}),
    ("looking down at the tiny world that almost killed you six different ways.", HF("survlog", 0.2), {"captions": False}),
    ("So, would I take the shrink ray?", V("dandelion2", 4.0, 1.12), {}),
    ("Honestly, no.", I("garden-wide", (.5, .5), 1.2, tz=1.4), {}),
    ("Because here's the part the movies skip.", V("bee-daisy", 1.0, 1.12), {}),
    ("Your atoms can't shrink.", I("atoms-glow", (.5, .5), 1.0, tz=1.3), {**DROP, "sfx": [{"name": "bass", "at": "@shrink"}]}),
    ("To be three millimetres tall, you'd have to lose almost all of them, including most of the cells in your brain.", I("atoms-glow", (.4, .5), 1.4, tz=1.75), {}),
    ("So in real life, you wouldn't survive the first second.", K("YOU WOULDN'T SURVIVE", ("THE FIRST SECOND", "red"), times=[0.0, "@first"], size=130), {}),
    ("But making this video changed how I look at an ant on the pavement.", I("ant-pavement", (.5, .5), 1.0, tz=1.3), {}),
    ("Everything that would kill me in that garden, the water, the cold, the rain,", V("ladybug-grass", 1.0, 1.12), {}),
    ("an ant handles every single day, without even thinking about it.", V("ants-trail", 6.0, 1.12), {}),
    ("So now I want to know. What would kill you first in that garden?", V("grass-glow", 5.0, 1.12), {}),
    ("Tell me in the comments.", I("crumb-feast", (.5, .5), 1.0, tz=1.25), {"captions": False, "overlays": [RM("ending", 0.1)], "sfx": [{"name": "sparkle", "at": 0.2}]}),
]

CHAPTERS = [CH1, CH2, CH3, CH4, CH5, CH6, CH7, CH8]

# Field-notebook transition grammar: a water-drop ripple into every hour card and onto data cards, cuts / whips / blur
# pulls / zooms inside (no burn, no wave: those were the last two videos).
TRANS_SFX = {"whip": "swoosh", "zoom": "sweep", "flash": "whoosh", "glitch": "glitch", "dip": "tunnel",
             "blur": "swoosh", "ripple": "pop"}


def kind(v):
    return "img" if "img" in v else "video" if "video" in v and not v["video"].startswith("motion/") else "mg"


def auto(shots):
    out, prev, n = [], None, 0
    for sh in shots:
        sh = dict(sh)
        k = kind(sh["v"])
        if sh.pop("chapter", False):
            sh.setdefault("in", "ripple")
            sh.setdefault("pause_before", 0.3)
            sh["captions"] = False
            sh["sfx"] = [{"name": "tick", "at": 0.35 + 0.12 * k, "gain": 0.55} for k in range(6)] + \
                        [{"name": "impact", "at": 0.55, "gain": 0.6}] + sh.get("sfx", [])
        if "in" not in sh and prev:
            n += 1
            sh["in"] = ("ripple" if prev != "mg" else "cut") if k == "mg" else \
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
    for i in range(1, 10):
        w = HERE / "chapters" / f"take{i}.wav"
        out += [f"chapters/take{i}.wav"] if w.exists() else [f"chapters/take{i}{h}.wav" for h in "ab"]
    assert all((HERE / a).exists() for a in out), [a for a in out if not (HERE / a).exists()]
    return out


def fit_clips(shots):
    """Using the last render's timing (timeline.json, same shot count), move each stock clip's start so the shot ends
    before the clip does, and slow the clip down slightly if it is still too short (a looping clip jumps back to frame 0)."""
    import subprocess
    tl_path = HERE / "../output/ant-full_work/timeline.json"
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
            sh.setdefault("grade", "macro")   # grades are sticky: warm macro by day, "night" grade set on the night shots
            m = sh.pop("music", None)
            if m:
                cue = {"shot": len(shots), "music": TRACKS[m][0], "volume": TRACKS[m][2]}
                if m not in used:
                    cue["start"] = TRACKS[m][1]
                    used.add(m)
                cues.append(cue)
            shots.append(sh)
    fit_clips(shots)
    spec = {"out": "../output/ant-full.mp4", "audio": takes(), "take_gap": 0.4, "speed": 1.0,
            "music_cues": cues, "music_volume": 0.36, "fade_out": 2.5, "progress": True,
            "look": {"captions": "tape", "accent": LIME, "grade": "macro"}, "shots": shots}
    (HERE / "video.json").write_text(json.dumps(spec, indent=1, ensure_ascii=False))
    n_img = sum(1 for s in shots if kind(s["v"]) == "img")
    n_vid = sum(1 for s in shots if kind(s["v"]) == "video")
    n_ov = sum(1 for s in shots for o in s.get("overlays", []) if o["mg"] == "clip")
    print(f"{len(shots)} shots: {n_img} AI images, {n_vid} stock videos, {len(shots) - n_img - n_vid} motion-graphic shots, "
          f"{n_ov} Remotion overlays; {len(cues)} music cues")


if __name__ == "__main__":
    main()
