"""Build video.json for "Why Is the Sky Dark at Night?" (~11 min).
A puzzle story told from the host's own childhood question: the forest thought experiment, Olbers' paradox, three
failed answers crossed off a blackboard list, Poe's Eureka, Hubble, and the cosmic microwave background twist.
Blackboard look: "chalk" captions (handwritten chalk with a wobbly pink underline), cool "indigo" grade, a "twinkle"
star-burst transition into every chalk card, chalk-drawn diagrams (lines of sight in a forest, star shells, the
horizon bubble, stretched light), real night ambience (crickets, radio static). Mixkit stock only (no AI images).
Usage: python3 build.py  ->  video.json
"""
import json
import re
from pathlib import Path

HERE = Path(__file__).parent
ORANGE = [255, 168, 200]   # chalk pink for kinetic words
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
          "sad": ("../../reels/audio/music/silent-descent.mp3", 40.0, 0.62),
          "confident": ("../../reels/audio/music/unforgiven.mp3", 13.63, 1.0),
          "warm": ("../../reels/audio/music/fifth-of-february.mp3", 1.6, 1.15)}
OPEN = "warm"   # animals opened on echoes; this opens on the dad memory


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


CH1 = [
    ("When I was about eight, I asked my dad why the sky goes dark at night.", V("telescope-dusk", 1.0, 1.08), {}),
    ("He looked at me like I'd asked why water is wet.", V("sunset-sea", 1.0, 1.1), {}),
    ("Because the Sun goes down.", HF("k_dad"), {"captions": False, "in": "twinkle"}),
    ("Fair enough. That's the answer everyone gives.", V("sunset-sea", 4.5, 1.12), {}),
    ("And for a long time, I thought it was the whole story.", V("stars-mountains", 1.0, 1.1), {}),
    ("It isn't.", K("IT ISN'T.", size=170), {"in": "cut", **MUFFLE}),
    ("Not even close.", V("milky-way", 4.0, 1.15), {"in": "cut"}),
    ("Because if you follow that question just a little further, it turns into one of the hardest puzzles in the history of astronomy.", V("observatory-stars", 0.5, 1.06), {}),
    ("Some of the smartest people who ever lived got it wrong.", V("galaxy-travel", 1.0, 1.05), {}),
    ("And the person who finally got it right wasn't an astronomer at all.", V("candle", 2.0, 1.1), {}),
    ("He was a poet, better known for writing horror stories.", V("candles", 1.0, 1.1), {"sfx": [{"name": "bass", "at": "@poet", "gain": 0.5}]}),
    ("The answer, when it came, turned out to be hiding in plain sight.", V("stars-mountains", 1.0, 1.08), {}),
    ("You've looked at it every clear night of your life.", V("milky-way", 1.0, 1.08), {}),
    ("Let me show you why the darkness is so strange.", V("stars-timelapse", 2.0, 1.05), {"captions": False, "overlays": [RM("title", 0.05)], "sfx": [{"name": "impact", "at": 0.1, "gain": 0.55}]}),
]

CH2 = [
    ("Picture yourself standing in the middle of a forest.", V("forest-trees", 2.0, 1.08), CHAP({"music": "intrigue", "in": "twinkle"})),
    ("A small forest, a few trees. Look in any direction and you'll see gaps between the trunks.", HF("f_small"), {"captions": False, "in": "twinkle"}),
    ("You can see the fields beyond.", V("forest-mist", 1.0, 1.08), {}),
    ("Now imagine the forest is bigger. Much bigger.", V("forest-path", 1.0, 1.1), {}),
    ("Miles of trees in every direction.", V("forest-trees", 12.0, 1.12), {}),
    ("Look straight ahead, and your line of sight will hit a trunk. Turn a little, another trunk.", V("forest-trees", 24.0, 1.15), {}),
    ("In a big enough forest, every single direction you look ends on a tree. There are no gaps left.", HF("f_big"), {"captions": False, "in": "twinkle"}),
    ("Now swap the trees for stars.", V("stars-bg", 1.0, 1.08), {"in": "cut", "sfx": [{"name": "bass", "at": "@stars", "gain": 0.5}]}),
    ("For centuries, many astronomers believed the universe went on forever, and had always existed,", V("milky-way2", 1.0, 1.06), {}),
    ("with stars scattered more or less evenly through it.", V("many-stars", 4.0, 1.1), {}),
    ("If that's true, then every direction you look, sooner or later, ends on the surface of a star.", V("stars-bg", 10.0, 1.12), {}),
    ("The sky shouldn't be dark at night.", V("night-sky2", 1.0, 1.1), {"in": "cut"}),
    ("Every single point of it should be blazing as bright as the surface of the Sun.", V("sun-clouds", 2.0, 1.1), {"sfx": [{"name": "boom", "at": "@blazing", "gain": 0.4}]}),
    ("And before you say it, distance doesn't save you.", V("desert-stars", 1.0, 1.08), {}),
    ("A far away star looks fainter, yes.", V("night-sky", 5.0, 1.12), {}),
    ("But the further out you look, the more stars there are, and the two effects cancel out exactly.", HF("shells"), {"captions": False, "in": "twinkle"}),
    ("Each shell of stars, further and further away, adds just as much light as the one before.", HF("shells", 6.0), {"captions": False, "in": "cut"}),
    ("Infinite stars, forever. Infinite light.", K("INFINITE STARS.", ("INFINITE LIGHT.", "accent"), times=[0.0, "@infinite+1.0"], size=150), {}),
    ("A night sky like the inside of a furnace.", V("sunset-sea", 6.0, 1.2), {}),
    ("Instead, we get darkness.", V("night-sky2", 6.0, 1.15), {"in": "dip", **DROP}),
]

