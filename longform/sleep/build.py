"""Build video.json for "How Long Could You Survive Without Sleep?" (~12 min).
A case file, not a countdown: Randy Gardner's eleven sleepless days (1963–64) read entry by entry from the log his
classmates kept, interleaved with "what we know now" lab notes that explain what was happening in his brain. Case-file
look: "marker" captions (white words, yellow highlighter swipe on the active word), warm desk-lamp "tungsten" grade, a
paper "page" transition into every log entry / index card / chart, typed log-entry chapter cards, serial-sevens and
hours-awake-vs-blood-alcohol cards, real Mixkit footage (no AI images), real ticking / room-tone sound.
Usage: python3 build.py  ->  video.json
"""
import json
import re
from pathlib import Path

HERE = Path(__file__).parent
ORANGE = [255, 226, 90]   # highlighter yellow for kinetic words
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
OPEN = "sad"   # kola opened on echoes; this opens quietly at a new point in silent-descent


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


TICK = lambda at, g=0.4: {"name": "tick", "at": at, "gain": g}

CH1 = [
    ("This is the strangest science fair project I've ever read about.", V("writing-sheet", 0.5, 1.1), {"punch": True}),
    ("San Diego, the winter of nineteen sixty three.", V("friends-sunset", 1.0, 1.08), {}),
    ("Three teenagers from Point Loma High School are trying to think of something that will win.", V("campfire", 1.0, 1.1), {}),
    ("One of them suggests they find out what happens to a person who doesn't sleep.", V("ceiling-stare", 2.0, 1.08), {}),
    ("At all.", V("clock-close", 1.0, 1.1), {"in": "cut", "sfx": [TICK(0.1)]}),
    ("For as long as possible.", V("hourglass", 1.0, 1.08), {}),
    ("The record at the time was two hundred and sixty hours, set by a radio presenter in Hawaii.", HF("i_record"), {"captions": False, "in": "page"}),
    ("So that's the target.", V("clock-wall", 1.0, 1.1), {"sfx": [TICK(0.2)]}),
    ("The volunteer is a seventeen year old called Randy Gardner.", HF("l_file"), {"captions": False, "in": "page"}),
    ("His two classmates, Bruce McAllister and Joe Marciano, will keep him awake and keep a log.", V("writing-sheet", 4.0, 1.15), {}),
    ("That log is basically a case file.", V("doctor-record", 2.0, 1.1), {}),
    ("And I want to go through it with you, entry by entry, because what happened to Randy over those eleven days is still one of the best windows we have into a question that sounds simple.",
     V("night-window", 1.0, 1.08), {}),
    ("How long can a human being actually survive without sleep?", V("insomnia-portrait", 3.0, 1.08),
     {"captions": False, "overlays": [RM("title", 0.05)], "sfx": [{"name": "impact", "at": 0.1, "gain": 0.5}]}),
]

CH2 = [
    ("The experiment starts just after Christmas, during the school break.", HF("l_easy"), CHAP({"music": "intrigue"})),
    ("The first day is fine.", V("friends-sunset", 6.0, 1.1), {}),
    ("Of course it is.", V("campfire", 5.0, 1.12), {"in": "cut"}),
    ("You've probably done it yourself, an all-nighter for an exam or a long flight.", V("exhausted-night", 2.0, 1.08), {}),
    ("Randy's tired, a little giddy, but he's a healthy teenager running on adrenaline and the fun of doing something a bit stupid with his friends.",
     V("basketball-dribble", 1.0, 1.08), {}),
    ("By the second morning, the log starts to change.", V("writing-sheet", 6.0, 1.15), {}),
    ("He finds it harder to focus his eyes.", V("face-rub", 2.0, 1.1), {}),
    ("Things he does without thinking, like reading or watching television, start to take effort.", V("insomnia-phone", 1.0, 1.08), {}),
    ("The boys keep him moving.", V("basketball-dribble", 8.0, 1.12), {}),
    ("Walks.", V("road-dawn", 2.0, 1.1), {"in": "cut"}),
    ("Basketball.", V("basketball-ring", 0.5, 1.08), {"in": "cut"}),
    ("Loud music.", V("arcade-kids", 2.0, 1.1), {"in": "cut"}),
    ("Every time he sits still, the danger is that his eyes just close.", V("sleepy-window", 1.0, 1.1), MUFFLE),
    ("The nights are the worst.", V("night-window", 4.0, 1.12), {}),
    ("The house goes quiet, his friends are flagging too, and there's nothing to do but wait for the sun.", V("insomnia-walk", 2.0, 1.08), {}),
    ("If you've ever been awake at four in the morning and felt that strange, heavy, slightly unreal feeling,", V("clock-wall", 4.0, 1.15), {"sfx": [TICK(0.3, 0.3)]}),
    ("imagine choosing to stay there, night after night.", V("full-moon", 3.0, 1.1), {}),
]

