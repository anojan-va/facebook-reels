"""Build video.json for "Could You Survive a Night Alone on the Moon?" (~12 min).
A choose-your-path challenge: six decisions, each opened by a mission "decision" card and closed by a pause-and-pick
countdown card (the edit really pauses: the voice holds for the countdown). Wrong answers are played out, then rewound.
Lunar look: "hud" captions (mono helmet-readout caps, NASA-orange active word in corner brackets), warm "apollo" film
grade, "flare" lens-flare transitions into every card, telemetry readout cards, real NASA Apollo / LRO footage,
real suit-alarm / radio-static / vacuum-hiss sound, near-silent space beds.
Usage: python3 build.py  ->  video.json
"""
import json
import re
from pathlib import Path

HERE = Path(__file__).parent
ORANGE = [255, 140, 40]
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
          "sad": ("../../reels/audio/music/silent-descent.mp3", 0.0, 0.62),
          "confident": ("../../reels/audio/music/unforgiven.mp3", 13.63, 1.0),
          "warm": ("../../reels/audio/music/fifth-of-february.mp3", 1.6, 1.15)}
OPEN = "sad"   # a slow lonely sunset; lightning opened on tense, ocean on silent-descent at the start (this enters mid-way)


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


ALARM = lambda at, g=0.45: {"name": "suit-alarm", "at": at, "gain": g}
STATIC = lambda at, g=0.4: {"name": "radio-static", "at": at, "gain": g}

CH1 = [
    ("The Sun is going down on the Moon.", I("sunset-lander", (.5, .5), 1.0, tz=1.2), {"punch": True}),
    ("Slowly.", V("moon-turn", 0.5, 1.05), {"in": "cut"}),
    ("Painfully slowly.", I("long-shadows", (.5, .55), 1.15, tz=1.3), {"in": "cut"}),
    ("A day here lasts about a month, so a sunset doesn't take twenty minutes.", HF("r_day"), {"captions": False, "in": "flare"}),
    ("It takes hours.", V("a14-shadow", 0.2, 1.12), {}),
    ("The shadows of every rock stretch out across the grey ground like they're trying to escape.", I("long-shadows", (.5, .6), 1.0, tz=1.3), {}),
    ("And when the Sun finally disappears, it won't come back for fourteen days.", V("scarp", 2.0, 1.08), {}),
    ("You're standing next to a small lander, in a spacesuit, on your own.", I("lone-astronaut", (.5, .5), 1.0, tz=1.3), {}),
    ("Your ride home has a problem and can't reach you until morning.", V("orion-earth", 2.0, 1.08), {}),
    ("Lunar morning.", V("a11-horizon", 2.0, 1.15), {"in": "cut"}),
    ("Two weeks from now.", K("TWO WEEKS", ("FROM NOW.", "accent"), times=[0.0, "@from"]), {"sfx": [{"name": "bass", "at": "@from"}]}),
    ("Nobody has ever done this.", V("a11-lander", 1.0, 1.12), {}),
    ("Every Apollo crew landed just after sunrise and left long before dark.", V("a15-rover", 0.5, 1.1), {}),
    ("The longest anyone has stayed on the Moon is about three days.", HF("r_apollo"), {"captions": False}),
    ("You're going to try for fourteen.", I("sunset-lander", (.45, .5), 1.3, tz=1.5), {"captions": False, "overlays": [RM("title", 0.05)],
                                                                                    "sfx": [{"name": "impact", "at": 0.1, "gain": 0.6}]}),
    ("So here's how this works.", V("a14-walk", 0.5, 1.1), {}),
    ("I'm going to give you six decisions.", K("SIX", ("DECISIONS", "accent"), times=[0.0, "@decisions"], size=170), {}),
    ("Before each one, pause the video, pick your answer, and then see if you're still alive.", V("a15-walk2", 0.3, 1.12), {}),
    ("Be honest.", V("dust-astro", 0.2, 1.1), {"in": "cut"}),
    ("No changing your mind after.", V("hl-astro", 0.2, 1.1), {}),
    ("Ready?", I("lone-astronaut", (.45, .4), 1.5, tz=1.6), {"in": "cut", **MUFFLE}),
    ("Your first problem is already beeping.", I("airlock", (.4, .5), 1.1, tz=1.35), {"sfx": [ALARM("@beeping")]}),
]

