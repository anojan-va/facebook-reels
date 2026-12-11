"""Build parts/partN.json for "Why Being Alone Feels Louder After a Breakup" (slow, quiet essay, no list).

Editing style (the 10th look): cool grade, underline captions, slim progress bar, soft blurs between pictures, push into
graphics, few graphics and long calm shots; quiet imagery of an apartment. Usage: python3 build.py
"""
import json
import re
from pathlib import Path

HERE = Path(__file__).parent


def I(n, f=(.5, .5), z=1.1, **kw):
    return {"img": f"../img/q-{n}.jpg", "focus": list(f), "zoom": z, **kw}


def S(n, f=(.5, .5), z=1.0, **kw):   # slow push on an image
    return I(n, f, z, to_zoom=round(z * 1.25, 2), drift=0, **kw)


def V(n, st=1.0, z=1.08, **kw):
    return {"video": f"../stock/{n}.mp4", "start": st, "zoom": z, **kw}


def K(*lines, times=None, **kw):
    lines = [[l, "white"] if isinstance(l, str) else list(l) for l in lines]
    return {"mg": "kinetic", "lines": lines, "times": times or [0.0] * len(lines), **kw}


def M(*lines, mark=None, times=None, **kw):
    return {"mg": "marker", "lines": list(lines), "mark": mark or [lines[-1]], "times": times or [0.0] * len(lines), **kw}


def LT(title, sub, at=0.1):
    return {"mg": "lower_third", "title": title, "sub": sub, "at": at}


def TITLE(text, at, y=0.78):
    return {"mg": "title", "text": text, "at": at, "y": y, "size": 96}


TRACKS = {"sad": ("../../../reels/audio/music/silent-descent.mp3", 50.0),
          "intrigue": ("../../../reels/audio/music/echoes.mp3", 140.0),
          "warm": ("../../../reels/audio/music/fifth-of-february.mp3", 20.0)}

P1 = [
    ("Nothing in your apartment has changed.", S("apt-empty", (.5, .5), 1.0), {"sfx": ["hook"], "music": "sad", "punch": True}),
    ("The couch is where it was. The mug is still on the shelf.", S("mug-shelf", (.5, .55), 1.0), {}),
    ("The light still comes through the window at the same angle, at the same time of day.", S("light-floor", (.5, .5), 1.0), {}),
    ("And yet the place has never been this loud.", K("AND YET", ("NEVER THIS LOUD.", "yellow"), times=[0.0, "@never"]), {}),
    ("It isn't a sound you can point to.", S("hands-ears", (.5, .5), 1.0), {}),
    ("The fridge hums, a neighbour's door closes, a car goes by outside,", V("rain-traffic", 2.0), {}),
    ("and each of them seems to arrive from a great distance, through a silence that has a shape.", S("fading-waves", (.5, .5), 1.0), {}),
    ("It has the shape of the person who used to make a different kind of noise in this room.", S("hallway-door", (.5, .5), 1.0), {}),
    ("Footsteps. A phone call in the next room.", K("FOOTSTEPS.", "A PHONE CALL.", times=[0.0, "@phone"]), {}),
    ("Someone saying your name from the kitchen, not because it mattered, just because they could.", S("kitchen-call", (.5, .5), 1.0), {}),
    ("This video is about that.", V("man-shadows", 1.0), {}),
    ("Not how to fix the silence, or how to fill it.", K("NOT HOW TO FIX", "THE SILENCE.", times=[0.0, "@silence"]), {}),
    ("Only why, after a breakup, being alone starts to feel louder than it ever did before you met them,", S("couch-dent", (.5, .5), 1.0), {}),
    ("and why it was never really quiet in the first place.", V("window-night", 1.0), {}),
    ("Take your time with this one. There's no list, and there's no hurry.", V("coffee-cup", 2.0), {}),
]