CH3 = [
    ("Let me step out of nineteen sixty four for a second, because there's something going on in Randy's head that nobody in that house could see.",
     HF("n_press"), CHAP({"music": "confident"})),
    ("From the moment you wake up, a chemical called adenosine slowly builds up in your brain.", V("brain-model", 1.0, 1.08), {}),
    ("Think of it as a pressure gauge for sleep.", K("A PRESSURE GAUGE", ("FOR SLEEP", "accent"), times=[0.0, "@sleep"]), {}),
    ("The longer you're awake, the higher it climbs, and the sleepier you feel.", V("hourglass", 4.0, 1.12), {}),
    ("Sleep is what drains it back down.", V("boy-sleeping", 1.0, 1.08), {}),
    ("Coffee works by blocking the receptors that adenosine plugs into.", V("coffee-beans", 2.0, 1.08), {}),
    ("It doesn't remove the pressure.", V("coffee-pour", 2.0, 1.1), {"in": "cut"}),
    ("It just covers up the gauge.", K("IT COVERS", ("THE GAUGE.", "accent"), times=[0.0, "@gauge"]), {}),
    ("Randy's gauge has been climbing for two days with nowhere to go.", V("exhausted-night", 8.0, 1.12), {}),
    ("And scientists have tried to put a number on what that does to you.", V("lab-tubes", 2.0, 1.08), {}),
    ("After about seventeen to nineteen hours awake, people in driving and reaction tests perform about as badly as someone with a blood alcohol level of point zero five percent.",
     HF("bac"), {"captions": False, "in": "page"}),
    ("That's already over the legal driving limit in a lot of countries.", V("night-drive", 2.0, 1.08), {}),
    ("Stay up for a full twenty four hours, and you're close to point one.", HF("bac", 4.0), {"captions": False, "in": "cut"}),
    ("So by the start of day two, Randy is, functionally, drunk.", V("face-rub", 10.0, 1.12), {"sfx": [{"name": "bass", "at": "@drunk"}]}),
    ("And he's got nine days to go.", K("NINE DAYS", ("TO GO.", "accent"), times=[0.0, "@go"], size=170), MUFFLE),
]

