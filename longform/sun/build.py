"""Build video.json for "What if the Sun disappeared for 24 hours?" (~11 min). Alternate look: box captions, letterbox,
mission-clock HUD, sticky colour grade, iris/slide/leak/blur transitions (see make_long.py "look").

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
    lines = [[l, "white"] if isinstance(l, str) else [l[0], ORANGE if l[1] == "orange" else l[1]] for l in lines]
    return {"mg": "kinetic", "lines": lines, "times": times or [0.0] * len(lines), "size": size, **kw}


def _K_old(*lines, times=None, size=150, **kw):
    lines = [[l, "white"] if isinstance(l, str) else list(l) for l in lines]
    return {"mg": "kinetic", "lines": lines, "times": times or [0.0] * len(lines), "size": size, **kw}


def KO(*lines, times=None, size=130, dy=-60):   # kinetic words as an overlay on footage
    lines = [[l, "white"] if isinstance(l, str) else [l[0], ORANGE if l[1] == "orange" else l[1]] for l in lines]
    return {"mg": "kinetic", "lines": lines, "times": times or [0.0] * len(lines), "size": size, "dy": dy, "at": 0.0}


ORANGE = [255, 122, 26]


def TAG(text, at=0.0):
    return {"mg": "tag", "text": text, "at": at, "pos": [0.70, 0.13]}


# name: (file, first start, volume that levels it to ~ -15 LUFS)
TRACKS = {"intrigue": ("../../reels/audio/music/echoes.mp3", 162.865, 1.0),
          "punchy": ("../../reels/audio/music/trapanomics.mp3", 0.0, 0.56),
          "tense": ("../../reels/audio/music/out-of-this-world.mp3", 117.26, 1.0),
          "sad": ("../../reels/audio/music/silent-descent.mp3", 0.0, 0.62),
          "confident": ("../../reels/audio/music/unforgiven.mp3", 13.63, 1.0),
          "warm": ("../../reels/audio/music/fifth-of-february.mp3", 1.6, 1.15)}




CH1 = [
    ("It's twelve o'clock, midday.", V("sunny-sky", 1.0, 1.1, drift=0.1), {"punch": True, "hud": "12:00 · SUN: ON", "grade": "warm",
     "sfx": ["hook", {"name": "tick", "at": 0.3}]}),
    ("The sky is blue.", I("city-noon", (.5, .5), 1.1, tz=1.4), {"in": "blur"}),
    ("The sun is shining.", I("sun-noon", (.5, .4), 1.0, tz=1.25), {"sfx": [{"name": "sparkle", "at": "@shining"}]}),
    ("And then, without a sound, it's gone.", I("sun-gone", (.5, .4), 1.0, tz=1.35), {"music_fx": "muffle", "hud": "12:00 · SUN: GONE",
     "sfx": [{"name": "glitch-hit", "at": "@gone", "gain": 0.6}, {"name": "bass", "at": "@gone"}]}),
    ("Not behind a cloud.", V("sunny-sky", 6.0, 1.2), {"in": "cut"}),
    ("Not eclipsed.", I("eclipse", (.5, .5), 1.0, tz=1.3), {"in": "cut"}),
    ("The Sun simply stops existing.", I("sun-gone", (.5, .4), 1.4, tz=1.8), {"in": "cut", "voice_fx": {"at": "@existing", "fx": "echo"}}),
    ("The biggest object in our solar system,", I("sun-space", (.5, .5), 1.0, tz=1.2), {}),
    ("a ball of fire more than a hundred times wider than Earth,", I("sun-earth-scale", (.5, .5), 1.0, to=(.7, .5), tz=1.4),
     {"overlays": [KO(("100×", "orange"), "WIDER THAN EARTH", times=["@hundred", "@wider"], size=120)], "captions": False}),
    ("just blinks out.", I("sun-space", (.5, .5), 1.4, tz=1.6), {"in": "cut", "fx": [{"name": "light_off", "at": "@blinks"}], "sfx": [{"name": "switch", "at": "@blinks"}]}),
    ("But here's the strangest part.", I("city-noon", (.5, .5), 1.15, tz=1.45), {"in": "leak"}),
    ("For the next eight minutes, nobody on Earth will notice.", V("lunch", 1.0, 1.1), {}),
    ("Not a single person.", V("kids", 1.0, 1.15), {"in": "cut"}),
    ("Because the light hitting your face right now left the Sun about eight minutes ago.", HF("lightgone"), {"in": "iris", "captions": False}),
    ("And that light is still on its way.", HF("lightgone", 3.0), {"in": "cut"}),
    ("So for eight minutes and twenty seconds, the world carries on.", I("city-noon", (.5, .5), 1.15, tz=1.45), {"in": "slide"}),
    ("People eat lunch.", V("lunch", 5.0, 1.2), {"in": "cut"}),
    ("Kids play outside.", V("kids", 6.0, 1.2), {"in": "cut"}),
    ("Planes land.", V("plane-land", 1.0, 1.15), {"in": "cut"}),
    ("And the Sun keeps shining in the sky, even though it isn't there anymore.", I("ghost-sun", (.5, .45), 1.0, tz=1.35), {"in": "blur", "music": "tense"}),
    ("Today, we're going to switch off the Sun for exactly twenty four hours.", I("switch", (.5, .5), 1.0, tz=1.4),
     {"captions": False, "overlays": [RM("title", 0.0)], "sfx": [{"name": "switch", "at": "@switch"}, {"name": "boom", "at": "@hours", "gain": 0.5}]}),
    ("One full day without the star that keeps every living thing on this planet alive.", I("earth-day", (.5, .5), 1.0, tz=1.25), {}),
    ("No sunrise. No sunset.", I("no-sunrise", (.5, .5), 1.0, tz=1.3),
     {"overlays": [KO(("NO SUNRISE.", "white"), ("NO SUNSET.", "orange"), times=["@sunrise", "@sunset"], size=120)], "captions": False}),
    ("Just one long night that nobody planned for.", I("long-night", (.5, .5), 1.0, tz=1.3), {"in": "leak"}),
    ("We'll watch what happens minute by minute, then hour by hour.", HF("clock-intro"), {"in": "iris", "captions": False}),
    ("The sky. The cold. The animals. The power grid.", I("collage", (.5, .5), 1.0, tz=1.25),
     {"overlays": [KO("THE SKY.", "THE COLD.", "THE ANIMALS.", ("THE GRID.", "orange"), times=["@sky", "@cold", "@animals", "@power"], size=95)], "captions": False,
      "sfx": [{"name": "tick", "at": "@sky"}, {"name": "tick", "at": "@cold"}, {"name": "tick", "at": "@animals"}, {"name": "tick", "at": "@power"}]}),
    ("And the planet itself, which is about to do something very dangerous.", I("earth-drift", (.5, .5), 1.0, tz=1.35), {"sfx": [{"name": "riser", "at": 0.3, "gain": 0.6}]}),
    ("And at the end, when the Sun comes back,", I("sunrise-return", (.5, .6), 1.0, tz=1.2), {"in": "leak", "music": "intrigue"}),
    ("we'll find out if twenty four hours was enough to change our world forever.", I("earth-day", (.5, .5), 1.3, tz=1.7), {}),
]

CH2 = [
    ("Plus eight minutes and twenty seconds.", HF("c1"), {"chapter": True, "music": "tense", "hud": "T+ 00:08:20", "grade": "cold"}),
    ("The last sunlight reaches Earth.", I("last-light", (.5, .5), 1.0, tz=1.25), {}),
    ("And on the daytime side of the planet, the sky goes black.", I("earth-split", (.5, .5), 1.0, tz=1.3), {}),
    ("Instantly.", I("city-black", (.5, .5), 1.3, tz=1.5), {"in": "cut", "shake": [0.0], "sfx": [{"name": "bass", "at": 0.0}], "grade": "night"}),
    ("Not a sunset. There's no orange glow, no slow fade.", V("sunny-sky", 12.0, 1.2), {"in": "glitch"}),
    ("It's like someone flicked a switch on half the world.", I("switch", (.5, .5), 1.4, tz=1.8), {"sfx": [{"name": "switch", "at": "@flicked"}], "shake": ["@switch"]}),
    ("Billions of people look up at the same moment.", I("crowd-up", (.5, .5), 1.1, tz=1.4), {}),
    ("The blue sky is gone.", I("city-black", (.5, .3), 1.2, tz=1.4), {"in": "cut"}),
    ("In its place, there are stars.", V("stars", 1.0, 1.15), {"in": "blur", "sfx": [{"name": "sparkle", "at": "@stars"}]}),
    ("At midday.", I("noon-stars", (.5, .5), 1.0, tz=1.35), {"in": "cut", "overlays": [TAG("12:08 PM")]}),
    ("On the other side of the planet, where it was already night, people are asleep.", V("sleeping", 1.0, 1.15), {"in": "slide"}),
    ("They won't find out until they wake up, and the morning never comes.", I("alarm-dark", (.5, .5), 1.0, tz=1.3), {}),
    ("And something else is missing. The Moon.", V("moon", 1.0, 1.15), {"in": "iris", "music_fx": "muffle"}),
    ("The Moon doesn't make its own light. It only reflects the Sun.", I("moon-lit", (.5, .5), 1.0, tz=1.3), {}),
    ("So about a second after the sunlight stops arriving, the Moon goes dark too.", I("moon-dark", (.5, .5), 1.0, tz=1.35),
     {"sfx": [{"name": "switch", "at": "@dark"}]}),
    ("It's still there, but you can't see it anymore.", I("moon-dark", (.5, .5), 1.6, tz=1.9), {"in": "cut"}),
    ("At the very same moment, Earth feels something it has never felt before.", I("earth-drift", (.5, .5), 1.0, tz=1.3), {"in": "leak", "sfx": [{"name": "riser", "at": 0.5, "gain": 0.5}]}),
    ("Gravity also travels at the speed of light.", K("GRAVITY TRAVELS AT", ("THE SPEED OF LIGHT", "orange"), times=[0.0, "@speed"], size=120), {"sfx": [{"name": "bass", "at": "@speed"}]}),
    ("So the Sun's pull disappears at exactly the same time as its light.", HF("orbit1"), {"in": "iris", "captions": False}),
    ("And without that pull, Earth stops curving around in its orbit.", HF("orbit1", 1.2), {"in": "cut", "captions": False}),
    ("It flies off in a straight line, at around thirty kilometres every second.", HF("orbit1", 3.0), {"in": "cut", "captions": False,
     "overlays": [TAG("30 KM / SECOND")]}),
    ("That's fast enough to go from London to New York in about three minutes.", I("london-ny", (.5, .5), 1.0, to=(.7, .5), tz=1.3),
     {"overlays": [KO("LONDON → NEW YORK", ("~3 MINUTES", "orange"), times=["@London", "@three"], size=110)], "captions": False, "sfx": [{"name": "whoosh2", "at": "@London"}]}),
    ("Nobody on the ground can feel it.", I("crowd-up", (.5, .5), 1.2, tz=1.5), {}),
    ("But right now, our whole planet is drifting out into the dark.", I("earth-drift", (.5, .5), 1.4, to=(.6, .45), tz=1.8), {"voice_fx": {"at": "@dark", "fx": "echo"}}),
    ("And the Moon? It keeps orbiting the Earth, held by our gravity, and comes along for the ride.", I("earth-moon-drift", (.5, .5), 1.0, tz=1.3), {}),
]

CH3 = [
    ("Plus one hour.", HF("c2"), {"chapter": True, "music": "punchy", "hud": "T+ 01:00:00"}),
    ("Panic spreads faster than the darkness.", V("traffic-night", 1.0, 1.1), {}),
    ("Phones explode with messages.", V("phone", 1.0, 1.2), {"in": "cut", "sfx": [{"name": "pop", "at": 0.2}, {"name": "pop", "at": 0.45}, {"name": "pop", "at": 0.7}]}),
    ("News channels go live.", V("news", 1.0, 1.15), {"in": "cut", "overlays": [TAG("● LIVE")]}),
    ("Scientists are pulled out of meetings and rushed in front of cameras.", I("scientist-tv", (.5, .5), 1.0, tz=1.3), {}),
    ("And for once, the scientists have a simple answer.", I("scientist-tv", (.5, .45), 1.4, tz=1.7), {"in": "cut"}),
    ("The Sun didn't explode.", K("THE SUN", ("DIDN'T EXPLODE", "orange"), times=[0.0, "@explode"], size=150), {"sfx": [{"name": "impact", "at": "@explode", "gain": 0.6}]}),
    ("If it had, there would have been a blinding flash.", I("flash", (.5, .5), 1.0, tz=1.3), {"in": "flash"}),
    ("Instead, it just vanished. And nobody knows why.", I("sun-gone", (.5, .4), 1.2, tz=1.6), {"in": "glitch", "sfx": [{"name": "bass", "at": "@nobody"}]}),
    ("Roads are jammed with people trying to get home.", V("traffic-night", 6.0, 1.15), {}),
    ("Streetlights flicker on in the middle of the afternoon.", V("streetlights", 1.0, 1.15), {"overlays": [TAG("1:08 PM")], "sfx": [{"name": "zap", "at": "@flicker"}]}),
    ("Shops and offices close.", I("shops-close", (.5, .5), 1.0, tz=1.25), {}),
    ("Airports keep working, because planes don't need the Sun to fly.", V("airport-night", 1.0, 1.1), {}),
    ("But every pilot in the sky is now flying through a night that was never on the schedule.", I("cockpit-night", (.5, .5), 1.0, tz=1.3), {}),
    ("But the strangest sight is in the sky.", V("stars", 8.0, 1.15), {"in": "blur", "music": "intrigue"}),
    ("Look up and you'll see the Milky Way, at lunchtime,", V("milkyway", 1.0, 1.1, drift=0.12), {"sfx": [{"name": "reveal", "at": "@Milky"}]}),
    ("more clearly than most people have ever seen it.", I("milky-city", (.5, .5), 1.0, tz=1.3), {}),
    ("And the planets are disappearing one by one.", HF("planets"), {"in": "iris", "captions": False}),
    ("Venus, our closest neighbour, fades out just a few minutes after the Sun. Mars follows.", HF("planets", 1.0), {"in": "cut", "captions": False}),
    ("But Jupiter keeps shining for more than half an hour,", HF("planets", 3.0), {"in": "cut", "captions": False}),
    ("because the last sunlight it reflected is still travelling back to us.", I("jupiter", (.5, .5), 1.0, tz=1.3), {}),
    ("Saturn hangs on for more than an hour.", I("saturn", (.5, .5), 1.0, tz=1.3), {}),
    ("For a little while, the sky is a slow motion goodbye.", V("milkyway", 8.0, 1.2), {"in": "blur"}),
    ("Then those lights go out too.", I("saturn", (.5, .5), 1.5, tz=1.7), {"in": "cut", "music_fx": "muffle"}),
    ("Up in orbit, the International Space Station keeps flying around the Earth.", V("iss", 1.0, 1.1), {"in": "slide", "music": "tense"}),
    ("For now, it runs on its batteries, like it does every time it passes through Earth's shadow.", I("iss-dark", (.5, .5), 1.0, tz=1.3),
     {"overlays": [RM("iss", "@batteries-0.2")], "captions": False}),
    ("But this time, the sunrise never comes.", I("iss-dark", (.5, .5), 1.4, tz=1.7), {"in": "cut"}),
    ("Thousands of other satellites face the same problem.", V("satellite", 1.0, 1.15), {}),
    ("Most of them charge their batteries with solar panels.", I("sat-panels", (.5, .5), 1.0, tz=1.3), {}),
    ("GPS, weather satellites, the ones that carry your TV signal.", I("sat-panels", (.5, .5), 1.4, tz=1.6),
     {"in": "cut", "overlays": [KO("GPS.", "WEATHER.", ("TV.", "orange"), times=["@GPS", "@weather", "@TV"], size=120)], "captions": False}),
    ("Their batteries are now the only thing keeping them alive.", I("battery-low", (.5, .5), 1.0, tz=1.35), {"sfx": [{"name": "wrong", "at": "@alive", "gain": 0.4}]}),
    ("On the ground, solar farms are dead.", V("solar", 1.0, 1.15), {}),
    ("Every solar panel that was making electricity has just dropped to zero.", I("solar-dark", (.5, .5), 1.0, tz=1.3),
     {"overlays": [RM("zero", "@zero-0.2")], "captions": False}),
    ("In countries that rely heavily on solar power, the grid has to replace that electricity fast, with gas, hydro and nuclear.", V("powerplant", 1.0, 1.1), {}),
    ("Engineers are scrambling.", V("control", 1.0, 1.15), {}),
    ("A few places get blackouts.", I("blackout", (.5, .5), 1.0, tz=1.3), {"in": "cut", "fx": [{"name": "light_off", "at": "@blackouts"}], "sfx": [{"name": "switch", "at": "@blackouts"}]}),
]

CH4 = [
    ("Plus three hours.", HF("c3"), {"chapter": True, "music": "intrigue", "hud": "T+ 03:00:00"}),
    ("Now nature starts reacting.", V("birds", 1.0, 1.1), {}),
    ("We actually know what animals do when the Sun disappears,", I("eclipse-crowd", (.5, .5), 1.0, tz=1.25), {}),
    ("because it happens for a few minutes during every total solar eclipse.", I("eclipse", (.5, .5), 1.2, tz=1.5), {"in": "iris"}),
    ("Birds go quiet and fly back to their nests.", V("birds", 6.0, 1.15), {}),
    ("Bees return to their hives.", V("bees", 1.0, 1.15), {"in": "cut"}),
    ("Cows walk back to the barn.", V("cows", 1.0, 1.15), {"in": "cut"}),
    ("Crickets start chirping, as if it's evening.", I("cricket", (.5, .5), 1.0, tz=1.4), {"in": "cut"}),
    ("Today, they get the longest night they have ever seen. And they're confused.", I("owl-noon", (.5, .5), 1.0, tz=1.3), {}),
    ("Humans are confused too.", I("crowd-up", (.5, .5), 1.2, tz=1.5), {"in": "slide"}),
    ("Our bodies run on an internal clock, and sunlight is what keeps that clock on time.", I("body-clock", (.5, .5), 1.0, tz=1.3), {}),
    ("In the dark, our brains start releasing more of the sleep hormone, melatonin.", I("melatonin", (.5, .5), 1.0, tz=1.3), {"overlays": [TAG("MELATONIN ↑")]}),
    ("Millions of people feel strangely tired in the middle of the afternoon, even though they're terrified.", I("tired-office", (.5, .5), 1.0, tz=1.3), {}),
    ("Dogs and cats look out of the window, waiting for the light to come back.", I("dog-window", (.5, .5), 1.15, tz=1.45), {"music": "warm"}),
    ("Flowers that open in the sunlight close up.", V("flowers", 1.0, 1.15), {"in": "blur"}),
    ("And all around the world, plants stop doing the one thing that powers almost all life on Earth.", V("leaves", 1.0, 1.15), {}),
    ("Photosynthesis.", K(("PHOTOSYNTHESIS", "orange"), size=170), {"sfx": [{"name": "reveal", "at": 0.0}]}),
    ("Without sunlight, plants can't turn carbon dioxide and water into sugar.", I("leaf-macro", (.5, .5), 1.0, tz=1.35),
     {"overlays": [KO("CO₂ + WATER", ("× NO LIGHT", "orange"), times=["@carbon", "@sugar"], size=100)], "captions": False}),
    ("They stop growing, and start living on their reserves.", I("leaf-macro", (.5, .5), 1.4, tz=1.7), {"in": "cut"}),
    ("For a single day, most of them will be fine.", I("forest-night", (.5, .5), 1.0, tz=1.25), {}),
    ("But for the first time in history, every leaf on Earth is waiting.", I("forest-night", (.5, .4), 1.4, to=(.5, .3), tz=1.8), {"voice_fx": {"at": "@waiting", "fx": "echo"}}),
    ("Out in the ocean, it gets even stranger.", V("ocean-under", 1.0, 1.1), {"in": "iris", "music": "intrigue"}),
    ("Every night, the biggest migration on our planet happens.", I("migration", (.5, .5), 1.0, tz=1.3), {"overlays": [TAG("THE BIGGEST MIGRATION ON EARTH")]}),
    ("Billions of tiny animals swim up from the deep to feed at the surface in the dark.", V("plankton", 1.0, 1.15), {}),
    ("Today, the signal comes hours early.", V("jellyfish", 1.0, 1.15), {}),
    ("And they start their journey in the middle of the day.", I("migration", (.5, .4), 1.4, to=(.5, .25), tz=1.7), {"in": "cut"}),
    ("But some life on Earth doesn't care at all.", V("ocean-under", 8.0, 1.2), {"in": "slide"}),
    ("Deep at the bottom of the ocean, around hot volcanic vents,", I("vents", (.5, .5), 1.0, tz=1.3), {}),
    ("there are worms, crabs and bacteria that have never seen sunlight.", I("vent-worms", (.5, .5), 1.0, tz=1.35), {}),
    ("They live on chemical energy from inside the Earth.", I("vents", (.5, .6), 1.4, tz=1.7), {"in": "cut"}),
    ("For them, today is just another day.", I("vent-worms", (.5, .5), 1.5, tz=1.8), {"in": "cut", "sfx": [{"name": "pop", "at": "@another"}]}),
    ("Meanwhile, the temperature has started to fall.", HF("thermo1"), {"in": "iris", "captions": False, "sfx": [{"name": "riser", "at": 0.4, "gain": 0.5}]}),
]

CH5 = [
    ("Plus twelve hours.", HF("c4"), {"chapter": True, "music": "tense", "hud": "T+ 12:00:00"}),
    ("It's midnight again.", I("midnight-city", (.5, .5), 1.0, tz=1.2), {}),
    ("Except it never stopped being night.", I("midnight-city", (.5, .5), 1.4, tz=1.6), {"in": "cut"}),
    ("On land, the cold is getting serious.", V("frost", 1.0, 1.15), {}),
    ("Normally, the ground cools down after sunset and warms up again the next morning.", I("ground-cool", (.5, .5), 1.0, tz=1.25), {}),
    ("Today, there is no next morning.", K("TODAY, THERE IS", ("NO NEXT MORNING", "orange"), times=[0.0, "@no"], size=140), {"sfx": [{"name": "bass", "at": "@no"}]}),
    ("Deserts lose their heat the fastest.", V("desert", 1.0, 1.1), {}),
    ("Dry air can't hold warmth, so places that were baking hot at lunchtime are now close to freezing.", HF("thermo2"), {"in": "iris", "captions": False}),
    ("In cities, people pull out winter coats in the middle of summer.", V("coat", 1.0, 1.15), {}),
    ("Heating systems switch on all at once, and the power grid groans under the demand.", I("grid-strain", (.5, .5), 1.0, tz=1.3), {"sfx": [{"name": "zap", "at": "@groans"}], "shake": ["@groans"]}),
    ("In many places, thick fog rolls in, as warm, damp air cools down fast.", V("fog", 1.0, 1.1), {"in": "blur"}),
    ("Roads freeze.", I("frozen-road", (.5, .5), 1.0, tz=1.3), {"in": "cut"}),
    ("Pipes start to crack in the coldest towns.", I("pipe-crack", (.5, .5), 1.0, tz=1.4), {"in": "cut", "sfx": [{"name": "glass", "at": "@crack", "gain": 0.5}]}),
    ("Farmers rush to protect their crops and animals.", I("farmer-night", (.5, .5), 1.0, tz=1.25), {}),
    ("Greenhouses switch on every heater they have.", V("greenhouse", 1.0, 1.15), {}),
    ("But the planet has a giant hot water bottle. The oceans.", V("waves", 1.0, 1.1), {"in": "leak", "music": "intrigue", "sfx": [{"name": "reveal", "at": "@oceans"}]}),
    ("Water stores huge amounts of heat.", V("waves", 6.0, 1.2), {"in": "cut"}),
    ("So even with no Sun at all, the seas cool down very slowly.", I("ocean-night", (.5, .5), 1.0, tz=1.3), {}),
    ("Coastal towns stay much warmer than places far inland.", I("coast-town", (.5, .5), 1.0, tz=1.25), {}),
    ("The ground under your feet helps too.", V("lava", 1.0, 1.15), {"in": "slide"}),
    ("Earth's interior is still hot from when the planet formed, and a little of that heat leaks up to the surface.", I("earth-core", (.5, .5), 1.0, tz=1.35), {}),
    ("It's nowhere near enough to replace the Sun, but it means the planet cools down slower than you might think.", I("earth-core", (.5, .5), 1.4, tz=1.7), {"in": "cut"}),
    ("That's why, in one day, Earth is not going to freeze solid.", I("frozen-earth", (.5, .5), 1.0, tz=1.2), {}),
    ("The real deep freeze would take weeks.", I("frozen-earth", (.5, .5), 1.3, tz=1.5), {"in": "cut"}),
    ("Within about a week, the average surface temperature could fall below zero degrees Celsius.", HF("thermo3"), {"in": "iris", "captions": False}),
    ("Within a year, it could reach around minus seventy.", HF("thermo4"), {"in": "cut", "captions": False}),
    ("But we only have twenty four hours. And there's another thing ticking.", V("clock", 1.0, 1.15) if False else I("ticking", (.5, .5), 1.0, tz=1.3),
     {"music": "tense", "sfx": [{"name": "tick", "at": 0.3}, {"name": "tick", "at": 0.8}, {"name": "tick", "at": "@ticking"}]}),
    ("Remember that Earth is flying through space in a straight line.", HF("orbit2"), {"in": "iris", "captions": False}),
    ("By now, it has travelled more than a million kilometres away from its old path.", HF("orbit2", 2.5), {"in": "cut", "captions": False}),
    ("The question everyone is asking is simple.", I("earth-drift", (.5, .5), 1.2, tz=1.5), {}),
    ("If the Sun comes back, will we still be in the right place?", I("earth-drift", (.5, .5), 1.5, to=(.6, .45), tz=1.9), {"in": "cut"}),
    ("Or have we drifted too far to ever get home?", I("earth-alone", (.5, .5), 1.0, tz=1.4), {"music_fx": "muffle", "voice_fx": {"at": "@home", "fx": "echo"}}),
]

CH6 = [
    ("Plus twenty four hours.", HF("c5"), {"chapter": True, "music": "intrigue", "hud": "T+ 24:00:00"}),
    ("Exactly one day after it vanished, the Sun reappears.", I("sun-return", (.5, .5), 1.0, tz=1.3), {"sfx": [{"name": "reveal", "at": "@reappears"}]}),
    ("Out of nowhere. Just as quietly as it left.", I("sun-space", (.5, .5), 1.2, tz=1.5), {"in": "leak"}),
    ("But on Earth, nobody can see it yet.", I("midnight-city", (.5, .5), 1.3, tz=1.5), {}),
    ("Once again, the light needs about eight minutes to reach us. And the gravity arrives with it.", HF("lightback"), {"in": "iris", "captions": False}),
    ("So humanity waits, in the dark, for eight of the longest minutes in history.", I("crowd-up", (.5, .5), 1.2, tz=1.5), {"hud": "T+ 24:04:00"}),
    ("Telescopes all over the world are pointed at the same empty spot in the sky.", V("telescope", 1.0, 1.15), {}),
    ("Every clock is counting down.", I("ticking", (.5, .5), 1.5, tz=1.8), {"in": "cut", "sfx": [{"name": "tick", "at": 0.1}, {"name": "tick", "at": 0.5}, {"name": "tick", "at": 0.9}]}),
    ("Then, on the side of the planet facing the Sun,", V("sunrise", 1.0, 1.1), {"in": "flash", "music": "warm", "hud": "T+ 24:08:20 · SUN: ON", "grade": "warm"}),
    ("the sky turns blue.", V("sunny-sky", 3.0, 1.1), {"in": "cut", "sfx": [{"name": "boom", "at": "@blue", "gain": 0.5}]}),
    ("Not with a slow sunrise. All at once.", V("sunny-sky", 18.0, 1.15), {"in": "leak"}),
    ("People cry. They cheer.", I("cheer", (.5, .5), 1.15, tz=1.45), {}),
    ("They stand in the streets with their faces turned up to the light.", I("faces-light", (.5, .5), 1.0, tz=1.3), {}),
    ("And the Earth? Here's the good news.", I("earth-day", (.5, .5), 1.0, tz=1.2), {}),
    ("In twenty four hours, Earth drifted around two and a half million kilometres along a straight line.", HF("orbit3"), {"in": "iris", "captions": False}),
    ("That sounds huge. But our orbit is about nine hundred and forty million kilometres long.", HF("orbit3", 1.5), {"in": "cut", "captions": False,
     "overlays": [KO(("940,000,000 KM", "orange"), "ONE ORBIT", times=["@nine", "@long"], size=64, dy=395)]}),
    ("So when the Sun's gravity grabs us again, Earth simply settles into a slightly different orbit.", HF("orbit3", 2.5), {"in": "cut", "captions": False}),
    ("Our year might change by a tiny amount. Most people would never notice.", I("calendar", (.5, .5), 1.0, tz=1.3), {}),
    ("Plants switch photosynthesis back on.", V("leaves", 8.0, 1.15), {}),
    ("Birds start singing as if it's a brand new morning.", V("birds", 10.0, 1.15), {}),
    ("Satellites wake up as their panels see the light again.", I("sat-panels", (.5, .5), 1.2, tz=1.5), {}),
    ("And the temperature starts to climb.", HF("thermo5"), {"in": "cut", "captions": False}),
    ("And on the night side of the planet, people stare at the horizon,", I("horizon-wait", (.5, .5), 1.0, tz=1.25), {}),
    ("waiting for a sunrise that's coming for real this time.", V("sunrise", 8.0, 1.2), {"in": "blur"}),
    ("In one day, the Sun's disappearance would have caused chaos, fear and a lot of cold.", I("collage", (.5, .5), 1.3, tz=1.5), {"music": "sad"}),
    ("But we would survive it.", I("faces-light", (.5, .5), 1.4, tz=1.6), {"in": "cut"}),
    ("Some crops would be damaged by frost.", V("frost", 6.0, 1.2), {}),
    ("Some power grids would need days to recover.", V("control", 6.0, 1.15), {}),
    ("And scientists would spend the rest of their lives trying to explain where the Sun went for twenty four hours.", I("scientist-board", (.5, .5), 1.0, tz=1.3), {}),
    ("Because the scariest thing about a day without the Sun isn't the dark.", I("long-night", (.5, .5), 1.3, tz=1.5), {"in": "leak"}),
    ("It's realising how completely we depend on a star that's one hundred and fifty million kilometres away.", I("sun-earth-scale", (.5, .5), 1.2, tz=1.5),
     {"overlays": [TAG("150,000,000 KM")]}),
    ("Eight minutes and twenty seconds.", K(("8 MIN 20 S", "orange"), size=220), {"sfx": [{"name": "bass", "at": 0.0}]}),
    ("That's how far we are from losing everything, at every moment of every day.", I("earth-day", (.5, .5), 1.3, tz=1.7), {}),
    ("So next time you step outside into the sunshine, look up for just a second.", V("sunny-sky", 24.0, 1.15), {}),
    ("And say thank you.", I("sun-noon", (.5, .4), 1.3, tz=1.6), {"captions": False, "overlays": [RM("ending", 0.0)], "sfx": [{"name": "sparkle", "at": 0.1}]}),
]

CHAPTERS = [CH1, CH2, CH3, CH4, CH5, CH6]

# Alternate transition grammar for this video: iris / slide / leak / blur carry most cuts, whip is rare.
TRANS_SFX = {"whip": "swoosh", "zoom": "sweep", "flash": "whoosh", "glitch": "glitch", "dip": "tunnel",
             "iris": "swoosh-fast", "slide": "sweep", "leak": "whoosh2", "blur": "swoosh"}


def kind(v):
    return "img" if "img" in v else "video" if "video" in v and not v["video"].startswith("motion/") else "mg"


def auto(shots):
    out, prev, n = [], None, 0
    for sh in shots:
        sh = dict(sh)
        k = kind(sh["v"])
        if sh.pop("chapter", False):
            sh.setdefault("in", "iris")
            sh.setdefault("pause_before", 0.35)
            sh["captions"] = False
            sh["sfx"] = [{"name": "trailer", "at": 0.0, "gain": 0.6}, {"name": "tick", "at": 0.45}, {"name": "bass", "at": 1.15, "gain": 0.7}] + sh.get("sfx", [])
        if "in" not in sh and prev:
            n += 1
            sh["in"] = ("cut" if prev != "mg" else "blur") if k == "mg" else \
                ["slide", "cut", "blur", "cut"][n % 4] if prev == "mg" else \
                ["cut", "blur", "cut", "slide", "cut", "zoom", "cut", "leak"][n % 8]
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
    return out


def main():
    shots, cues, used = [], [{"shot": 0, "music": TRACKS["confident"][0], "start": TRACKS["confident"][1], "volume": TRACKS["confident"][2]}], {"confident"}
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
    spec = {"out": "../output/sun-full.mp4", "audio": takes(), "take_gap": 0.4, "speed": 1.06,
            "music_cues": cues, "music_volume": 0.36, "fade_out": 2.5, "progress": True,
            "look": {"captions": "box", "bars": 0.075, "accent": ORANGE}, "shots": shots}
    (HERE / "video.json").write_text(json.dumps(spec, indent=1, ensure_ascii=False))
    n_img = sum(1 for s in shots if kind(s["v"]) == "img")
    n_vid = sum(1 for s in shots if kind(s["v"]) == "video")
    n_ov = sum(1 for s in shots for o in s.get("overlays", []) if o["mg"] == "clip")
    print(f"{len(shots)} shots: {n_img} AI images, {n_vid} stock videos, {len(shots) - n_img - n_vid} motion-graphic shots, "
          f"{n_ov} Remotion overlays; {len(cues)} music cues")


if __name__ == "__main__":
    main()