P2 = [
    ("Start with something simple.", V("mug-sip", 1.0), {"music": "sad"}),
    ("Being alone is not new to you.", S("still-here", (.5, .5), 1.0), {}),
    ("Before this person, you spent plenty of evenings by yourself, and most of them were fine.", V("pour-water", 1.0), {}),
    ("Some were even good.", S("mug-shelf", (.3, .55), 1.3), {}),
    ("So why does this solitude feel so different?", K("WHY DOES THIS", ("FEEL SO DIFFERENT?", "yellow"), times=[0.0, "@feel"]), {}),
    ("Because it isn't the same kind of alone.", S("couch-dent", (.5, .5), 1.0), {}),
    ("Before, you were alone in a space where nobody was expected.", V("window-night", 4.0), {}),
    ("Now you're alone in a space where somebody is expected, by your habits, by your body,", S("bump-wall", (.5, .5), 1.0), {}),
    ("by the part of your mind that still reaches for two cups without asking you.", S("two-cups", (.5, .5), 1.0), {}),
    ("Over months and years, a relationship becomes a kind of background architecture.", S("architecture", (.5, .5), 1.0), {}),
    ("The time they usually got home.", S("doorway-six", (.5, .5), 1.0), {}),
    ("The way a weekend had a shape, because two people were shaping it.", V("sunset-window", 3.0), {}),
    ("All the small questions you never had to answer alone: what shall we eat, what shall we watch, did you hear that?",
     K("WHAT SHALL WE EAT?", "WHAT SHALL WE WATCH?", ("DID YOU HEAR THAT?", "yellow"), times=[0.0, "@watch", "@hear"]), {}),
    ("When the person leaves, the architecture stays.", S("architecture", (.7, .55), 1.3), {}),
    ("Your mind keeps walking through rooms that are no longer there, and keeps bumping into the walls.", S("bump-wall", (.55, .45), 1.25), {}),
    ("That bump is the noise.", K("THAT BUMP", ("IS THE NOISE.", "yellow"), times=[0.0, "@noise"]), {}),
    ("The silence isn't what's loud.", V("moon", 5.0), {}),
    ("It's the expectation hitting nothing, again and again, all day.", M("THE EXPECTATION", "HITTING NOTHING.", mark=["HITTING NOTHING."], times=[0.0, "@hitting"]), {}),
]

P3 = [
    ("There's a piece of research that puts a name to this.", V("notes", 1.0), {"music": "intrigue"}),
    ("In 2010, a psychologist named Erica Slotter and her colleagues, Wendi Gardner and Eli Finkel,", S("mirror-q", (.5, .5), 1.0),
     {"overlays": [LT("SLOTTER, GARDNER & FINKEL (2010)", "How a breakup changes the sense of self", at="@colleagues")]}),
    ("followed people through the end of a relationship and asked a very simple kind of question:", S("long-walk", (.5, .5), 1.0), {}),
    ("how clearly do you know who you are?", K("HOW CLEARLY DO YOU", ("KNOW WHO YOU ARE?", "yellow"), times=[0.0, "@know"]), {}),
    ("They found that after a breakup, people's sense of who they were became less clear and less stable.", S("blur-self", (.5, .5), 1.0), {}),
    ("The researchers called it a drop in self-concept clarity.", K("A DROP IN", ("SELF-CONCEPT CLARITY.", "yellow"), times=[0.0, "@drop"]), {}),
    ("And it was strongest in people whose relationship had been a big part of how they saw themselves.", V("mug-sip", 8.0), {}),
    ("Think about what that means in a quiet room.", S("plain-room", (.5, .5), 1.0), {}),
    ("When you were together, a lot of your sense of self was held up from outside.", S("held-strings", (.5, .5), 1.0), {}),
    ("By their reactions, by the inside jokes, by the way they described you to other people.",
     K("THEIR REACTIONS.", "THE INSIDE JOKES.", ("HOW THEY DESCRIBED YOU.", "yellow"), times=[0.0, "@inside", "@way"]), {}),
    ("Now nobody is holding that up, and you're left alone with a self that has gone a little blurry.", S("blur-self", (.5, .5), 1.3), {}),
    ("So the quiet isn't empty.", V("window-night", 12.0), {}),
    ("It's full of a question you haven't had to ask for a long time.", S("floor-question", (.5, .5), 1.0), {}),
    ("Who am I, when nobody is watching me be me?", K("WHO AM I, WHEN NOBODY", ("IS WATCHING ME BE ME?", "yellow"), times=[0.0, "@watching"]), {}),
]