CH4 = [
    ("By day three and four, the log gets darker.", HF("l_crack"), CHAP({"music": "tense"})),
    ("Randy is moody and irritable.", V("insomnia-restless", 1.0, 1.1), {}),
    ("He feels sick.", V("face-rub", 16.0, 1.15), {"in": "cut"}),
    ("He can't concentrate.", V("insomnia-bed", 2.0, 1.1), {"in": "cut"}),
    ("His short term memory starts slipping, the kind of thing where you walk into a room and have no idea why you're there, except it's happening constantly.",
     V("insomnia-walk", 8.0, 1.12), {}),
    ("And then the hallucinations start.", V("candle", 2.0, 1.12), {"sfx": [{"name": "glitch-hit", "at": "@hallucinations", "gain": 0.35}]}),
    ("The accounts from that time describe him seeing things that aren't there, and getting paranoid, suspicious of the very people trying to help him.",
     V("rain-window", 3.0, 1.12), {"amb": {"name": "horror", "gain": 0.12}}),
    ("In one well-known story, he becomes convinced, for a while, that he's a famous professional football player.", V("night-window", 6.0, 1.15), {}),
    ("Remember, this is a teenager who was completely normal a few days earlier.", V("friends-sunset", 12.0, 1.12), {}),
    ("Nothing has been done to him.", V("yawn-dark", 2.0, 1.1), {}),
    ("No drugs, no injury.", V("patient-bed", 2.0, 1.1), {"in": "cut"}),
    ("The only thing that's changed is that he hasn't slept.", K("HE HASN'T", ("SLEPT.", "accent"), times=[0.0, "@slept"], size=170), {**DROP, "sfx": [{"name": "bass", "at": "@slept"}]}),
    ("We now have a good idea why.", V("brain-scan", 1.0, 1.08), {}),
    ("In two thousand and seven, researchers scanned the brains of people who had been kept awake for about a day and a half, and showed them upsetting pictures.",
     V("brain-model", 5.0, 1.12), {}),
    ("The brain's alarm centre, the amygdala, reacted about sixty percent more strongly than in people who had slept.", HF("i_amyg"), {"captions": False, "in": "page"}),
    ("And the connection to the front of the brain, the part that normally calms that alarm down, had weakened.", V("brain-scan", 6.0, 1.15), {}),
    ("A tired brain is a brain with the brakes cut.", K("A BRAIN WITH", ("THE BRAKES CUT.", "accent"), times=[0.0, "@brakes"]), MUFFLE),
]

CH5 = [
    ("Around this point, something unusual happens.", HF("l_sci"), CHAP({"music": "intrigue"})),
    ("A newspaper story about the experiment reaches a young sleep researcher at Stanford University called William Dement.", V("writing-sheet", 2.0, 1.12),
     {"overlays": [RM("c_dement", "@william")]}),
    ("Dement is fascinated.", V("microscope", 2.0, 1.1), {}),
    ("Nobody has ever been able to watch a human go this long without sleep up close.", V("ceiling-stare", 10.0, 1.12), {}),
    ("So he drives down to San Diego to see it for himself.", V("road-dawn", 8.0, 1.1), {}),
    ("He becomes part of the team.", V("doctor-record", 8.0, 1.12), {}),
    ("And so does a doctor from the US Navy, Lieutenant Commander John Ross, who keeps an eye on Randy's health.", V("heart-monitor", 1.0, 1.08),
     {"overlays": [RM("c_ross", "@lieutenant")]}),
    ("Dement helps keep him awake through the worst stretches of the night, when the boys are running out of energy too.", V("city-night", 1.0, 1.08), {}),
    ("They play basketball.", V("basketball-ring", 2.0, 1.12), {"in": "cut"}),
    ("They play pinball.", V("arcade-kids", 6.0, 1.12), {"in": "cut"}),
    ("And here's the bit that's always stuck with me.", V("clock-approach", 1.0, 1.08), {}),
    ("Even deep into the experiment, Randy keeps beating Dement at pinball.", V("arcade-kids", 10.0, 1.15), {"sfx": [{"name": "pop", "at": "@beating", "gain": 0.4}]}),
    ("Which is exactly why this case is so confusing.", V("insomnia-portrait", 10.0, 1.12), {}),
    ("Depending on who you ask, Randy is either holding up remarkably well, or falling apart.", K("HOLDING UP", ("OR FALLING APART?", "accent"), times=[0.0, "@falling"]), MUFFLE),
]