CH2 = [
    ("The alarm in your helmet is your oxygen.", HF("d1"), CHAP({"music": "tense", "sfx": [ALARM(0.2, 0.35)]})),
    ("The main tank in your suit has a fault, and your backup bottle is sitting on the lander's ladder, about ten metres away.",
     I("ladder-bottle", (.5, .5), 1.0, tz=1.3), {}),
    ("You've got two options.", V("a11-flag", 2.0, 1.12), {}),
    ("Option A.", OPT("A", "THE AIRLOCK"), {"in": "cut"}),
    ("The airlock door is right here.", I("airlock", (.6, .5), 1.0, tz=1.25), {}),
    ("Pop inside, get out of the suit, grab a fresh helmet and a new tank, then suit up again.", I("cabin-dust", (.5, .5), 1.0, tz=1.3), {}),
    ("That takes about twenty minutes, and the alarm is getting louder.", I("airlock", (.35, .4), 1.45, tz=1.65),
     {"sfx": [{"name": "beep-rise", "at": "@louder", "gain": 0.45}]}),
    ("Option B.", OPT("B", "RUN FOR IT"), {"in": "cut"}),
    ("The bottle is only ten metres away.", I("ladder-bottle", (.6, .6), 1.4, tz=1.6), {}),
    ("Take a deep breath, unclip your helmet, run, grab it, and get back in the airlock.", V("a14-walk", 0.5, 1.12), {}),
    ("Fifteen seconds, tops.", K("FIFTEEN SECONDS.", ("TOPS.", "accent"), times=[0.0, "@tops"]), {}),
    PICK(1),
    ("If you picked B, I'm sorry.", V("a11-horizon", 8.0, 1.12), AFTER({**DROP, "overlays": [RM("dead", "@sorry")],
                                                                     "sfx": [{"name": "wrong", "at": "@sorry", "gain": 0.6}]})),
    ("Let's talk about what just happened to you.", I("lone-astronaut", (.5, .45), 1.3, tz=1.5), {"sfx": [{"name": "rewind", "at": 0.0, "gain": 0.6}]}),
    ("First, that deep breath was the worst part.", V("a11-pan", 4.0, 1.12), {}),
    ("In a vacuum, the air in your lungs has nowhere to go but out, and it tears its way through your lung tissue on the way.",
     V("hl-astro", 0.3, 1.15, nosplit=True), {"sfx": [{"name": "vacuum-hiss", "at": "@vacuum", "gain": 0.5}]}),
    ("So, rule one, never hold your breath in space.", K("RULE ONE:", ("NEVER HOLD", "accent"), ("YOUR BREATH", "accent"), times=[0.0, "@never", "@breath"], size=140), {}),
    ("Breathe out.", K(("BREATHE OUT.", "accent"), size=170), {"in": "cut", "sfx": [{"name": "air-vacuum", "at": 0.05, "gain": 0.5}]}),
    ("Second, you've got about fifteen seconds of useful consciousness.", HF("r_vacuum"), {"captions": False, "in": "flare"}),
    ("That's not a guess.", V("a11-lander", 6.0, 1.12), {}),
    ("In nineteen sixty six, a NASA engineer called Jim LeBlanc was testing a suit in a vacuum chamber in Houston when a hose came loose.",
     I("vacuum-chamber-clean", (.5, .45), 1.25, tz=1.0), {"overlays": [RM("leblanc", "@nasa")]}),
    ("He stayed conscious for about fourteen seconds.", I("vacuum-chamber-clean", (.5, .4), 1.6, tz=1.8), {"sfx": [{"name": "heartbeat", "at": 0.1, "gain": 0.6}]}),
    ("The last thing he remembered was feeling the saliva on his tongue start to bubble,", V("a11-pan", 14.0, 1.15), {}),
    ("because without air pressure, water boils at body temperature.", K("WATER BOILS", ("AT BODY", "accent"), ("TEMPERATURE", "accent"),
                                                                       times=[0.0, "@body", "@body"], size=140), {}),
    ("They got air back into the chamber in under a minute, and he survived.", I("vacuum-chamber-clean", (.5, .5), 1.0, tz=1.15), {}),
    ("You won't.", I("lone-astronaut", (.5, .4), 1.6, tz=1.7), {"in": "cut", "sfx": [{"name": "bass", "at": 0.05}]}),
    ("You're not exploding, by the way, that's a movie thing.", V("a15-walk2", 2.0, 1.12), {}),
    ("You're just swelling, going quiet, and not making it to the ladder.", I("ladder-bottle", (.5, .5), 1.25, tz=1.0), MUFFLE),
    ("So, A. The boring answer.", I("airlock", (.5, .5), 1.0, tz=1.2), {"overlays": [RM("alive1", "@a")], "sfx": [{"name": "correct", "at": "@a", "gain": 0.6}]}),
    ("Twenty minutes of beeping, and you're alive.", V("a11-flag", 10.0, 1.12), {}),
    ("Get used to that.", V("dust-slope", 2.0, 1.12), {}),
    ("On the Moon, boring usually wins.", V("a11-horizon", 12.0, 1.1), MUFFLE),
]

