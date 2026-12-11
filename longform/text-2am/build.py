"""Build parts/partN.json for "The Text You Want to Send at 2 AM" (letter to the viewer).

Editing style (the 9th look): cold night grade on stock, highlight captions, a slim progress bar, zoom into graphics /
blur out of them / iris from stock into images, plus phone-chat, brain, timer and checklist graphics.
Usage: python3 build.py   (after the first render, long image/stock shots are re-split from Whisper timings)
"""
import json
import re
from pathlib import Path

HERE = Path(__file__).parent
BR_L, BR_R, BR_B = [-540, -250], [540, -250], [0, 440]


def I(n, f=(.5, .5), z=1.1, **kw):
    return {"img": f"../img/t-{n}.jpg", "focus": list(f), "zoom": z, **kw}


def V(n, st=1.0, z=1.08, **kw):
    return {"video": f"../stock/{n}.mp4", "start": st, "zoom": z, **kw}


def K(*lines, times=None, **kw):
    lines = [[l, "white"] if isinstance(l, str) else list(l) for l in lines]
    return {"mg": "kinetic", "lines": lines, "times": times or [0.0] * len(lines), **kw}


def M(*lines, mark=None, times=None, **kw):
    return {"mg": "marker", "lines": list(lines), "mark": mark or [lines[-1]], "times": times or [0.0] * len(lines), **kw}


def Q(text, end=None, width=26):
    return {"mg": "quote", "text": text, **({"end": end} if end else {}), "width": width}


def LT(title, sub, at=0.1):
    return {"mg": "lower_third", "title": title, "sub": sub, "at": at}


def TITLE(text, at, y=0.78):
    return {"mg": "title", "text": text, "at": at, "y": y, "size": 96}


def CHAT(messages, status=None, status_at=None, title="Her"):
    d = {"mg": "chat", "messages": messages, "title": title}
    if status:
        d.update(status=status, status_at=status_at)
    return d


TRACKS = {"sad": ("../../../reels/audio/music/silent-descent.mp3", 50.0),
          "intrigue": ("../../../reels/audio/music/echoes.mp3", 140.0),
          "tense": ("../../../reels/audio/music/out-of-this-world.mp3", 80.0),
          "warm": ("../../../reels/audio/music/fifth-of-february.mp3", 20.0),
          "confident": ("../../../reels/audio/music/unforgiven.mp3", 90.0)}