CH3 = [
    ("This puzzle has a name. It's called Olbers' paradox,", HF("k_olbers"), CHAP({"music": "intrigue"})),
    ("after Heinrich Olbers, a German doctor who did astronomy at night from the top floor of his house in Bremen.", V("observatory-stars", 2.5, 1.12), {"overlays": [RM("c_olbers", "@Heinrich")]}),
    ("He wrote about it in eighteen twenty three.", HF("t_olbers"), {"captions": False, "in": "twinkle"}),
    ("But he was far from the first to notice.", V("candle", 8.0, 1.12), {}),
    ("In the sixteen hundreds, Johannes Kepler used the dark night sky as an argument that the universe couldn't be infinite.", V("stars-timelapse", 8.0, 1.08), {"overlays": [RM("c_kepler", "@Johannes")]}),
    ("Edmond Halley, the comet one, worried about it.", V("star-shower", 2.0, 1.08), {}),
    ("A Swiss astronomer worked through the numbers in the seventeen forties and came to the same uncomfortable conclusion.", V("telescope-dusk", 6.0, 1.12), {}),
    ("The logic was simple, the maths was simple, and the answer was obviously wrong.", K("SIMPLE LOGIC.", "SIMPLE MATHS.", ("WRONG ANSWER.", "accent"), times=["@logic", "@maths", "@obviously"], size=130), {}),
    ("You just had to go outside to see it.", V("desert-stars", 6.0, 1.12), {}),
    ("I love puzzles like this, by the way.", V("candles", 6.0, 1.12), {}),
    ("The ones where you can't find the mistake, and you know there has to be one.", V("moon-dark", 1.0, 1.1), {}),
    ("So let's try to find it. I'll give you the best answers people came up with, and you can decide if they work.", HF("q_list"), {"captions": False, "in": "twinkle"}),
]

CH4 = [
    ("The first idea, and it's the one Olbers himself liked.", HF("q_list", 3.0), CHAP({"music": "intrigue"})),
    ("Space isn't empty. There's dust and gas floating between the stars, and it blocks the light from the distant ones.", V("nebula", 1.0, 1.05), {}),
    ("It sounds sensible. And dust really does block light.", V("nebula-travel", 1.0, 1.05), {}),
    ("You can see dark lanes of it running through the Milky Way.", V("desert-stars", 4.0, 1.12), {}),
    ("But it doesn't solve the paradox.", V("milky-way2", 6.0, 1.12), {"in": "cut"}),
    ("If starlight has been pouring into that dust forever, the dust would soak up the energy and heat up,", V("candle", 14.0, 1.15), {}),
    ("until it was glowing as brightly as the stars behind it.", HF("k_dust"), {"captions": False, "in": "twinkle"}),
    ("You'd just swap a sky full of burning stars for a sky full of burning dust.", V("galaxy-travel", 6.0, 1.1), {}),
    ("The light has to go somewhere. Hiding it doesn't make it disappear.", HF("q_x1", 1.6), {"captions": False, "in": "twinkle", "sfx": [{"name": "wrong", "at": 1.3, "gain": 0.45}]}),
]