CH3 = [
    ("You've got air, you've got a small pressurised rover, and the Sun is almost gone.", HF("d2"), CHAP({"music": "intrigue"})),
    ("Now the big one.", V("rad-rover", 0.2, 1.1), {}),
    ("Where do you wait out fourteen days of darkness?", V("moon-phase", 0.5, 1.05), {}),
    ("Option A.", OPT("A", "THE OPEN PLAIN"), {"in": "cut"}),
    ("Stay right here, in the open, next to the lander.", I("sunset-lander", (.5, .5), 1.1, tz=1.3), {}),
    ("You've got batteries, a heater, and a view.", V("a11-pan", 8.0, 1.1), {}),
    ("Option B.", OPT("B", "THE SOUTH POLE"), {"in": "cut"}),
    ("Drive to the south pole.", V("pole-terrain", 0.5, 1.08), {}),
    ("There's water ice in the craters down there, and water means drinking, oxygen and fuel.", I("polar-crater", (.5, .5), 1.0, tz=1.3), {}),
    ("Option C.", OPT("C", "THE PIT"), {"in": "cut"}),
    ("There's a deep hole in the ground about two days' drive away.", V("pit-zoom", 0.0, 1.05, nosplit=True), {}),
    ("A pit, where the roof of an old lava tube collapsed.", I("pit-aerial", (.5, .5), 1.0, tz=1.3), {}),
    PICK(2),
    ("Here's what you're up against.", V("moon-turn", 0.0, 1.08), AFTER()),
    ("At night, the ground on the Moon drops to around minus one hundred and seventy degrees Celsius.", HF("r_night"), {"captions": False, "in": "flare"}),
    ("There's no air to hold any warmth, so the second the Sun goes, the heat just radiates away into space.", I("frost-window-clean", (.5, .5), 1.0, tz=1.3), {}),
    ("Option A means running a heater against that for fourteen days, with batteries that have to last the whole time.",
     I("night-plain", (.4, .5), 1.3, tz=1.5), {}),
    ("Solar panels are useless.", V("solar-panels", 0.5, 1.08), {}),
    ("That's exactly what kills robot landers.", I("dead-lander", (.55, .45), 1.0, tz=1.25), {}),
    ("Plenty of them go quiet on their first night and never wake up again.", I("dead-lander", (.6, .45), 1.4, tz=1.6), MUFFLE),
    ("The Chinese rovers that do survive carry little nuclear heaters, just to stay warm enough not to crack.", V("moon-turn", 3.0, 1.12), {}),
    ("Option B sounds clever, and the ice is real.", V("pole-crater", 0.3, 1.08), {}),
    ("But those craters at the pole haven't seen sunlight in billions of years.", V("pole-terrain", 4.0, 1.1), {}),
    ("NASA's Lunar Reconnaissance Orbiter measured some of them at around minus two hundred and forty degrees.", I("polar-crater", (.5, .45), 1.0, tz=1.25, nosplit=True),
     {"overlays": [RM("lro", "@lunar")]}),
    ("That's colder than the surface of Pluto.", HF("r_pole"), {"captions": False, "in": "flare"}),
    ("You'd be parking in the coldest place we've ever measured in the Solar System.", V("pole-terrain", 3.0, 1.12), MUFFLE),
    ("Option C is the one I'd never have guessed.", V("pit-fly", 0.0, 1.12, rate=0.5, nosplit=True), {}),
    ("In twenty twenty two, scientists looked at temperature data from the shaded parts of one of these pits and found something amazing.",
     I("pit-aerial", (.5, .45), 1.0, tz=1.3), {"overlays": [RM("horvath", "@scientists")]}),
    ("While the surface swings from boiling to brutally cold, the shadows inside the pit stay at around seventeen degrees.", HF("r_pit"),
     {"captions": False, "in": "flare"}),
    ("All day, all night.", I("pit-inside", (.5, .3), 1.6, tz=1.75), {}),
    ("Basically room temperature.", K("BASICALLY", ("ROOM TEMPERATURE.", "accent"), times=[0.0, "@room"]), {}),
    ("And in twenty twenty four, radar data confirmed that at least one of these pits opens into a real cave, a tunnel under the surface.",
     I("cave-tunnel", (.5, .5), 1.0, tz=1.3), {"overlays": [RM("carrer", "@radar")]}),
    ("So, C.", I("cave-shelter", (.5, .5), 1.05, tz=1.15), {"overlays": [RM("alive2", "@c")], "sfx": [{"name": "correct", "at": "@c", "gain": 0.6}]}),
    ("Drive to the hole.", V("pit-zoom", 0.5, 1.1), {}),
    ("Honestly, this is the most hopeful fact I found making this video.", I("cave-shelter", (.5, .5), 1.25, tz=1.45), MUFFLE),
]