CH6 = [
    ("There's a word for what was probably happening, and it explains a lot.", HF("n_micro"), CHAP({"music": "confident"})),
    ("Microsleeps.", K(("MICROSLEEPS.", "accent"), size=180), {"in": "cut", "sfx": [{"name": "bass", "at": 0.05}]}),
    ("When the pressure to sleep gets high enough, the brain stops asking permission.", V("sleepy-window", 4.0, 1.12), {}),
    ("Small patches of it, or sometimes the whole thing, switch off for a few seconds at a time.", V("brain-scan", 3.0, 1.12), {}),
    ("Your eyes can stay open.", V("insomnia-phone", 6.0, 1.15), {}),
    ("You can be standing up.", V("insomnia-walk", 14.0, 1.12), {"in": "cut"}),
    ("You often don't notice it happened.", V("yawn-dark", 6.0, 1.12), {}),
    ("So Randy could rally for a game of pinball, pour all his attention into it for a few minutes, and look fine.", V("arcade-kids", 4.0, 1.1), {}),
    ("Then, in the quiet moments, parts of his brain were likely slipping into sleep, without anyone, including Randy, realising.", V("asleep-mouth", 1.0, 1.08), {}),
    ("That's one of the reasons this kind of record is so hard to measure.", V("heart-monitor", 6.0, 1.12), {}),
    ("Unless someone is watching your brain activity the whole time, you can't really be sure a person has been awake for every single second.", V("brain-scan", 8.0, 1.12), {}),
    ("It's also why tired driving is so dangerous.", V("wheel-drowsy", 0.5, 1.08), {}),
    ("A four second microsleep at motorway speed means travelling the length of a football pitch with nobody in control.", HF("i_micro"),
     {"captions": False, "in": "page", "sfx": [{"name": "swoosh-fast", "at": 1.0, "gain": 0.5}]}),
]

CH7 = [
    ("By the last days, Ross's notes describe serious changes.", HF("l_day11"), CHAP({"music": "tense"})),
    ("Randy struggles to finish sentences.", V("insomnia-restless", 8.0, 1.12), {}),
    ("His speech gets slow and flat.", V("ceiling-stare", 20.0, 1.12), {}),
    ("His face loses expression.", V("insomnia-portrait", 18.0, 1.15), MUFFLE),
    ("There's one test I keep coming back to.", V("doctor-record", 14.0, 1.12), {}),
    ("On the eleventh day, Randy is asked to start at one hundred and keep subtracting seven.", HF("sevens"), {"captions": False, "in": "page"}),
    ("Ninety three, eighty six, seventy nine, and so on.", HF("sevens", 1.2), {"captions": False, "in": "cut"}),
    ("He gets as far as sixty five, and stops.", HF("sevens", 3.0), {"captions": False, "in": "cut", **DROP}),
    ("When they ask him why, he says he's forgotten what he was doing.", HF("sevens", 4.4), {"captions": False, "in": "cut"}),
    ("And then, early in January nineteen sixty four, after two hundred and sixty four hours and about twenty five minutes awake, it's over.", HF("i_final"),
     {"captions": False, "in": "page", "overlays": [RM("s_record", "@over")]}),
    ("Eleven days.", K(("ELEVEN DAYS.", "accent"), size=180), {"in": "cut"}),
    ("A new world record.", V("friends-sunset", 3.0, 1.1), {}),
    ("At a press conference, Randy actually speaks quite clearly.", V("city-night", 6.0, 1.12), {}),
    ("He says he wanted to prove that bad things didn't happen if you went without sleep.", K("BAD THINGS", ("DIDN'T HAPPEN.", "accent"), times=[0.0, "@didn't"]), {}),
    ("Then he's taken to a hospital, and he sleeps for fourteen hours and forty six minutes.", HF("i_recov"), {"captions": False, "in": "page"}),
]