P4 = [
    ("Now add a second problem.", V("man-shadows", 1.0), {"music": "intrigue"}),
    ("Most of us are surprisingly bad at being alone with our own thoughts, even when nothing is wrong.", S("thought-loops", (.5, .5), 1.0), {}),
    ("In 2014, a team led by Timothy Wilson at the University of Virginia asked people to sit in a plain, empty room for a few minutes with nothing to do.",
     S("plain-room", (.5, .5), 1.0), {"overlays": [LT("WILSON & TEAM (2014)", "University of Virginia: alone with your thoughts", at="@team")]}),
    ("No phone, no book, no music. Just their own minds.", K("NO PHONE.", "NO BOOK.", "NO MUSIC.", ("JUST THEIR OWN MINDS.", "yellow"), times=[0.0, "@book", "@music", "@just"]), {}),
    ("Most of them said they didn't enjoy it.", S("plain-room", (.5, .62), 1.5), {}),
    ("And then came the odd part.", K("THEN CAME THE", ("ODD PART.", "yellow"), times=[0.0, "@odd"]), {}),
    ("In one experiment, the researchers gave people a button that would deliver a mild electric shock, a shock they had already said they'd pay to avoid.", S("shock-button", (.5, .5), 1.0), {}),
    ("A surprising number of them pressed it, rather than keep sitting there with nothing.", I("shock-button", (.55, .45), 1.7, drift=0.03), {"in": "cut"}),
    ("Now picture that same plain room, but with a breakup in it.", S("plain-room", (.4, .5), 1.0), {}),
    ("The thoughts waiting for you aren't neutral thoughts. They're the loudest ones you own.", K("NOT NEUTRAL THOUGHTS.", ("THE LOUDEST ONES YOU OWN.", "yellow"), times=[0.0, "@loudest"]), {}),
    ("What happened. What you said. What you should have said.", K("WHAT HAPPENED.", "WHAT YOU SAID.", ("WHAT YOU SHOULD HAVE SAID.", "yellow"), times=[0.0, 0.9, 1.8]), {}),
    ("Whether they're okay, whether they're already fine.", S("thought-loops", (.5, .45), 1.1), {}),
    ("That's why the evenings feel the way they do.", V("city-deck", 6.0), {}),
    ("It's not a flaw in you. It's how a mind works.", S("couch-dent", (.7, .5), 1.4), {}),
    ("A mind with nothing to do goes looking for something to chew on, and right now the only thing in the pantry is this.", S("pantry-jar", (.5, .5), 1.0), {}),
]

P5 = [
    ("Notice when it's loudest.", V("window-night", 7.0), {"music": "sad"}),
    ("It's rarely at noon on a busy Tuesday.", V("city-deck", 1.0), {}),
    ("It's the doorway at six o'clock, when you come home and nobody asks about your day.", S("doorway-six", (.5, .5), 1.0), {}),
    ("It's Sunday afternoon.", S("sunday-sofa", (.5, .5), 1.0), {}),
    ("It's the minute before you fall asleep, when the day finally lets go of you and there's nothing left between you and the thoughts.", S("bed-ceiling", (.5, .5), 1.0), {}),
    ("These aren't random.", K("THESE AREN'T", ("RANDOM.", "yellow"), times=[0.0, "@random"]), {}),
    ("They're the exact hours that used to belong to someone.", V("sunset-window", 8.0), {}),
    ("The hours the relationship lived in.", S("apt-empty", (.3, .5), 1.2), {}),
    ("A habit doesn't disappear on the day a relationship ends.", K("A HABIT DOESN'T", "DISAPPEAR.", times=[0.0, "@disappear"]), {}),
    ("It waits.", K(("IT WAITS.", "yellow")), {}),
    ("Your body keeps the old schedule long after your life has torn it up.", S("hallway-door", (.5, .5), 1.2), {}),
    ("At six o'clock the old reflex fires: tell them about the day. Share the funny thing. Check whether they've texted.", S("reflex-turn", (.5, .5), 1.0), {}),
    ("And the reflex finds an empty room.", I("reflex-turn", (.75, .5), 1.7, drift=0.03), {"in": "cut"}),
    ("Each time that happens, it feels like a fresh loss.", V("rain-traffic", 9.0), {}),
    ("But it isn't fresh.", K("BUT IT ISN'T", ("FRESH.", "yellow"), times=[0.0, "@fresh"]), {}),
    ("It's an old signal arriving at an address that no longer exists.", S("signal-lot", (.5, .5), 1.0), {}),
    ("And signals like that fade.", {"mg": "wave", "label": "THE SIGNAL FADES", "run": 2.6}, {}),
    ("Slowly, unevenly, and usually when you've stopped watching for it.", S("fading-waves", (.5, .5), 1.0), {}),
    ("But they do fade.", K("BUT THEY DO", ("FADE.", "yellow"), times=[0.0, "@fade"]), {}),
]