CH4 = [
    ("You made it to the pit.", HF("d3"), CHAP({"music": "confident"})),
    ("You've parked in the shadow of the rim, and before you climb back into the rover, you look down.", I("rover-pit-edge", (.5, .5), 1.0, tz=1.3), {}),
    ("Your whole suit is grey.", I("dusty-suit", (.5, .5), 1.1, tz=1.3), {"in": "cut"}),
    ("Covered in dust, up to your knees.", V("dust-ground", 0.2, 1.1), {}),
    ("Option A.", OPT("A", "BRUSH OFF, CLIMB IN"), {"in": "cut"}),
    ("Brush off what you can and climb in.", V("dust-fall", 0.5, 1.1), {}),
    ("It's just dust.", V("dust-closeup", 0.3, 1.1), {"in": "cut"}),
    ("Option B.", OPT("B", "SUIT STAYS OUTSIDE"), {"in": "cut"}),
    ("Leave the suit outside, plugged into the back of the rover, and crawl in through a hatch without bringing a single grain inside.",
     I("suitport-clean", (.5, .5), 1.0, tz=1.3), {}),
    PICK(3),
    ("The Apollo astronauts would tell you, it is not just dust.", V("dust-flag", 0.2, 1.08, nosplit=True), AFTER()),
    ("On Earth, wind and water have been rounding off sand grains for billions of years.", V("sand-dunes", 2.0, 1.1), {}),
    ("On the Moon, nothing has.", V("dust-slope", 0.5, 1.1), {"in": "cut"}),
    ("So lunar dust is made of tiny jagged fragments of rock and glass, sharp as broken bottles.", I("dust-macro", (.5, .5), 1.0, tz=1.35),
     {"sfx": [{"name": "glass", "at": "@broken", "gain": 0.35}]}),
    ("It's also charged with static, so it clings to everything.", V("dust-rover", 0.3, 1.1), {"sfx": [{"name": "zap", "at": "@static", "gain": 0.35}]}),
    ("It scratched their visors.", V("dust-astro", 0.2, 1.15), {}),
    ("It wore through the outer layers of their boots.", I("dusty-suit", (.5, .7), 1.4, tz=1.6), {}),
    ("When they climbed back into the lunar module and took their helmets off, they said it smelled like spent gunpowder.",
     I("cabin-dust", (.5, .5), 1.0, tz=1.3), {}),
    ("And on Apollo seventeen, Harrison Schmitt sneezed, his eyes watered and his throat got sore.", V("a15-walk2", 1.0, 1.12, nosplit=True),
     {"overlays": [RM("schmitt", "@harrison")]}),
    ("He called it lunar hay fever.", K("LUNAR", ("HAY FEVER.", "accent"), times=[0.0, "@hay"]), {}),
    ("Those men had dust exposure for three days.", V("dust-flag", 0.8, 1.15), {}),
    ("You've got fourteen, in a small cabin, breathing it in.", I("cabin-dust", (.45, .5), 1.35, tz=1.6), MUFFLE),
    ("B.", I("suitport-clean", (.5, .5), 1.1), {"overlays": [RM("alive3", 0.0)], "sfx": [{"name": "correct", "at": 0.0, "gain": 0.6}]}),
    ("Keep the suit outside.", I("suitport-clean", (.6, .5), 1.3, tz=1.5), {}),
    ("It's actually how some of the newest moon rover designs work.", V("dust-rover", 1.0, 1.15), {"overlays": [RM("suitport", "@newest")]}),
    ("You climb in through the back of the suit, and the dust stays where it belongs.", I("suitport-clean", (.45, .45), 1.35, tz=1.05), {}),
]