CH5 = [
    ("The second idea. Stars aren't spread evenly.", V("milky-way", 6.0, 1.1), CHAP({"music": "intrigue", "in": "twinkle"})),
    ("They're grouped into galaxies, with huge empty gaps in between.", V("galaxy-travel", 10.0, 1.08), {}),
    ("Maybe we're looking through the gaps.", V("night-sky2", 3.0, 1.12), {}),
    ("It's a good try. But think about the forest again.", V("forest-mist", 6.0, 1.1), {}),
    ("If the trees were grouped into clumps, with clearings between them, a big enough forest would still fill every line of sight eventually.", HF("f_clump"), {"captions": False, "in": "twinkle"}),
    ("You'd just have to look further.", V("fog-highway", 10.0, 1.08), {}),
    ("Clumping changes where the light comes from. It doesn't stop it from arriving.", V("star-shower", 10.0, 1.1), {}),
    ("So that's two answers down.", HF("q_x2", 2.2), {"captions": False, "in": "twinkle", "sfx": [{"name": "wrong", "at": 1.2, "gain": 0.45}]}),
]

CH6 = [
    ("The third idea gets closer. Stars don't shine forever.", V("sunset-sea", 2.0, 1.1), CHAP({"music": "tense", "in": "twinkle"})),
    ("Our Sun has been burning for about four and a half billion years, and it has roughly that long left.", HF("k_sun"), {"captions": False, "in": "twinkle"}),
    ("Big stars burn out in just a few million.", V("supernova", 1.0, 1.05), {"sfx": [{"name": "boom", "at": "@burn", "gain": 0.45}]}),
    ("So even in a universe full of stars, they can't all be shining at the same time.", V("stars-bg", 18.0, 1.1), {}),
    ("Some are long dead. Some haven't been born yet.", V("nebula", 8.0, 1.1), {}),
    ("It's not enough on its own.", HF("q_x3", 2.4), {"captions": False, "in": "twinkle"}),
    ("If the universe were truly eternal, new stars would keep forming, and the sky would still fill up.", V("nebula-travel", 8.0, 1.1), {}),
    ("But it's pointing in the right direction, because it raises a question nobody wanted to ask.", V("observatory-stars", 4.5, 1.15), {}),
    ("What if it isn't the stars that have a limited lifetime?", V("many-stars", 8.0, 1.15), {**MUFFLE}),
    ("What if it's the universe?", K("WHAT IF IT'S", ("THE UNIVERSE?", "accent"), times=[0.0, "@universe"], size=150), {"in": "cut", **DROP}),
]

CH7 = [
    ("In eighteen forty eight, a year before he died, Edgar Allan Poe published a long, strange essay called Eureka.", V("candle", 20.0, 1.1), CHAP({"music": "sad", "in": "twinkle", "overlays": [RM("c_poe", "@Edgar")]})),
    ("Poe, the writer of The Raven. The man who gave us murder mysteries and haunted houses.", V("full-moon", 1.0, 1.1), {"amb": {"name": "horror", "gain": 0.05}}),
    ("Eureka was his attempt to explain the entire universe.", V("galaxy-travel", 2.0, 1.05), {}),
    ("A lot of it is wild speculation.", V("candles", 12.0, 1.12), {}),
    ("But buried in it is a single paragraph that, honestly, gives me goosebumps.", V("candle", 26.0, 1.2), {}),
    ("Poe wrote, more or less, that the only way to understand the dark gaps between the stars is to suppose that the light from the most distant ones simply hasn't reached us yet.",
     HF("q_poe"), {"captions": False, "in": "twinkle"}),
    ("That the universe is so big, and light so slow by comparison, that most of it is still on its way.", V("stars-bg", 22.0, 1.12), {}),
    ("That's it. That's the key.", V("night-sky", 7.0, 1.15), {"overlays": [RM("s_solved", "@key")], "sfx": [{"name": "correct", "at": "@key", "gain": 0.5}]}),
    ("If the universe hasn't existed forever, then light has only had a limited time to travel.", V("milky-way", 10.0, 1.12), {}),
    ("We can only see stars whose light has had time to get here.", V("many-stars", 2.0, 1.1), {}),
    ("Beyond that, there's a horizon. Not a wall, just a distance past which the light hasn't arrived.", HF("horizon"), {"captions": False, "in": "twinkle"}),
    ("There aren't infinite stars in your sky. There's a limited number, inside a limited bubble, and that's not enough to fill every gap.", HF("horizon", 5.0), {"captions": False, "in": "cut"}),
    ("Poe wasn't doing physics. He was a poet thinking hard about the night.", V("candle", 4.0, 1.12), {}),
    ("And he got there decades before the scientists did.", HF("t_poe", 2.0), {"captions": False, "in": "twinkle"}),
]

