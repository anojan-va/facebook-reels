"""Build parts/partN.json for "Do You Miss Her or Miss Being in a Relationship?".

Editing style (the 8th look): warm amber grade on stock, pill captions, a slim progress bar, slide / push / spin
transitions, and self-test graphics: a QUESTION card per question and a her <-> the relationship meter that scores answers.
Usage: python3 build.py   (after the first render, long image/stock shots are re-split from Whisper timings)
"""
import json
import re
from pathlib import Path

HERE = Path(__file__).parent


def I(n, f=(.5, .5), z=1.1, **kw):
    return {"img": f"../img/m-{n}.jpg", "focus": list(f), "zoom": z, **kw}


def V(n, st=1.0, z=1.08, **kw):
    return {"video": f"../stock/{n}.mp4", "start": st, "zoom": z, **kw}


def K(*lines, times=None, **kw):
    lines = [[l, "white"] if isinstance(l, str) else list(l) for l in lines]
    return {"mg": "kinetic", "lines": lines, "times": times or [0.0] * len(lines), **kw}


def M(*lines, mark=None, times=None, **kw):
    return {"mg": "marker", "lines": list(lines), "mark": mark or [lines[-1]], "times": times or [0.0] * len(lines), **kw}


def Q(text, end=None, width=26):
    return {"mg": "quote", "text": text, **({"end": end} if end else {}), "width": width}


def VS(left, right, at, left_at=0.0):
    return {"mg": "versus", "left": left, "right": right, "at": at, "left_at": left_at}


def TABS(tabs, times):
    return {"mg": "tabs", "tabs": tabs, "times": times}


def LT(title, sub, at=0.1):
    return {"mg": "lower_third", "title": title, "sub": sub, "at": at}


def NOTE(title, text, at=0.1):
    return {"mg": "notify", "title": title, "text": text, "at": at}


def QC(num, title, question):
    return {"mg": "qcard", "num": num, "title": title, "question": question}


def LEAN(pos, label, at=0.3):
    return {"mg": "lean", "left": "Her", "right": "The relationship", "pos": pos, "label": label, "at": at}


def TITLE(text, at, y=0.78):
    return {"mg": "title", "text": text, "at": at, "y": y, "size": 96}


TRACKS = {"sad": ("../../../reels/audio/music/silent-descent.mp3", 50.0),
          "intrigue": ("../../../reels/audio/music/echoes.mp3", 140.0),
          "tense": ("../../../reels/audio/music/out-of-this-world.mp3", 80.0),
          "warm": ("../../../reels/audio/music/fifth-of-february.mp3", 20.0),
          "confident": ("../../../reels/audio/music/unforgiven.mp3", 90.0)}

P1 = [
    ("Let's start with a test. It takes ten seconds.", K("A TEN-SECOND", ("TEST.", "yellow"), times=[0.0, "@seconds"]), {"sfx": ["hook"], "music": "intrigue"}),
    ("Imagine you pick up your phone tomorrow morning and there's a message from her.", I("phone-message", (.5, .5), 1.0, to=[.5, .45], to_zoom=1.4, drift=0), {}),
    ("It says: \"I'm moving to another country. You won't hear from me again.\"", Q("\"I'm moving to another country. You won't hear from me again.\"", end="@again", width=36), {}),
    ("Don't think about what you should feel.", I("two-seconds", (.5, .5), 1.0, drift=0.06), {}),
    ("Notice what you actually feel, in your chest, in your stomach, in the first two seconds.", I("chest-drop", (.5, .4), 1.0, to_zoom=1.5, drift=0), {}),
    ("Is it a drop? A panic? A sort of emptiness?", K("A DROP?", "A PANIC?", ("EMPTINESS?", "yellow"), times=[0.0, "@panic", "@emptiness"]), {}),
    ("Or is it something quieter, closer to \"oh, that's the end of the story\"?", V("man-looking-out-window-3", 1.0), {}),
    ("Hold on to that reaction. We'll come back to it.", K("HOLD ON TO", ("THAT REACTION.", "yellow"), times=[0.0, "@reaction"]), {}),
    ("Because when a relationship ends, most of us assume we're grieving one thing: her.", I("heart-person", (.5, .45), 1.0, to_zoom=1.35, drift=0), {"music": "warm"}),
    ("But the ache that follows can have several different sources, and they feel exactly the same from the inside.", I("four-doors", (.5, .5), 1.0, to_zoom=1.25, drift=0), {}),
    ("You might be missing her, the actual person, her humour, the way she saw the world.", I("laugh-memory", (.45, .5), 1.0, drift=0.06), {}),
    ("You might be missing being in a relationship: the routine, the goodnight text,", I("goodnight-text", (.5, .55), 1.0, to_zoom=1.3, drift=0), {}),
    ("the person to tell things to, the identity of being someone's partner.", I("empty-sofa", (.5, .45), 1.0, drift=0.07), {}),
    ("You might be missing the future you'd pictured, the trip, the flat, the plans.", I("calendar-plans", (.6, .5), 1.0, to_zoom=1.3, drift=0), {}),
    ("Or you might be afraid of being alone, which can look a lot like missing her.", I("alone-fear", (.55, .45), 1.0, to_zoom=1.35, drift=0), {}),
    ("Those lead to very different next steps.", K("VERY DIFFERENT", ("NEXT STEPS.", "yellow"), times=[0.0, "@next"]), {}),
    ("So in this video, I'll give you eight honest questions.", {"mg": "list", "headline": "8 HONEST QUESTIONS", "n": 8}, {}),
    ("Answer them for yourself, quietly, and by the end you'll have a much clearer idea of what you're really grieving.", V("man-looking-out-window-2", 1.0), {}),
]