P6 = [
    ("Most of us react to all this in the same way.", V("man-shadows", 4.0), {"music": "intrigue"}),
    ("We make more noise.", K("WE MAKE", ("MORE NOISE.", "yellow"), times=[0.0, "@more"]), {}),
    ("The television stays on all day. The music goes up.", S("tv-noise", (.5, .5), 1.0), {}),
    ("We scroll until our eyes sting.", V("texting", 1.0), {}),
    ("We say yes to every plan, we text everyone we know, we stay out later than we want to,", V("balcony-night", 1.0), {}),
    ("just so we don't have to walk back into that apartment at the end of the night.", S("night-street", (.5, .5), 1.0), {}),
    ("And a little of that is fine.", V("walk-music", 1.0), {}),
    ("Noise is a kind of first aid.", K("NOISE IS A KIND", ("OF FIRST AID.", "yellow"), times=[0.0, "@first"]), {}),
    ("There's no shame in leaving a podcast on while you cook.", S("cooking", (.5, .5), 1.0), {}),
    ("But there's a quieter cost.", V("window-night", 10.0), {}),
    ("When you fill every gap, you never find out that the gap is survivable.", S("light-floor", (.6, .6), 1.2), {}),
    ("The silence stays a monster precisely because you never look at it long enough to see that it's only a room.", I("hands-ears", (.5, .45), 1.5, to_zoom=1.25, drift=0), {}),
    ("And some noise isn't neutral at all.", K("SOME NOISE ISN'T", ("NEUTRAL AT ALL.", "red"), times=[0.0, "@neutral"]), {}),
    ("Checking their profile. Playing the songs you shared. Reading old messages at midnight.",
     K("CHECKING THEIR PROFILE.", "PLAYING YOUR SONGS.", ("READING OLD MESSAGES.", "red"), times=[0.0, "@playing", "@reading"]), {}),
    ("Those don't fill the silence. They pipe the person straight into it.", S("phone-pipe", (.5, .5), 1.0), {}),
    ("You're not escaping the quiet. You're furnishing it with the exact thing that's missing.",
     M("NOT ESCAPING THE QUIET.", "FURNISHING IT WITH WHAT'S MISSING.", mark=["FURNISHING IT WITH WHAT'S MISSING."], times=[0.0, "@furnishing"]), {}),
    ("So the question isn't how to get rid of the silence.", S("couch-dent", (.65, .5), 1.2), {}),
    ("It's what kind of company you're keeping inside it.", K("WHAT KIND OF COMPANY", ("ARE YOU KEEPING?", "yellow"), times=[0.0, "@keeping"]), {}),
]

P7 = [
    ("What helps is smaller than you'd think, and it doesn't come in steps.", V("coffee-cup", 6.0), {"music": "warm"}),
    ("It starts with letting the quiet be a little less of an enemy.", S("still-here", (.5, .55), 1.4), {}),
    ("Sit in it for ten minutes, on purpose,", {"mg": "timer", "seconds": 600, "label": "TEN MINUTES", "end_label": "NO SCREEN", "run": 2.2}, {}),
    ("with a window open and something warm to drink, and no screen.", S("window-sit", (.5, .5), 1.0), {}),
    ("Not to meditate, not to get over anything.", K("NOT TO MEDITATE.", "NOT TO GET OVER ANYTHING.", times=[0.0, "@get"]), {}),
    ("Only to find out that you can.", K("ONLY TO FIND OUT", ("THAT YOU CAN.", "yellow"), times=[0.0, "@that"]), {}),
    ("The first few evenings it will feel like standing in a draught.", S("loud-bed", (.5, .5), 1.0), {}),
    ("Then one day it won't feel like very much at all.", V("sunset-window", 12.0), {}),
    ("Then you start to give the hours back to yourself.", K("GIVE THE HOURS", ("BACK TO YOURSELF.", "yellow"), times=[0.0, "@back"]), {}),
    ("The six o'clock hour that used to belong to two people becomes yours.", I("doorway-six", (.3, .5), 1.5, drift=0.03), {}),
    ("You cook something you like.", S("cooking", (.5, .5), 1.0), {}),
    ("You walk the long way home.", S("long-walk", (.5, .5), 1.0), {}),
    ("You call someone who knew you before.", S("call-friend", (.5, .5), 1.0), {}),
    ("Not as a cure, but as a way of telling the old reflex that the address has changed.", S("signal-lot", (.7, .6), 1.3), {}),
    ("And slowly the blurry self begins to take shape again.", S("sketch-self", (.5, .5), 1.0), {}),
    ("Not the old one.", V("walk-alone", 4.0), {}),
    ("A new one, with your own opinions in it, your own jokes, your own habits, none of them borrowed.", S("own-shelf", (.5, .5), 1.0), {}),
    ("That's what the quiet turns out to be for, once it stops being a threat.", V("window-night", 13.0), {}),
    ("It's the room where you find out who is still here.", S("still-here", (.5, .5), 1.0), {"overlays": [TITLE("WHO IS STILL HERE", "@who", 0.66)]}),
]