CH8 = [
    ("It took another century for the evidence to arrive.", V("observatory-mtn", 1.0, 1.08), CHAP({"music": "sad"})),
    ("In the nineteen twenties, Edwin Hubble showed that distant galaxies are moving away from us,", V("galaxy-travel", 4.0, 1.05), {"overlays": [RM("c_hubble", "@Edwin")]}),
    ("and the further away they are, the faster they're going.", V("nebula-travel", 3.0, 1.05), {}),
    ("The universe is expanding.", HF("t_hubble", 2.4), {"captions": False, "in": "twinkle"}),
    ("Run that film backwards, and everything was once packed together.", V("stars-timelapse", 14.0, 1.1), {"sfx": [{"name": "rewind", "at": "@backwards", "gain": 0.5}]}),
    ("Today, our best measurements put the age of the universe at about thirteen point eight billion years.", HF("k_age"), {"captions": False, "in": "twinkle"}),
    ("Light has had that long to travel, and no longer. So the dark sky has an actual size limit. Poe was right.", V("stars-mountains", 4.0, 1.12), {}),
    ("And expansion adds a second effect. As the universe stretches, light travelling through it gets stretched too.", V("star-shower", 14.0, 1.12), {}),
    ("Its waves get longer, shifting towards the red, and losing energy.", V("desert-stars", 8.0, 1.15), {}),
    ("The more distant the light, the more it's weakened on the way.", V("milky-way2", 9.0, 1.12), {}),
    ("Put those two together, a universe with a beginning, and light that fades as space stretches, and the paradox is finally solved.", HF("q_win"), {"captions": False, "in": "twinkle"}),
    ("The sky is dark because the universe had a beginning.", HF("k_answer"), {"captions": False, "in": "twinkle", **DROP, "sfx": [{"name": "bass", "at": 0.1, "gain": 0.5}]}),
    ("I find that genuinely amazing.", V("telescope-dusk", 10.0, 1.12), {}),
    ("You don't need a telescope to see evidence for the Big Bang.", V("observatory-stars", 1.0, 1.15), {}),
    ("You just need to go outside at night and notice that it's dark.", V("night-sky2", 8.0, 1.18), {}),
]

CH9 = [
    ("But there's one more twist, and it's my favourite part of this whole story.", V("stars-bg", 4.0, 1.1), CHAP({"music": "tense", "in": "twinkle"})),
    ("Remember the forest, and the idea that every line of sight ends on something glowing?", HF("f_big", 4.0), {"captions": False, "in": "twinkle"}),
    ("It actually does.", K("IT ACTUALLY", ("DOES.", "accent"), times=[0.0, "@does"], size=170), {"in": "cut", "sfx": [{"name": "bass", "at": "@does", "gain": 0.5}]}),
    ("If you look far enough in any direction, you're looking back in time, towards the early universe.", V("galaxy-travel", 8.0, 1.12), {}),
    ("About three hundred and eighty thousand years after the Big Bang,", HF("k_fog"), {"captions": False, "in": "twinkle"}),
    ("the whole universe was a glowing fog of hot gas, roughly as hot as the surface of a star.", V("fog-highway", 30.0, 1.1), {}),
    ("So every line of sight really does end on something that was once blazing. Olbers' wall exists.", V("nebula", 3.0, 1.12), {}),
    ("But in the thirteen billion years that light has been travelling towards us, the universe has stretched it by about a thousand times.", HF("stretch"), {"captions": False, "in": "twinkle"}),
    ("What left as bright, hot light arrives as faint microwaves, far beyond what your eyes can see.", V("radio-telescope2", 2.0, 1.08), {}),
    ("In nineteen sixty four, two radio engineers in New Jersey, Arno Penzias and Robert Wilson,", V("radio-telescope", 1.0, 1.08), {"overlays": [RM("c_pw", "@Arno")]}),
    ("picked up a faint hiss in their antenna that wouldn't go away, whichever way they pointed it.", V("radio-telescope", 8.0, 1.12), {"sfx": [{"name": "radio-static", "at": "@hiss", "gain": 0.35}]}),
    ("They even cleaned out pigeon droppings, in case that was causing it. It wasn't.", V("radio-telescope2", 10.0, 1.15), {}),
    ("They had found the afterglow of the Big Bang, the cosmic microwave background, and it won them a Nobel Prize.", HF("k_hiss"), {"captions": False, "in": "twinkle"}),
    ("The night sky isn't dark. It's glowing, everywhere, in every direction.", V("stars-timelapse", 4.0, 1.1), {**DROP}),
    ("Just in a colour we can't see.", V("milky-way", 13.0, 1.18), {}),
]