CH5 = [
    ("Day six.", HF("d4"), CHAP({"music": "tense", "sfx": [STATIC(0.3)]})),
    ("Somewhere in the middle of your night, an alarm goes off again.", I("frost-window-clean", (.5, .5), 1.0, tz=1.25), {"sfx": [ALARM("@alarm")]}),
    ("Not your air this time.", I("cabin-dust", (.4, .4), 1.4, tz=1.5), {"in": "cut"}),
    ("Your radiation sensor.", I("particles-moon", (.5, .5), 1.0, tz=1.2), {"in": "cut", "sfx": [{"name": "beep-rise", "at": 0.1, "gain": 0.45}]}),
    ("The Sun, hidden below your horizon, has just thrown out a massive solar flare.", I("solar-flare", (.5, .5), 1.0, tz=1.3), {}),
    ("A flood of high energy particles is on its way.", V("rad-sun", 0.2, 1.08), {}),
    ("You've got maybe half an hour.", I("particles-moon", (.5, .6), 1.4, tz=1.6), MUFFLE),
    ("Option A.", OPT("A", "STAY IN THE ROVER"), {"in": "cut"}),
    ("Stay in the rover, parked at the edge of the pit, where you can see Earth and keep your radio contact.", I("rover-pit-edge", (.5, .5), 1.0, tz=1.3),
     {"sfx": [STATIC("@radio", 0.35)]}),
    ("Option B.", OPT("B", "INTO THE CAVE"), {"in": "cut"}),
    ("Walk down into the cave, as far under the rock as you can go, and lose contact for a while.", I("cave-tunnel", (.5, .5), 1.0, tz=1.35), {}),
    PICK(4),
    ("On Earth, you're protected from this kind of thing by a thick atmosphere and a magnetic field.", V("orion-earth", 8.0, 1.1), AFTER()),
    ("The Moon has neither.", V("moon-phase", 2.0, 1.1), {"in": "cut"}),
    ("Even on a quiet day, a Chinese lander measured the radiation on the surface at about two hundred times what we get on the ground on Earth.",
     HF("r_dose"), {"captions": False, "in": "flare"}),
    ("And on a bad day, it's much worse.", I("particles-moon", (.5, .45), 1.3, tz=1.5), {}),
    ("In August nineteen seventy two, between the last two Apollo missions,", V("rad-sun", 0.5, 1.15, nosplit=True), {"overlays": [RM("aug72", "@august")]}),
    ("the Sun produced one of the biggest particle storms of the space age.", I("solar-flare", (.55, .5), 1.4, tz=1.65), {}),
    ("Experts later worked out that an astronaut caught on the surface could have been seriously ill, or worse.", I("lone-astronaut", (.5, .5), 1.0, tz=1.3), {}),
    ("Nobody was there.", V("a11-horizon", 15.0, 1.1), {"in": "cut", **DROP}),
    ("The timing was just luck.", I("night-plain", (.6, .5), 1.4, tz=1.55), MUFFLE),
    ("The thin metal walls of a rover don't stop much of it.", I("rover-pit-edge", (.5, .55), 1.4, tz=1.6), {}),
    ("A few metres of solid rock does.", I("cave-shelter", (.5, .4), 1.0, tz=1.25), {}),
    ("So, B.", I("cave-tunnel", (.5, .5), 1.2, tz=1.3), {"overlays": [RM("alive4", "@b")], "sfx": [{"name": "correct", "at": "@b", "gain": 0.6}]}),
    ("Go underground and wait.", I("pit-inside", (.5, .28), 1.75, tz=1.55), {}),
    ("Earth can stay out of sight for a few hours.", I("earth-in-sky", (.5, .2), 1.8, tz=2.0), {}),
    ("Every future moon base plan I read had the same idea in it.", I("cave-shelter", (.4, .5), 1.3, tz=1.5), {}),
    ("Hide under the ground.", V("pit-zoom", 0.0, 1.12), MUFFLE),
]