P1 = [
    ("It's 2:07 in the morning.", V("bed-phone", 1.0, 1.1), {"sfx": ["hook"], "music": "sad", "punch": True, "overlays": [TITLE("2:07 AM", 0.25, 0.7)]}),
    ("The room is dark except for the phone in your hand.", I("phone-dark", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
    ("Her name is at the top of the screen, and the cursor is blinking in an empty message box.", I("cursor", (.5, .5), 1.0, to_zoom=1.35, drift=0), {}),
    ("You've already typed something.", V("texting", 1.0), {}),
    ("Maybe you've typed it three times and deleted it twice.", K("TYPED IT THREE TIMES.", ("DELETED IT TWICE.", "red"), times=[0.0, "@deleted"]), {}),
    ("You know you probably shouldn't send it.", V("phone-aside", 1.0), {}),
    ("And yet your thumb is hovering.", I("thumb-hover", (.5, .5), 1.0, to_zoom=1.4, drift=0), {}),
    ("This video is a letter, and it's written to you, to this exact moment.", I("envelope", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
    ("Not to the you who will wake up tomorrow,", V("alarm-off", 1.0), {}),
    ("but to the you who is awake right now, at the lowest hour of the night.", I("night-island", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
    ("So, dear you.", K("DEAR", ("YOU.", "yellow"), times=[0.0, "@you"]), {}),
    ("Before you press anything, give me eight minutes.", {"mg": "timer", "seconds": 480, "label": "EIGHT MINUTES", "end_label": "THEN DECIDE", "run": 3.0}, {}),
    ("If you still want to send it when we're done, that's your call.", V("rain-traffic", 1.0), {}),
    ("But I'd like you to make it with a clearer head than the one you have right now.", I("one-subject", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
]

P2 = [
    ("First, I want you to know something.", V("moon", 6.0), {"music": "sad"}),
    ("The way you feel right now is real, but it isn't an accurate picture of your life.", M("REAL,", "BUT NOT AN ACCURATE PICTURE.", mark=["BUT NOT AN ACCURATE PICTURE."], times=[0.0, "@isn't"]), {}),
    ("It's a picture taken at the worst possible hour.", I("worst-hour", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
    ("At night, almost everything that keeps pain in proportion is switched off.", V("rain-traffic", 7.0), {}),
    ("There's no distraction. No friends to message, no work to hide in, no daylight, no noise.", K("NO DISTRACTION.", "NO FRIENDS.", "NO WORK.", ("NO DAYLIGHT.", "yellow"), times=[0.0, "@friends", "@work", "@daylight"]), {}),
    ("The only thing left in the room is your mind, and your mind has one subject.", I("empty-room", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
    ("And you're tired.", I("tired", (.5, .5), 1.0, drift=0.07), {}),
    ("That matters more than most people realise.", M("THAT MATTERS MORE", "THAN MOST PEOPLE REALISE.", mark=["THAN MOST PEOPLE REALISE."], times=[0.0, "@than"]), {}),
    ("In 2007, a team led by Seung-Schik Yoo and Matthew Walker scanned people's brains after a night without sleep.",
     V("restless", 1.0), {"overlays": [LT("YOO, WALKER & TEAM (2007)", "Brain scans after a night without sleep", at="@team")]}),
    ("They found that the amygdala, the brain's alarm system, reacted far more strongly to upsetting images,",
     {"mg": "brain", "title": "AFTER A NIGHT WITHOUT SLEEP", "regions": [["AMYGDALA: THE ALARM", [440, 375], BR_B]], "times": ["@amygdala"]}, {}),
    ("and that it was less connected to the prefrontal cortex, the part that helps you calm down and think things through.",
     {"mg": "brain", "title": "AFTER A NIGHT WITHOUT SLEEP", "regions": [["AMYGDALA: THE ALARM", [440, 375], BR_B], ["PREFRONTAL CORTEX: THE BRAKES", [250, 230], BR_L]], "times": [0.0, "@prefrontal"]}, {}),
    ("In plain words, a tired brain turns the alarm up and the brakes down.", I("volume-max", (.5, .5), 1.0, to_zoom=1.3, drift=0), {"in": "glitch"}),
    ("That's the brain that's writing your message.", V("bed-phone", 7.0), {}),
    ("The alarm is loud, the brakes are weak, and everything feels urgent.", I("alarm-brain", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
    ("Every memory is either a masterpiece or a disaster,", I("memory-extremes", (.5, .5), 1.0, to_zoom=1.25, drift=0), {}),
    ("and every silence from her feels like a verdict.", I("silence-verdict", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
]

P3 = [
    ("Now here's a question I'd like you to sit with.", V("texting", 6.0), {"music": "sad"}),
    ("What do you actually want this text to do?", K("WHAT DO YOU ACTUALLY", ("WANT THIS TEXT TO DO?", "yellow"), times=[0.0, "@want"]), {}),
    ("Because I don't think you want to send words.", I("envelope", (.5, .5), 1.4), {}),
    ("I think you want a feeling.", I("want-feeling", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
    ("You want the ache to ease.", V("breathing", 1.0), {}),
    ("You want to know she's thinking of you too.", V("rain-bokeh", 1.0), {}),
    ("You want to be heard, or forgiven, or missed.", K("HEARD.", "FORGIVEN.", ("MISSED.", "yellow"), times=[0.0, "@forgiven", "@missed"]), {}),
    ("You want the silence to end.", I("clock-wall", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
    ("And the text feels like a way to get that.", V("bed-phone", 11.0), {}),
    ("You press send, and for a minute there's relief, because you've finally done something.", I("relief-send", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
    ("The pressure leaves your chest.", I("breathe", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
    ("Then the waiting starts. You check the screen.", I("waiting-screen", (.5, .5), 1.0, to_zoom=1.3, drift=0), {"music": "tense"}),
    ("You see \"delivered\", then \"read\", and then nothing.", CHAT([["I can't stop thinking about us.", "me", 0.2]], status="Read 2:41 AM", status_at="@read"), {}),
    ("Or you get a short reply that tells you nothing.", CHAT([["I can't stop thinking about us.", "me", 0.0], ["ok", "them", "@short"]]), {}),
    ("Or, worst of all, you get a warm one, and it keeps the whole thing alive for another week.", CHAT([["I can't stop thinking about us.", "me", 0.0], ["I've been thinking about you too.", "them", "@warm"]]), {}),
    ("Whichever way it goes, you've handed tomorrow's mood to somebody else's thumb.", I("giant-thumb", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
    ("And you've done it at the exact hour when you're least able to cope with the answer.", I("worst-hour", (.5, .5), 1.4), {}),
]

P4 = [
    ("Almost every 2 AM text falls into one of three kinds.", {"mg": "list", "headline": "3 KINDS OF 2 AM TEXT", "n": 3}, {"music": "tense"}),
    ("The apology. \"I'm sorry, I was wrong about everything.\"", Q("\"I'm sorry, I was wrong about everything.\"", end="@everything", width=34), {}),
    ("You mean it right now.", I("apology", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
    ("But you'd have to mean it at noon too, and tomorrow, and a month from now, and you might not.", K("AT NOON?", "TOMORROW?", "A MONTH FROM NOW?", ("YOU MIGHT NOT.", "red"), times=[0.0, "@tomorrow", "@month", "@might"]), {}),
    ("The accusation. \"I just wanted you to know how much you hurt me.\"", Q("\"I just wanted you to know how much you hurt me.\"", end="@me", width=22), {}),
    ("It feels like honesty.", I("accusation", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
    ("To her it reads like an attack, and it almost guarantees the reply you dread.", K("READS LIKE", ("AN ATTACK.", "red"), times=[0.0, "@attack"]), {}),
    ("And the check-in. \"Hey, how are you?\"", Q("\"Hey, how are you?\"", end="@you", width=30), {}),
    ("It looks harmless.", I("check-in", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
    ("But you're not asking how she is.", K("YOU'RE NOT ASKING", ("HOW SHE IS.", "yellow"), times=[0.0, "@how"]), {}),
    ("You're asking whether you still exist to her, and a casual answer will land like a slap.", V("city-night", 3.0), {}),
    ("None of these are bad people's texts.", K("NONE OF THESE ARE", "BAD PEOPLE'S TEXTS.", times=[0.0, "@bad"]), {}),
    ("They're tired people's texts.", I("tired-sleeping-sit", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
]

P5 = [
    ("So here's what I'd ask you to do instead.", V("letter-daisy", 1.0), {"music": "warm"}),
    ("It's simple. Write it, don't send it.", K("WRITE IT.", ("DON'T SEND IT.", "yellow"), times=[0.0, "@send"]), {}),
    ("I know, you've heard of the unsent letter before.", I("write-paper", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
    ("But the details matter, so here are the steps.", {"mg": "list", "headline": "5 STEPS", "n": 5}, {}),
    ("One. Write the whole thing.", K("ONE.", ("WRITE THE WHOLE THING.", "yellow"), times=[0.0, "@write"]), {}),
    ("Not the polite version. All of it.", V("notes", 1.0), {}),
    ("What you miss, what you're angry about, what you wish you'd said.", K("WHAT YOU MISS.", "WHAT YOU'RE ANGRY ABOUT.", ("WHAT YOU WISH YOU'D SAID.", "yellow"), times=[0.0, "@angry", "@wish"]), {}),
    ("Write it somewhere that isn't the chat with her: a notes app, or better, paper.", I("write-paper", (.5, .55), 1.5), {}),
    ("Don't stop to edit. Don't be fair. Nobody will read it.", K("DON'T EDIT.", "DON'T BE FAIR.", ("NOBODY WILL READ IT.", "yellow"), times=[0.0, "@fair", "@nobody"]), {}),
    ("Two. Take her name out of the \"To\" box.", I("empty-to-box", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
    ("Start with \"Dear\", and then your own name, or nobody's.", K("DEAR", ("YOUR OWN NAME.", "yellow"), times=[0.0, "@own"]), {}),
    ("This sounds small, but it changes what the writing is for.", I("envelope", (.5, .5), 1.0, drift=0.06), {}),
    ("It's no longer a message. It's a release.", K("NOT A MESSAGE.", ("A RELEASE.", "yellow"), times=[0.0, "@release"]), {}),
    ("Three. Put the date and the time at the top.", I("date-corner", (.71, .08), 3.4, drift=0.02), {}),
    ("You'll want that later.", V("letter-daisy", 7.0), {}),
    ("Four. Close it.", K("FOUR.", ("CLOSE IT.", "yellow"), times=[0.0, "@close"]), {}),
    ("Put the phone down, across the room if you can, face down, charging.", I("phone-far", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
    ("Then do something dull for ten minutes.", {"mg": "timer", "seconds": 600, "label": "TEN DULL MINUTES", "end_label": "DONE", "run": 2.2}, {}),
    ("A glass of water.", V("drink-water", 4.0), {}),
    ("A shower.", V("shower-tired", 2.0), {}),
    ("A few slow breaths with a long exhale.", V("breathing", 1.0, 1.15), {}),
    ("Then try to sleep.", I("lamp-off", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
]

P6 = [
    ("Five. In the morning, in daylight,", V("wake-morning", 1.0), {"music": "intrigue"}),
    ("with some food in you, read it back.", I("read-back", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
    ("And ask three questions.", I("three-questions", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
    ("First: what did I want her to do after reading this?", K("WHAT DID I WANT HER", ("TO DO AFTER READING THIS?", "yellow"), times=[0.0, "@do"]), {}),
    ("If the honest answer is \"come back\", or \"feel guilty\", or \"reply tonight\",", K("\"COME BACK\"", "\"FEEL GUILTY\"", ("\"REPLY TONIGHT\"", "red"), times=[0.0, "@feel", "@reply"]), {}),
    ("then it isn't a message. It's a request she can't safely grant.", M("NOT A MESSAGE.", "A REQUEST SHE CAN'T SAFELY GRANT.", mark=["A REQUEST SHE CAN'T SAFELY GRANT."], times=[0.0, "@request"]), {}),
    ("Second: would I send this at two in the afternoon?", I("two-pm", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
    ("Not two in the morning.", K("NOT TWO", ("IN THE MORNING.", "red"), times=[0.0, "@in"]), {}),
    ("Two in the afternoon, rested, with a friend beside me who could read it over my shoulder?", I("two-pm", (.6, .5), 1.55), {}),
    ("Third: will this change anything, or only how tonight feels?", K("CHANGE ANYTHING?", ("OR ONLY TONIGHT?", "yellow"), times=[0.0, "@only"]), {}),
    ("Most of the time, you'll find the letter did its job at 2 AM.", I("clock-wall", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
    ("It carried the weight out of your chest and put it on the page.", I("page-holds", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
    ("And the page can take it.", K("AND THE PAGE", ("CAN TAKE IT.", "yellow"), times=[0.0, "@take"]), {}),
    ("And if you read it in daylight and still believe something in it needs to be said, wait one more day.", I("morning-window", (.72, .45), 1.7, drift=0.03), {}),
    ("Then write a new version, shorter, calmer, with no accusations and no questions that demand an answer.",
     {"mg": "checklist", "title": "THE SECOND VERSION", "items": ["SHORTER", "CALMER", "NO ACCUSATIONS", "NO DEMANDING QUESTIONS"], "times": ["@shorter", "@calmer", "@accusations", "@questions"]}, {}),
    ("If that one still feels right, that's a decision, not a reflex.", I("reflex-decision", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
    ("And that's a very different thing to send.", M("THAT'S A VERY", "DIFFERENT THING TO SEND.", mark=["DIFFERENT THING TO SEND."], times=[0.0, "@different"]), {}),
]

P7 = [
    ("I'd like to say something to the part of you that's thinking:", V("bed-phone", 9.0), {"music": "sad"}),
    ("but what if this is the one text that would fix it?", K("WHAT IF THIS IS", ("THE ONE TEXT?", "yellow"), times=[0.0, "@one"]), {}),
    ("Maybe it would.", V("phone-aside", 5.0), {}),
    ("But notice that you can send it tomorrow.", I("tomorrow", (.5, .5), 1.4), {}),
    ("You can't unsend it tonight.", K("YOU CAN'T UNSEND IT", ("TONIGHT.", "red"), times=[0.0, "@tonight"]), {}),
    ("All the night adds is speed, and speed is the one thing this decision doesn't need.", I("reflex-decision", (.3, .5), 1.5), {}),
    ("And if tonight is heavier than a text, if you're not sleeping, if it feels like too much to carry alone,", I("lit-window", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
    ("call someone you trust, even now.", I("call-friend", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
    ("Or reach out to a crisis line in your country.", I("call-friend", (.5, .5), 1.5), {}),
    ("That's not an overreaction. That's the right use of a phone at this hour.", K("NOT AN OVERREACTION.", ("THE RIGHT USE OF A PHONE.", "yellow"), times=[0.0, "@right"]), {}),
    ("Here's the last thing.", V("rain-traffic", 10.0), {"music": "warm"}),
    ("Tomorrow's version of you is going to be glad about tonight.", V("wake-morning", 4.0), {}),
    ("Not because the pain is gone, but because you didn't add a new regret to it.", K("NOT BECAUSE THE PAIN IS GONE.", ("NO NEW REGRET.", "yellow"), times=[0.0, "@add"]), {}),
    ("If you wrote the letter instead of sending it, leave the words \"written, not sent\" in the comments.", I("comment-bubbles", (.5, .5), 1.0, to_zoom=1.3, drift=0), {"overlays": [TITLE("WRITTEN, NOT SENT", "@written", 0.62)]}),
    ("Somebody reading this at 2 AM will see them,", I("lit-window", (.5, .5), 1.5), {}),
    ("and they'll know they're not the only one awake.", V("city-night", 1.0), {}),
    ("Now close the app.", K("CLOSE", ("THE APP.", "yellow"), times=[0.0, "@app"]), {}),
    ("Put the phone face down, and plug it in across the room.", I("phone-far", (.5, .5), 1.0, to_zoom=1.35, drift=0), {}),
    ("It's late, and you've done enough for one night.", I("lamp-off", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
    ("Goodnight.", I("goodnight", (.5, .5), 1.0, to_zoom=1.25, drift=0), {}),
]

PARTS = [P1, P2, P3, P4, P5, P6, P7]
SFX_FOR = {"zoom": "sweep", "blur": "swoosh", "iris": "swoosh-fast", "glitch": "glitch-hit", "dip": "whoosh"}


def kind(v):
    return "img" if "img" in v else "video" if "video" in v else "mg"


def auto(shots):
    """Transition grammar for this video: slide up into graphics, push out of them, spin from stock into images, cuts
    otherwise; an explicit "in" wins."""
    out, prev = [], None
    for sh in shots:
        sh = dict(sh)
        k = kind(sh["v"])
        if "in" not in sh and prev:
            sh["in"] = "zoom" if k == "mg" and prev != "mg" else "blur" if prev == "mg" and k != "mg" else \
                "iris" if (prev, k) == ("video", "img") else "cut"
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
    wj = HERE.parent / "output" / "text-2am" / f"part{n}_work" / "whisper.json"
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
        spec = {"out": f"../../output/text-2am/part{n}.mp4", "audio": f"p{n}.wav", "speed": 1.0,
                "tail": 2.0 if last else 0.45, "music_fade": 2.0 if last else 0.5, "music_cues": cues, "music_volume": 0.32,
                **({"fade_out": 2.0} if last else {}),
                "progress": True,
                "style": {"grade": "night", "captions": "highlight", "caption_y": 0.86, "vignette": 0.4, "grain": 4},
                "shots": shots}
        (HERE / "parts" / f"part{n}.json").write_text(json.dumps(spec, indent=1, ensure_ascii=False))
        kinds = [kind(s["v"]) for s in shots]
        print(f"part {n}: {len(shots)} shots ({kinds.count('img')} AI, {kinds.count('video')} stock, {kinds.count('mg')} graphics)")
        total += len(shots)
    print("total", total)


if __name__ == "__main__":
    main()