CH10 = [
    ("So I owe my dad an update.", V("telescope-dusk", 14.0, 1.12), CHAP({"music": "warm"})),
    ("The sky goes dark because the Sun goes down, yes.", V("sunset-sea", 6.5, 1.12), {}),
    ("But it stays dark because the universe had a beginning, and the light from its first moments has been stretched almost to nothing on the way here.", V("stars-mountains", 7.0, 1.12), {}),
    ("There's one thing that bothers me, though.", V("city-aerial", 1.0, 1.08), {}),
    ("Most people alive today can't properly see the night sky any more.", V("city-night", 2.0, 1.1), {}),
    ("Light pollution means that around a third of humanity can't see the Milky Way from where they live.", HF("k_third"), {"captions": False, "in": "twinkle"}),
    ("The darkest, most meaningful thing you can see with your own eyes, and we're slowly washing it out.", V("city-aerial", 8.0, 1.12), {}),
    ("So next time you're somewhere properly dark, go outside and look up.", V("desert-stars", 2.0, 1.1), {}),
    ("Look at the black between the stars.", V("night-sky", 8.0, 1.2), {}),
    ("That darkness is thirteen point eight billion years old, and it's telling you how everything began.", V("milky-way2", 4.0, 1.12), {}),
    ("Had you ever wondered about this before? And when was the last time you saw a really dark sky? Tell me in the comments.", V("stars-bg", 26.0, 1.1),
     {"captions": False, "overlays": [RM("ending", 0.05)]}),
]

CHAPTERS = [CH1, CH2, CH3, CH4, CH5, CH6, CH7, CH8, CH9, CH10]

# Blackboard transition grammar: a "twinkle" star-burst into every chalk card, quiet dissolves ("blur") and plain cuts
# between footage. No swipe, page, heat, flare, strike or sink: those were the last videos.
TRANS_SFX = {"twinkle": "sparkle", "blur": "swoosh", "dip": "tunnel"}
CH_AMB = {1: ("crickets", 0.05), 7: ("room-tone", 0.04), 10: ("crickets", 0.05)}


def kind(v):
    return "img" if "img" in v else "video" if "video" in v and not v["video"].startswith("motion/") else "mg"


def auto(shots):
    out, prev, n = [], None, 0
    for sh in shots:
        sh = dict(sh)
        k = kind(sh["v"])
        if sh.pop("chapter", False):
            sh.setdefault("in", "twinkle")
            sh.setdefault("pause_before", 0.35)
            sh["captions"] = False
            sh["sfx"] = [{"name": "sparkle", "at": 0.3, "gain": 0.4}] + sh.get("sfx", [])
        if "in" not in sh and prev:
            n += 1
            sh["in"] = ("twinkle" if prev != "mg" else "cut") if k == "mg" and sh["v"].get("mg") != "kinetic" else \
                "cut" if k == "mg" else \
                ["cut", "blur", "cut"][n % 3] if prev == "mg" else \
                ["cut", "blur", "cut", "cut", "blur", "cut"][n % 6]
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
    tl_path = HERE / "../output/darksky-full_work/timeline.json"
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
            sh.setdefault("grade", "indigo")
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
    spec = {"out": "../output/darksky-full.mp4", "audio": takes(), "take_gap": 0.4, "speed": 1.0,
            "music_cues": cues, "music_volume": 0.34, "fade_out": 2.5, "progress": True,
            "look": {"captions": "chalk", "accent": [255, 168, 200], "grade": "indigo"}, "shots": shots}
    (HERE / "video.json").write_text(json.dumps(spec, indent=1, ensure_ascii=False))
    n_img = sum(1 for s in shots if kind(s["v"]) == "img")
    n_vid = sum(1 for s in shots if kind(s["v"]) == "video")
    n_ov = sum(1 for s in shots for o in s.get("overlays", []) if o["mg"] == "clip")
    print(f"{len(shots)} shots: {n_img} AI images, {n_vid} stock videos, {len(shots) - n_img - n_vid} motion-graphic shots, "
          f"{n_ov} Remotion overlays; {len(cues)} music cues")


if __name__ == "__main__":
    main()