CH6 = [
    ("Day seven.", HF("d5"), CHAP({"music": "warm"})),
    ("The middle of the night.", I("night-plain", (.5, .5), 1.0, tz=1.2), {}),
    ("The storm has passed, and you climb back up to the mouth of the pit to look around.", I("pit-aerial", (.5, .5), 1.25, tz=1.0), {}),
    ("You'd expect total blackness.", I("night-plain", (.5, .3), 1.5, tz=1.6), {}),
    ("But it isn't.", I("earth-in-sky", (.5, .22), 1.8, tz=1.9), {"in": "cut"}),
    ("Hanging in the sky, in exactly the same spot it was a week ago, is the Earth.", V("orion-earth", 3.0, 1.08), {}),
    ("It doesn't rise or set from here.", I("earthlit-walk", (.5, .3), 1.3, tz=1.5), {}),
    ("It just hangs there.", V("orion-earth", 12.0, 1.12), {}),
    ("And it's nearly full, so it's lighting up the grey ground in a soft blue glow.", I("footprints-earthlight", (.5, .5), 1.0, tz=1.3), {}),
    ("Dozens of times brighter than a full moon looks to us.", V("moon-phase", 4.0, 1.1), {}),
    ("Option A.", OPT("A", "WALK BY EARTHLIGHT"), {"in": "cut"}),
    ("Use the earthlight to go for a walk.", I("earthlit-walk", (.5, .5), 1.0, tz=1.25), {}),
    ("You've been in a cave for a day.", I("cave-shelter", (.5, .5), 1.3, tz=1.4), {}),
    ("You need it.", V("a14-walk", 2.0, 1.12), {"in": "cut"}),
    ("Option B.", OPT("B", "STAY PUT"), {"in": "cut"}),
    ("Stay put and save your suit's battery.", I("cave-shelter", (.45, .5), 1.5, tz=1.65), {}),
    PICK(5),
    ("Honestly?", V("a11-pan", 15.0, 1.1), AFTER()),
    ("There's no wrong answer here.", I("earthlit-walk", (.5, .45), 1.4, tz=1.5), {"overlays": [RM("free5", "@no")]}),
    ("I just wanted you to have one decision that isn't trying to kill you.", V("orion-earth", 6.0, 1.12), {}),
    ("But a short walk is fine, if you stay close.", I("footprints-earthlight", (.5, .6), 1.3, tz=1.5), {}),
    ("The ground is frozen, the silence is total, and you can see your own footprints in earthlight.", V("a14-shadow", 1.5, 1.15, nosplit=True), MUFFLE),
    ("Somewhere down there under the clouds, everyone you know is getting on with their day.", I("earth-in-sky", (.5, .22), 1.6, tz=1.8), {}),
    ("The Moon does have one surprise for you, though.", V("scarp", 10.0, 1.1), {}),
    ("As you walk, the ground trembles.", I("moonquake", (.5, .5), 1.1, tz=1.25), {"shake": ["@trembles"], "sfx": [{"name": "thunder-deep", "at": "@trembles", "gain": 0.5}]}),
    ("The Apollo crews left seismometers behind, and they picked up shallow moonquakes, some strong enough to keep shaking for minutes.",
     I("seismometer", (.5, .5), 1.0, tz=1.3), {"overlays": [RM("seismo", "@seismometers")]}),
    ("On Earth, a quake fades out quickly.", I("moonquake", (.6, .5), 1.35, tz=1.5), {}),
    ("On the dry, rigid Moon, it just keeps ringing like a bell.", V("scarp", 18.0, 1.12), {"shake": ["@ringing"]}),
    ("So you go back inside.", I("cave-tunnel", (.5, .5), 1.4, tz=1.6), {}),
    ("Carefully.", V("pit-zoom", 1.5, 1.15), {"in": "cut", **MUFFLE}),
]