CH8 = [
    ("So if Randy recovered, does that mean sleep isn't that important?", HF("n_why"), CHAP({"music": "intrigue"})),
    ("No.", K(("NO.", "accent"), size=200), {"in": "cut"}),
    ("And this is where the case file gets bigger than one teenager.", V("night-window", 8.0, 1.12), {}),
    ("In the twenty tens, researchers watching the brains of sleeping mice found that during deep sleep, fluid flows through the brain much more strongly, washing away waste products that build up during the day.",
     V("cells", 1.0, 1.08), {"overlays": [RM("c_glymph", "@researchers")]}),
    ("Including proteins linked to Alzheimer's disease.", V("brain-model", 9.0, 1.12), {}),
    ("Your brain, it turns out, does its cleaning at night.", V("boy-sleeping", 3.0, 1.12), {}),
    ("And sleep isn't only about the brain.", V("heart-monitor", 10.0, 1.1), {}),
    ("In one study, a single short night cut the activity of the immune cells that hunt viruses and tumours by about a quarter.", HF("i_immune"), {"captions": False, "in": "page"}),
    ("In the nineteen eighties, experiments with rats that were kept awake found they all died, usually within a few weeks.", HF("i_rats"), {"captions": False, "in": "page"}),
    ("For decades, nobody could say exactly what killed them.", V("rat-grey", 2.0, 1.12), {}),
    ("In twenty twenty, a team at Harvard found a big clue.", V("lab-tubes", 6.0, 1.12), {"overlays": [RM("c_harvard", "@harvard")]}),
    ("In sleep deprived fruit flies and mice, harmful molecules built up in the gut.", V("microscope", 8.0, 1.12), {}),
    ("When the researchers gave the flies antioxidants to mop those molecules up, they lived much longer, even without sleep.", V("cells", 4.0, 1.12), {}),
    ("Then there's a very rare human disease called fatal familial insomnia.", HF("i_ffi"), {"captions": False, "in": "page"}),
    ("A faulty protein slowly damages the part of the brain that controls sleep.", V("brain-scan", 10.0, 1.15), {}),
    ("Patients gradually lose the ability to sleep at all.", V("iv-drip", 2.0, 1.1), {}),
    ("It is always fatal, usually within a couple of years of the first symptoms.", V("patient-bed", 6.0, 1.12), MUFFLE),
]

CH9 = [
    ("Here's the honest answer.", HF("l_open"), CHAP({"music": "sad"})),
    ("Nobody knows.", K(("NOBODY KNOWS.", "accent"), size=180), {"in": "cut", **DROP}),
    ("Randy's eleven days is the best documented case.", V("writing-sheet", 8.0, 1.12), {}),
    ("Other people have claimed longer.", V("clock-close", 4.0, 1.12), {}),
    ("A woman in England was reported to have gone more than eighteen days in a rocking chair marathon in the nineteen seventies.", HF("i_weston"), {"captions": False, "in": "page"}),
    ("But as the claims got longer, so did the worry.", V("insomnia-bed", 10.0, 1.12), {}),
    ("In nineteen ninety seven, Guinness World Records stopped accepting attempts, because of the risk to the people trying.", HF("i_guin"), {"captions": False, "in": "page"}),
    ("So the record books are basically frozen.", V("hourglass", 7.0, 1.12), {}),
    ("And it would be completely unethical to run the experiment properly on a person.", V("lab-tubes", 10.0, 1.12), {}),
    ("We know rats die within weeks.", V("rat-grey", 8.0, 1.12), {}),
    ("We know a disease that destroys sleep is always fatal in humans.", V("iv-drip", 12.0, 1.12), {}),
    ("Anyone trying to find the human limit would be risking their life to do it.", V("heart-monitor", 3.0, 1.12), {}),
    ("What we can say is this.", V("night-window", 2.0, 1.1), {}),
    ("You will not stay truly awake for very long, however hard you try.", V("yawn-dark", 9.0, 1.12), {}),
    ("Your brain will start stealing seconds of sleep whether you like it or not.", V("sleepy-window", 8.0, 1.12), {}),
    ("And somewhere far beyond Randy's eleven days, the body starts to fail in ways that we don't fully understand yet.", V("full-moon", 12.0, 1.1), MUFFLE),
]