P8 = [
    ("Maybe tonight is still loud.", S("loud-bed", (.5, .5), 1.0), {"music": "warm"}),
    ("That's allowed.", K("THAT'S", ("ALLOWED.", "yellow"), times=[0.0, "@allowed"]), {}),
    ("It was always going to be, for a while.", V("moon", 8.0), {}),
    ("But I'd like you to hold on to one thing.", S("lamp-off", (.5, .5), 1.0), {}),
    ("The noise you're hearing isn't proof that something is wrong with you.", K(("NOT PROOF THAT SOMETHING", "white"), ("IS WRONG WITH YOU.", "yellow"), times=[0.0, "@wrong"]), {}),
    ("It's the sound of a bond that was real, leaving a room it used to fill.", S("bond-leaving", (.5, .5), 1.0), {}),
    ("It's loud because it mattered.", K("IT'S LOUD", ("BECAUSE IT MATTERED.", "yellow"), times=[0.0, "@because"]), {}),
    ("Give it time, and one evening you'll notice the fridge humming again, and the neighbour's door, and the car going by outside,", S("normal-sounds", (.5, .5), 1.0), {}),
    ("and they'll just be sounds.", V("rain-traffic", 14.0), {}),
    ("And if the quiet ever stops feeling like an echo and starts feeling like something you can't carry, tell someone.", S("call-friend", (.5, .5), 1.0), {}),
    ("A friend, someone in your family, or a crisis line in your country.", V("mug-sip", 5.0), {}),
    ("You don't have to be alone with the loud.", K("YOU DON'T HAVE TO BE", ("ALONE WITH THE LOUD.", "yellow"), times=[0.0, "@alone"]), {}),
    ("For now, open the window a little.", S("window-open", (.5, .5), 1.0), {}),
    ("Let the room sound like a room again.", V("sunset-window", 6.0), {}),
]

PARTS = [P1, P2, P3, P4, P5, P6, P7, P8]

SFX_FOR = {"push": "swoosh", "blur": "swoosh", "iris": "swoosh-fast", "wipe": "swoosh"}


def kind(v):
    return "img" if "img" in v else "video" if "video" in v else "mg"


def auto(shots):
    """Transition grammar for this video: push into graphics, soft blur whenever the picture type changes, cuts
    otherwise; an explicit "in" wins."""
    out, prev = [], None
    for sh in shots:
        sh = dict(sh)
        k = kind(sh["v"])
        if "in" not in sh and prev:
            sh["in"] = "push" if k == "mg" and prev != "mg" else "blur" if k != prev else "cut"
        if sh.get("in") in SFX_FOR:
            sh["sfx"] = [{"name": SFX_FOR[sh["in"]], "gain": 0.45}] + sh.get("sfx", [])
        v = sh["v"]
        if k == "mg":
            sh.setdefault("captions", False)
        for ov in sh.get("overlays", []):
            if ov["mg"] == "title":
                sh["sfx"] = sh.get("sfx", []) + [{"name": "impact", "at": ov["at"], "gain": 0.5}]
            if ov["mg"] == "lower_third":
                sh["sfx"] = sh.get("sfx", []) + [{"name": "swoosh-fast", "at": ov["at"], "gain": 0.5}]
            if ov["mg"] == "notify":
                sh["sfx"] = sh.get("sfx", []) + [{"name": "pop", "at": ov["at"], "gain": 0.6}]
        out.append(sh)
        prev = k
    return out


def words(s):
    return [re.sub(r"[^a-z0-9']", "", w.lower()) for w in s.split()]