CH7 = [
    ("Day fourteen.", HF("d6"), CHAP({"music": "confident"})),
    ("You've made it to morning.", V("moon-turn", 0.0, 1.08), {}),
    ("On Earth, sunrise starts with a slow blue glow.", V("clouds-sunset", 2.0, 1.08), {}),
    ("On the Moon, there's no air to scatter light, so there is no dawn.", V("a14-shadow", 0.5, 1.12), {}),
    ("The sky stays black, and then the Sun just appears, a blinding white disc on the horizon.", V("a11-lander", 0.0, 1.1, nosplit=True),
     {"in": "flare", "sfx": [{"name": "reveal", "at": "@appears", "gain": 0.6}]}),
    ("Option A.", OPT("A", "GO OUT NOW"), {"in": "cut"}),
    ("Get out there right away and set up your solar panels.", V("solar-panels", 0.0, 1.08), {}),
    ("Your batteries are almost empty.", I("frost-window-clean", (.5, .5), 1.3, tz=1.45), {"sfx": [{"name": "beep-rise", "at": "@empty", "gain": 0.3}]}),
    ("Option B.", OPT("B", "WAIT A FEW HOURS"), {"in": "cut"}),
    ("Wait a few hours in the pit before heading out.", I("cave-shelter", (.5, .5), 1.1, tz=1.3), {}),
    PICK(6),
    ("The ground around you is about to go from minus one hundred and seventy to over one hundred degrees by the middle of the lunar day.",
     HF("r_noon"), AFTER({"captions": False, "in": "flare"})),
    ("That doesn't happen instantly, so early morning is actually the gentlest time of the whole cycle.", V("hl-surface", 0.0, 1.08, nosplit=True), {}),
    ("It's exactly why every Apollo mission landed at sunrise.", V("a11-flag", 20.0, 1.12), {}),
    ("But there's one more strange thing about this moment.", V("moon-turn", 2.0, 1.12), {}),
    ("Back in the nineteen sixties, robotic landers photographed a faint glow along the horizon right around sunset,", I("long-shadows", (.5, .35), 1.2, tz=1.4),
     {"overlays": [RM("surveyor", "@robotic")]}),
    ("and astronauts in orbit described seeing streamers of light too.", V("a14-orbit", 1.0, 1.2), {}),
    ("Many scientists think it was dust, lifted off the ground by static electricity where daylight meets shadow, floating like a mist.",
     V("moon-turn", 0.0, 1.2, nosplit=True), {}),
    ("So, A.", V("solar-panels", 3.0, 1.15), {"overlays": [RM("alive6", "@a")], "sfx": [{"name": "correct", "at": "@a", "gain": 0.6}]}),
    ("Go now, while it's still cool, set up the panels and call home.", I("lone-astronaut", (.5, .5), 1.0, tz=1.25), {"sfx": [STATIC("@call", 0.35)]}),
    ("Your ride is on its way.", V("orion-earth", 16.0, 1.08), {}),
    ("You did it.", V("a11-flag", 5.0, 1.1), {}),
    ("Fourteen days.", K(("FOURTEEN DAYS.", "accent"), size=170), {"in": "cut", "sfx": [{"name": "bass", "at": 0.05}]}),
    ("The first human to survive a night on the Moon.", V("a11-horizon", 4.0, 1.1), MUFFLE),
]

CH8 = [
    ("So how did you do?", HF("d7"), CHAP({"music": "warm"})),
    ("Be honest.", V("a14-walk", 3.0, 1.12), {}),
    ("I'm guessing a lot of you died in the first two minutes trying to save twenty minutes, which, honestly, is very human.",
     I("ladder-bottle", (.5, .5), 1.1, tz=1.3), {}),
    ("When I started making this video, I thought the Moon would be dangerous in one big dramatic way.", V("moon-phase", 0.0, 1.05), {}),
    ("It's not.", V("a11-pan", 20.0, 1.12), {"in": "cut"}),
    ("It's dangerous in a hundred quiet ways.", V("scarp", 20.0, 1.1), {}),
    ("The cold, the dust, the radiation, the air you can't afford to lose for fifteen seconds.",
     K("THE COLD", "THE DUST", "THE RADIATION", ("THE AIR", "accent"), times=["@cold", "@dust", "@radiation", "@air"], size=120), {}),
    ("Every single answer that kept you alive was the patient, slightly boring one.", V("dust-astro", 0.5, 1.12), {}),
    ("What I didn't expect was how much hope there is in those pits.", V("pit-zoom", 0.0, 1.05), {}),
    ("A hole in the ground that stays at room temperature, under metres of rock, with a cave running off it.", I("cave-tunnel", (.5, .5), 1.0, tz=1.3), {}),
    ("If people ever live on the Moon, I think there's a good chance their first homes won't be domes on the surface.", I("pit-inside", (.5, .3), 1.5, tz=1.7, nosplit=True), {}),
    ("They'll be caves.", I("cave-shelter", (.5, .5), 1.25, tz=1.45), {"in": "cut"}),
    ("Would I go?", V("orion-earth", 18.0, 1.1), {}),
    ("For a night?", I("earthlit-walk", (.5, .5), 1.2, tz=1.3), {"in": "cut"}),
    ("Yes.", I("earth-in-sky", (.5, .2), 1.9, tz=2.0), {"in": "cut"}),
    ("In the pit, with my suit left outside, and absolutely no running to the ladder.", I("suitport-clean", (.5, .5), 1.0, tz=1.25), {}),
    ("Now tell me in the comments how many of the six you got right.", V("a11-horizon", 18.0, 1.1), {}),
    ("And be honest about decision one.", V("moon-turn", 0.0, 1.1), {"captions": False, "overlays": [RM("ending", 0.05)]}),
]