CH10 = [
    ("Randy Gardner lived.", HF("l_close"), CHAP({"music": "warm"})),
    ("He went back to school, grew up, and had a normal life.", V("friends-sunset", 9.0, 1.1), {}),
    ("For decades, his record was used as proof that you could push through sleep loss and be fine.", V("exhausted-night", 14.0, 1.12), {}),
    ("But the end of the case file is the part that's stayed with me.", V("writing-sheet", 2.0, 1.15), {}),
    ("Decades later, in his sixties, Randy started having serious trouble sleeping.", V("ceiling-stare", 28.0, 1.1), {}),
    ("Real insomnia, the kind that lasted years.", V("insomnia-phone", 9.0, 1.12), {}),
    ("And he said he believed his teenage experiment was to blame.", V("insomnia-restless", 12.0, 1.15), {}),
    ("We can't prove that it was.", V("clock-wall", 6.0, 1.12), {}),
    ("But he wasn't treating it as a fun story any more.", V("night-window", 6.0, 1.15), {}),
    ("I used to be quite proud of how little sleep I could get away with.", V("desk-asleep", 1.0, 1.08), {}),
    ("Making this video changed that.", V("coffee-beans", 10.0, 1.12), {}),
    ("The scary part isn't the hallucinations on day four.", V("candle", 6.0, 1.12), {}),
    ("It's day one.", K("IT'S", ("DAY ONE.", "accent"), times=[0.0, "@day"], size=180), {"in": "cut"}),
    ("The point where you're as impaired as a drunk driver, and you feel absolutely fine.", V("night-drive", 6.0, 1.12), {}),
    ("So, here's my question for you.", V("milky-way", 1.0, 1.08), {}),
    ("What's the longest you've ever stayed awake, and what's the strangest thing that happened? Tell me in the comments.", V("full-moon", 20.0, 1.1, nosplit=True),
     {"captions": False, "overlays": [RM("ending", 0.05)]}),
    ("And then maybe go to bed.", V("boy-sleeping", 3.0, 1.1), {"sfx": [{"name": "click", "at": "@bed", "gain": 0.4}]}),
]

CHAPTERS = [CH1, CH2, CH3, CH4, CH5, CH6, CH7, CH8, CH9, CH10]

# Case-file transition grammar: a paper "page" slides in for every log entry, index card and chart; inside chapters
# hard cuts with dips and light leaks (no heat, flare, strike, sink, ripple or burn: those were the last videos).
TRANS_SFX = {"page": "swoosh", "dip": "tunnel", "leak": "sweep", "slide": "swoosh-fast", "zoom": "sweep"}
CH_AMB = {1: ("room-tone", 0.2), 2: ("room-tone", 0.22), 3: ("room-tone", 0.15), 4: ("room-tone", 0.2), 5: ("room-tone", 0.18),
          6: ("room-tone", 0.15), 7: ("room-tone", 0.22), 8: ("room-tone", 0.15), 9: ("low-drone", 0.04), 10: ("crickets", 0.05)}


def kind(v):
    return "img" if "img" in v else "video" if "video" in v and not v["video"].startswith("motion/") else "mg"


def auto(shots):
    out, prev, n = [], None, 0
    for sh in shots:
        sh = dict(sh)
        k = kind(sh["v"])
        if sh.pop("chapter", False):
            sh.setdefault("in", "page")
            sh.setdefault("pause_before", 0.35)
            sh["captions"] = False
            sh["sfx"] = [{"name": "typing", "at": 1.6, "gain": 0.35}, {"name": "click", "at": 0.6, "gain": 0.4}] + sh.get("sfx", [])
        if "in" not in sh and prev:
            n += 1
            sh["in"] = ("page" if prev != "mg" else "cut") if k == "mg" and sh["v"].get("mg") != "kinetic" else \
                "cut" if k == "mg" else \
                ["cut", "leak", "cut", "dip"][n % 4] if prev == "mg" else \
                ["cut", "dip", "cut", "leak", "cut", "cut", "dip", "leak"][n % 8]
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
    tl_path = HERE / "../output/sleep-full_work/timeline.json"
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
            sh.setdefault("grade", "tungsten")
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
    spec = {"out": "../output/sleep-full.mp4", "audio": takes(), "take_gap": 0.4, "speed": 1.0,
            "music_cues": cues, "music_volume": 0.34, "fade_out": 2.5, "progress": True,
            "look": {"captions": "marker", "accent": [255, 226, 90], "grade": "tungsten"}, "shots": shots}
    (HERE / "video.json").write_text(json.dumps(spec, indent=1, ensure_ascii=False))
    n_img = sum(1 for s in shots if kind(s["v"]) == "img")
    n_vid = sum(1 for s in shots if kind(s["v"]) == "video")
    n_ov = sum(1 for s in shots for o in s.get("overlays", []) if o["mg"] == "clip")
    print(f"{len(shots)} shots: {n_img} AI images, {n_vid} stock videos, {len(shots) - n_img - n_vid} motion-graphic shots, "
          f"{n_ov} Remotion overlays; {len(cues)} music cues")


if __name__ == "__main__":
    main()