def split_long(shots, n, limit=4.6):
    """Recut image/stock shots longer than `limit` s (from the last render's Whisper words) at the phrase break
    nearest the middle; the second half punches in on the same picture (zooms out if already tight)."""
    wj = HERE.parent / "output" / "quiet-alone" / f"part{n}_work" / "whisper.json"
    if not wj.exists():
        return shots
    ws_t = [w["start"] for w in json.loads(wj.read_text())["words"]]
    counts = [len(words(sh["text"])) for sh in shots]
    scale = len(ws_t) / sum(counts)
    starts, c = [], 0
    for k in counts:
        starts.append(ws_t[min(len(ws_t) - 1, round(c * scale))])
        c += k
    ends = starts[1:] + [ws_t[-1] + 0.6]
    out = []
    for sh, b, e in zip(shots, starts, ends):
        d, k = e - b, kind(sh["v"])
        ws = sh["text"].split()
        if d <= limit or k == "mg" or len(ws) < 6 or sh.get("punch"):
            out.append(sh)
            continue
        mid = len(ws) / 2
        cand = [i for i in range(2, len(ws) - 2) if ws[i - 1][-1] in ",.?!;:"] or list(range(2, len(ws) - 2))
        cut = min(cand, key=lambda i: abs(i - mid) - (0.6 if ws[i - 1][-1] in ",.?!;:" else 0))
        first, second = " ".join(ws[:cut]), " ".join(ws[cut:])
        tail = set(words(second))
        a = dict(sh, text=first)
        b2 = {"text": second, "in": "cut", "sfx": [{"name": "swoosh-fast", "gain": 0.3}]}
        for key in ("sfx", "overlays", "shake"):
            items = sh.get(key, [])
            mv = [x for x in items if isinstance(x.get("at") if isinstance(x, dict) else x, str)
                  and re.sub(r"[+\-][\d.]+$", "", (x["at"] if isinstance(x, dict) else x))[1:].lower() in tail]
            if items:
                a[key] = [x for x in items if x not in mv]
            if mv:
                b2[key] = b2.get(key, []) + mv
        if "voice_fx" in sh and sh["voice_fx"]["at"][1:].lower() in tail:
            b2["voice_fx"] = a.pop("voice_fx")
        v = dict(sh["v"])
        if k == "img":
            v.pop("to", None), v.pop("to_zoom", None), v.pop("drift", None)
            z = v.get("zoom", 1.1)
            v["zoom"] = round(z / 1.3, 2) if z >= 1.45 else round(min(1.6, z * 1.25), 2)
        else:
            v.update(start=round(v.get("start", 1.0) + d * cut / len(ws), 2), zoom=round(v.get("zoom", 1.08) * 1.15, 2))
        b2["v"] = v
        out += [a, b2]
    return out


def main():
    total = 0
    for n, part in enumerate(PARTS, 1):
        want = words((HERE / "parts" / f"p{n}.txt").read_text())
        got = [w for t, _, _ in part for w in words(t)]
        if want != got:
            i = next(i for i, (a, b) in enumerate(zip(want + ["<end>"], got + ["<end>"])) if a != b)
            raise SystemExit(f"part {n}: shot text differs at word {i}: script {want[i:i + 6]} vs shots {got[i:i + 6]}")
        shots = split_long(auto([{"text": t, "v": v, **ex} for t, v, ex in part]), n)
        cues, used = [], set()
        for i, sh in enumerate(shots):
            m = sh.pop("music", None)
            if m:
                cues.append({"shot": i, "music": TRACKS[m][0], **({"start": TRACKS[m][1]} if m not in used else {})})
                used.add(m)
        if not cues or cues[0]["shot"] != 0:
            raise SystemExit(f"part {n}: first shot needs a music cue")
        last = n == len(PARTS)
        spec = {"out": f"../../output/quiet-alone/part{n}.mp4", "audio": f"p{n}.wav", "speed": 1.0,
                "tail": 2.0 if last else 0.45, "music_fade": 2.0 if last else 0.5, "music_cues": cues, "music_volume": 0.28,
                **({"fade_out": 2.0} if last else {}),
                "progress": True,
                "style": {"grade": "cool", "captions": "underline", "caption_y": 0.86, "vignette": 0.45, "grain": 5},
                "shots": shots}
        (HERE / "parts" / f"part{n}.json").write_text(json.dumps(spec, indent=1, ensure_ascii=False))
        kinds = [kind(s["v"]) for s in shots]
        print(f"part {n}: {len(shots)} shots ({kinds.count('img')} AI, {kinds.count('video')} stock, {kinds.count('mg')} graphics)")
        total += len(shots)
    print("total", total)


if __name__ == "__main__":
    main()