CHAPTERS = [CH1, CH2, CH3, CH4, CH5, CH6, CH7, CH8]

# Lunar transition grammar: a warm lens "flare" into every decision / pick / readout card, inside chapters mostly hard
# cuts with slides, dips and light leaks (no strike, sink, ripple or burn: those were the last three videos).
TRANS_SFX = {"slide": "swoosh", "dip": "tunnel", "leak": "sweep", "flare": "whoosh", "zoom": "sweep"}
CH_AMB = {1: ("low-drone", 0.05), 2: ("cabin-hum", 0.03), 3: ("low-drone", 0.05), 4: ("cabin-hum", 0.03), 5: ("low-drone", 0.06),
          6: ("room-tone", 0.2), 7: ("low-drone", 0.04)}


def kind(v):
    return "img" if "img" in v else "video" if "video" in v and not v["video"].startswith("motion/") else "mg"


def auto(shots):
    out, prev, n = [], None, 0
    for sh in shots:
        sh = dict(sh)
        k = kind(sh["v"])
        if sh.pop("chapter", False):
            sh.setdefault("in", "flare")
            sh.setdefault("pause_before", 0.35)
            sh["captions"] = False
            sh["sfx"] = [{"name": "radio-static", "at": 0.05, "gain": 0.25}, {"name": "impact", "at": 0.35, "gain": 0.55}] + \
                        [{"name": "tick", "at": 1.0 + 0.07 * j, "gain": 0.45} for j in range(6)] + sh.get("sfx", [])
        if "in" not in sh and prev:
            n += 1
            sh["in"] = ("flare" if prev != "mg" else "cut") if k == "mg" and sh["v"].get("mg") != "kinetic" else \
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
    for i in range(1, 9):
        w = HERE / "chapters" / f"take{i}.wav"
        out += [f"chapters/take{i}.wav"] if w.exists() else [f"chapters/take{i}{h}.wav" for h in "ab"]
    assert all((HERE / a).exists() for a in out), [a for a in out if not (HERE / a).exists()]
    return out


def fit_clips(shots):
    """Using the last render's timing (timeline.json, same shot count), move each stock clip's start so the shot ends
    before the clip does, and slow the clip down slightly if it is still too short (a looping clip jumps back to frame 0)."""
    import subprocess
    tl_path = HERE / "../output/moonnight-full_work/timeline.json"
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
            sh.setdefault("grade", "apollo")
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
    spec = {"out": "../output/moonnight-full.mp4", "audio": takes(), "take_gap": 0.4, "speed": 1.0,
            "music_cues": cues, "music_volume": 0.34, "fade_out": 2.5, "progress": True,
            "look": {"captions": "hud", "accent": ORANGE, "grade": "apollo"}, "shots": shots}
    (HERE / "video.json").write_text(json.dumps(spec, indent=1, ensure_ascii=False))
    n_img = sum(1 for s in shots if kind(s["v"]) == "img")
    n_vid = sum(1 for s in shots if kind(s["v"]) == "video")
    n_ov = sum(1 for s in shots for o in s.get("overlays", []) if o["mg"] == "clip")
    print(f"{len(shots)} shots: {n_img} AI images, {n_vid} stock videos, {len(shots) - n_img - n_vid} motion-graphic shots, "
          f"{n_ov} Remotion overlays; {len(cues)} music cues")


if __name__ == "__main__":
    main()