P2 = [
    ("A quick word before the questions.", I("pause-decision", (.5, .45), 1.0, drift=0.06), {"music": "confident"}),
    ("This isn't a diagnosis, and there are no wrong answers.", K("NOT A DIAGNOSIS.", ("NO WRONG ANSWERS.", "yellow"), times=[0.0, "@wrong"]), {}),
    ("It's a way of looking at your own feelings a bit more sharply.", I("mirror", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
    ("Keep a rough tally as we go: does each answer lean toward her, or toward being in a relationship?", LEAN(0.0, "KEEP A ROUGH TALLY", at=0.2), {}),
    ("Question one. The ordinary Tuesday test.", QC(1, "The ordinary Tuesday test", "What do you miss on an ordinary Tuesday evening?"), {"sfx": [{"name": "pop", "gain": 0.6}]}),
    ("Think of a completely ordinary Tuesday evening.", I("tuesday-dinner", (.45, .55), 1.0, to_zoom=1.3, drift=0), {}),
    ("What exactly do you miss?", K("WHAT EXACTLY", ("DO YOU MISS?", "yellow"), times=[0.0, "@miss"]), {}),
    ("Is it things only she did, her particular laugh, the way she'd react to a story, a private joke only you two understood?", I("laugh-memory", (.45, .5), 1.0, to_zoom=1.3, drift=0), {}),
    ("Or is it things almost anyone could do: someone to eat dinner with,", V("friends-dinner-table-6", 1.0), {}),
    ("someone to message when you get home, someone to ask how your day was?",
     K("SOMEONE TO MESSAGE", ("SOMEONE TO ASK", "yellow"), times=[0.0, "@ask"]), {}),
    ("If it's mostly the first, lean toward her.", LEAN(-0.85, "LEAN TOWARD HER", at=0.4), {}),
    ("If it's mostly the second, lean toward the relationship.", LEAN(0.85, "LEAN TOWARD THE RELATIONSHIP", at=0.4), {}),
    ("Question two. The stranger test.", QC(2, "The stranger test", "If a kind, funny stranger took over her role, would the ache shrink?"), {"sfx": [{"name": "pop", "gain": 0.6}]}),
    ("Suppose a kind, funny person walked into your life tomorrow and took over her role.", I("stranger", (.55, .5), 1.0, drift=0.06), {}),
    ("Same routines, same evenings, same goodnight messages.", V("friends-dinner-table-1", 1.0), {}),
    ("How much would the ache shrink?", I("swap-ache", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
    ("If you'd feel a lot better almost immediately, a good part of what you're missing is the role, not the person.", M("A GOOD PART IS THE ROLE,", "NOT THE PERSON.", mark=["NOT THE PERSON."], times=[0.0, "@person"]), {}),
    ("If you'd feel that it still wouldn't be her, that's a point for her.", K("A POINT", ("FOR HER.", "yellow"), times=[0.0, "@her"]), {}),
    ("Question three. The worst-day test.", QC(3, "The worst-day test", "Do you still miss her on her bad days, or only the highlights?"), {"sfx": [{"name": "pop", "gain": 0.6}]}),
    ("Remember her on a bad day.", I("bad-day", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
    ("Maybe a day she was cold, or critical, or distant.", K("COLD.", "CRITICAL.", ("DISTANT.", "red"), times=[0.0, "@critical", "@distant"]), {}),
    ("Now ask honestly: do you still miss that version of her?", V("man-looking-out-window-3", 4.0), {}),
    ("Or are you really missing the best months, the good days, the highlights?", I("highlight-reel", (.5, .4), 1.0, to_zoom=1.3, drift=0), {}),
    ("Missing the whole person means you also miss the difficult parts.", K("THE WHOLE PERSON", "MEANS THE HARD PARTS TOO", times=[0.0, "@difficult"]), {}),
    ("Missing only the highlights is often missing a memory.", M("MISSING ONLY THE HIGHLIGHTS", "IS OFTEN MISSING A MEMORY.", mark=["IS OFTEN MISSING A MEMORY."], times=[0.0, "@memory"]), {}),
]

P3 = [
    ("Question four. The mirror test.", QC(4, "The mirror test", "Do you miss her, or who you were around her?"), {"music": "warm", "sfx": [{"name": "pop", "gain": 0.6}]}),
    ("This one is about who you were around her.", I("mirror", (.45, .5), 1.0, drift=0.06), {}),
    ("Think about the person you were in that relationship.", I("who-am-i", (.5, .5), 1.0, to_zoom=1.25, drift=0), {}),
    ("More confident? More relaxed? More organised? More funny? More known?", K("MORE CONFIDENT?", "MORE RELAXED?", "MORE FUNNY?", ("MORE KNOWN?", "yellow"), times=[0.0, "@relaxed", "@funny", "@known"]), {}),
    ("Psychologists have a name for how a relationship can become part of our sense of self.", I("mirror", (.5, .45), 1.4), {}),
    ("In a well-known set of studies from 2010, Erica Slotter, Wendi Gardner and Eli Finkel found that after a breakup, many people feel less clear about who they are,",
     V("man-looking-out-window-2", 5.0), {"overlays": [LT("SLOTTER, GARDNER & FINKEL (2010)", "Self-concept clarity after a breakup", at="@Erica")]}),
    ("and the more that clarity drops, the more distress they report.", {"mg": "gauge", "title": "WHO AM I WITHOUT HER?", "bars": [["CLARITY", 25, "red"], ["DISTRESS", 80, "yellow"]]}, {}),
    ("So sometimes the question isn't, \"Do I miss her?\" It's, \"Who am I without her?\"", K("NOT \"DO I MISS HER?\"", ("\"WHO AM I WITHOUT HER?\"", "yellow"), times=[0.0, "@without"]), {}),
    ("If you mostly miss the version of yourself that existed in that relationship,", I("mirror", (.5, .5), 1.5), {}),
    ("lean toward the relationship, and toward identity.", LEAN(0.8, "THE VERSION OF YOU THAT EXISTED THERE", at=0.5), {}),
    ("Question five. The plan test.", QC(5, "The plan test", "Does it hurt because it was her, or because the plan disappeared?"), {"sfx": [{"name": "pop", "gain": 0.6}]}),
    ("Think about the future you'd imagined.", I("calendar-plans", (.6, .5), 1.0, drift=0.06), {}),
    ("A holiday you'd booked in your head. Where you'd live.", V("couple-holding-hands-6", 1.0), {}),
    ("Even small things, like which friends you'd introduce her to next summer.", V("friends-dinner-table-6", 1.0), {}),
    ("Now picture that future disappearing.", I("plans-disappear", (.55, .4), 1.0, to_zoom=1.4, drift=0), {}),
    ("Does it hurt because it was her in it, or because you built a life story and lost the plot?", VS(["IT WAS HER", "THE PERSON"], ["YOU LOST", "THE PLOT"], "@plot", left_at="@her"), {}),
    ("Grieving a plan is real, and it feels like grieving a person.", I("heart-person", (.5, .45), 1.3), {}),
    ("But it's a different loss.", K("BUT IT'S A", ("DIFFERENT LOSS.", "yellow"), times=[0.0, "@different"]), {}),
    ("It often needs a different kind of healing: new plans rather than old memories.", M("NEW PLANS", "RATHER THAN OLD MEMORIES.", mark=["NEW PLANS"], times=["@plans", "@memories"]), {}),
    ("If the plan hurts more than her, lean toward the relationship.", LEAN(0.8, "THE PLAN HURTS MORE", at=0.4), {}),
]

P4 = [
    ("Question six. The weekday test.", QC(6, "The weekday test", "When is the ache loudest? Notice the pattern."), {"music": "tense", "sfx": [{"name": "pop", "gain": 0.6}]}),
    ("When is the ache loudest?", I("sunday-night", (.5, .55), 1.0, to_zoom=1.3, drift=0), {}),
    ("Pay attention to the pattern.", V("city-night-street-lights-0", 1.0), {}),
    ("If it peaks on Sunday evenings, late at night, or on empty weekends, it's likely loneliness and routine.", I("sunday-night", (.5, .6), 1.4), {}),
    ("If it spikes when something reminds you of her specifically, a song, a street, a joke, it's probably her.", I("reminder-song", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
    ("Loneliness is loud at certain hours.", K("LONELINESS IS LOUD", ("AT CERTAIN HOURS.", "yellow"), times=[0.0, "@certain"]), {}),
    ("Missing a specific person tends to follow reminders.", K("MISSING HER", ("FOLLOWS REMINDERS.", "yellow"), times=[0.0, "@follow"]), {}),
    ("Question seven. The honesty test.", QC(7, "The honesty test", "Were you happy in the last three months, or was staying easier?"), {"sfx": [{"name": "pop", "gain": 0.6}]}),
    ("Think about the last three months of the relationship.", I("three-months", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
    ("Not the first year. The last three months.", K("NOT THE FIRST YEAR.", ("THE LAST THREE MONTHS.", "yellow"), times=[0.0, "@last"]), {}),
    ("Were you happy? Were you excited to see her?", V("man-looking-out-window-3", 2.0), {}),
    ("Or was staying simply easier than leaving?", I("scared-single", (.45, .55), 1.0, to_zoom=1.3, drift=0), {}),
    ("In 2013, Stephanie Spielmann and colleagues published a series of studies showing",
     V("couple-holding-hands-4", 1.0), {"overlays": [LT("SPIELMANN ET AL. (2013)", "Fear of being single and staying with a poor fit", at="@Stephanie")]}),
    ("that people who fear being single are more likely to stay with, and to want back, partners who aren't a good fit for them.", I("scared-single", (.5, .55), 1.5), {}),
    ("It isn't weakness. It's the mind trying to avoid something it finds frightening.", K("NOT WEAKNESS.", ("THE MIND AVOIDING FEAR.", "yellow"), times=[0.0, "@trying"]), {}),
    ("If you were unhappy for a while, and the fear of being alone is doing a lot of the talking now, lean toward the relationship.", LEAN(0.85, "THE FEAR IS DOING THE TALKING", at=0.4), {}),
    ("And question eight. The reunion test.", QC(8, "The reunion test", "If everything went back exactly as it was, would you feel relief or dread?"), {"sfx": [{"name": "pop", "gain": 0.6}]}),
    ("Picture it. She calls, she says she wants to try again, and everything goes back exactly as it was.", I("reunion", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
    ("Same arguments, same distance, same patterns.", I("bad-day", (.45, .5), 1.4), {}),
    ("Not an improved version. Exactly as it was.", K("NOT AN IMPROVED VERSION.", ("EXACTLY AS IT WAS.", "yellow"), times=[0.0, "@exactly"]), {}),
    ("What do you feel? Relief, or dread? Warmth, or a sinking feeling?", I("relief-dread", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
    ("Your answer to that one tells you a great deal.", K("THIS ONE", ("TELLS YOU A GREAT DEAL.", "yellow"), times=[0.0, "@great"]), {"sfx": [{"name": "impact", "at": "@great", "gain": 0.5}]}),
]

P5 = [
    ("So let's read the results.", I("tally", (.5, .45), 1.0, to_zoom=1.3, drift=0), {"music": "intrigue"}),
    ("Count how many answers leaned toward her, and how many toward the relationship.", LEAN(0.0, "COUNT THE LEANS", at=0.3), {}),
    ("If most leaned toward her, you're probably missing the actual person.", LEAN(-0.85, "MOSTLY HER", at=0.3), {}),
    ("That's a real loss, and it deserves time.", I("grief-space", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
    ("Missing her doesn't mean the relationship should resume.", K("MISSING HER", ("ISN'T A REASON TO GO BACK.", "yellow"), times=[0.0, "@resume"]), {}),
    ("It means you're grieving someone who mattered, and that grief needs space, and probably a few people to share it with.", V("friends-dinner-table-6", 4.0), {}),
    ("If most leaned toward the relationship,", LEAN(0.85, "MOSTLY THE RELATIONSHIP", at=0.3), {}),
    ("you're mostly missing what a relationship gives you: company, routine, being known, a place in the world.", I("who-am-i", (.5, .5), 1.0, to_zoom=1.25, drift=0), {}),
    ("That's also real, but it points to a different kind of work.", I("empty-sofa", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
    ("You can build more of those things into your life without her, and they will help.", V("men-laughing-friends-3", 1.0), {}),
    ("And if it's mixed, which is the most common result, you're missing both.", LEAN(0.0, "MIXED: THE MOST COMMON RESULT", at=0.3), {}),
    ("That's normal. It also means you can't solve it with one move.", K("NORMAL.", ("NO SINGLE MOVE FIXES IT.", "yellow"), times=[0.0, "@move"]), {}),
    ("Getting her back wouldn't fix the loneliness, and a new relationship wouldn't fix the missing person.", VS(["HER BACK", "STILL LONELY"], ["NEW PARTNER", "STILL MISSING"], "@new", left_at=0.0), {}),
    ("Now go back to the message from the start.", I("phone-message", (.5, .5), 1.0, to_zoom=1.3, drift=0), {"music": "warm", "pause_before": 0.25}),
    ("The first two seconds, when you imagined she was gone for good.", I("two-seconds", (.5, .45), 1.4), {}),
    ("If it was a drop, grief for her is probably real.", I("chest-drop", (.5, .45), 1.4), {}),
    ("If it was a strange relief, or numbness, that's worth noticing too.", I("sunrise-calm", (.5, .5), 1.0, drift=0.06), {}),
    ("Neither is a verdict. It's information.", K("NEITHER IS A VERDICT.", ("IT'S INFORMATION.", "yellow"), times=[0.0, "@information"]), {}),
]

P6 = [
    ("Here's what to do with the information.", K("WHAT TO DO", ("WITH IT.", "yellow"), times=[0.0, "@information"]), {"music": "warm"}),
    ("If you're mostly missing her. Give the grief a place.", I("grief-space", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
    ("Write her a letter you won't send, with what you miss, and what you wish had been different.", I("write-letter", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
    ("Keep a short list of the hard moments too, so memory stays honest.", I("tally", (.5, .55), 1.3), {}),
    ("And be careful with contact. Every message reopens the wound before it has a chance to close.", K("EVERY MESSAGE", ("REOPENS THE WOUND.", "red"), times=[0.0, "@reopens"]), {}),
    ("If you're mostly missing the relationship. Rebuild the pieces one by one.", I("rebuild-routine", (.4, .45), 1.0, to_zoom=1.25, drift=0), {}),
    ("Company: set a standing weekly plan with a friend.", I("friend-call", (.5, .45), 1.0, drift=0.06), {}),
    ("Routine: fill the evening slot where she used to be.", I("empty-sofa", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
    ("Someone to tell things to: pick one person and make it a habit, a call on the same evening each week.", V("men-laughing-friends-1", 1.0), {}),
    ("Identity: do one thing this month that belongs only to you.", I("own-thing", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
    ("If it's mixed, do both, but start with the practical side,", I("friend-call", (.5, .45), 1.0, to_zoom=1.3, drift=0), {}),
    ("because the routine and the company help the mind be steadier while the grief runs its course.", V("friends-dinner-table-1", 3.0), {}),
    ("If you were unhappy before it ended, write down why. Be specific.", I("write-letter", (.55, .55), 1.5), {}),
    ("Keep the note somewhere you can read it on the bad nights.", I("goodnight-text", (.5, .5), 1.2), {}),
    ("And whichever way it falls, don't make big decisions on the loudest day.", I("pause-decision", (.5, .45), 1.0, drift=0.06), {}),
    ("Wait for a quieter one.", K("WAIT FOR A", ("QUIETER ONE.", "yellow"), times=[0.0, "@quieter"]), {}),
]

P7 = [
    ("One more thing. Do this again.", K("ONE MORE THING.", ("DO THIS AGAIN.", "yellow"), times=[0.0, "@again"]), {"music": "sad"}),
    ("Write down your eight answers today.", I("write-letter", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
    ("Then, in a week, answer them again, without looking at the first set. Do it once more in a month.", {"mg": "calendar", "n": 30, "label": "ANSWER AGAIN: DAY 7 AND DAY 30", "run": 4.5, "at": 0.3}, {}),
    ("If the answers shift, if the Tuesday ache gets smaller, if the reunion question starts to feel different, that's what healing looks like.", I("answers-again", (.5, .3), 1.0, drift=0.06), {}),
    ("Not a sudden moment, but a slow change in what you reach for.", K("NOT A SUDDEN MOMENT.", ("A SLOW CHANGE.", "yellow"), times=[0.0, "@slow"]), {}),
    ("And a last word of care.", I("friend-call", (.5, .45), 1.4), {"music": "warm", "pause_before": 0.25}),
    ("If the loneliness stays heavy for weeks, if you're not sleeping or eating, or if you ever feel you might hurt yourself,", I("scared-single", (.45, .55), 1.0, to_zoom=1.3, drift=0), {}),
    ("reach out to a doctor, a therapist, or a crisis line in your country, and tell someone close to you today.", I("friend-call", (.5, .45), 1.0, drift=0.07), {}),
    ("Asking for help is not a failure. It's the most practical step there is.", K("ASKING FOR HELP", ("IS NOT A FAILURE.", "yellow"), times=[0.0, "@failure"]), {}),
    ("So which question hit hardest for you?", I("comment-bubbles", (.5, .5), 1.0, to_zoom=1.25, drift=0), {}),
    ("The Tuesday test, the stranger, the reunion?", K("THE TUESDAY TEST?", "THE STRANGER?", ("THE REUNION?", "yellow"), times=[0.0, "@stranger", "@reunion"]), {}),
    ("Tell us in the comments, and read a few of the others.", I("comment-bubbles", (.55, .5), 1.4), {}),
    ("Somebody else's answer might be the one that makes yours clearer.", V("man-jogging-morning-7", 1.0), {}),
]

PARTS = [P1, P2, P3, P4, P5, P6, P7]
SFX_FOR = {"slide": "swoosh-fast", "push": "swoosh", "spin": "tunnel", "zoom": "sweep", "dip": "whoosh"}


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
            sh["in"] = "slide" if k == "mg" and prev != "mg" else "push" if prev == "mg" and k != "mg" else \
                "spin" if (prev, k) == ("video", "img") else "cut"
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
    wj = HERE.parent / "output" / "miss-her" / f"part{n}_work" / "whisper.json"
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
        spec = {"out": f"../../output/miss-her/part{n}.mp4", "audio": f"p{n}.wav", "speed": 1.0,
                "tail": 2.0 if last else 0.45, "music_fade": 2.0 if last else 0.5, "music_cues": cues, "music_volume": 0.32,
                **({"fade_out": 2.0} if last else {}),
                "progress": True,
                "style": {"grade": "amber", "captions": "pill", "caption_y": 0.86, "vignette": 0.4, "grain": 4},
                "shots": shots}
        (HERE / "parts" / f"part{n}.json").write_text(json.dumps(spec, indent=1, ensure_ascii=False))
        kinds = [kind(s["v"]) for s in shots]
        print(f"part {n}: {len(shots)} shots ({kinds.count('img')} AI, {kinds.count('video')} stock, {kinds.count('mg')} graphics)")
        total += len(shots)
    print("total", total)


if __name__ == "__main__":
    main()
