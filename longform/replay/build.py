"""Build parts/partN.json for "Why You Replay Old Conversations in Your Head" (mystery / case file, 4 clues).

Editing style (the 11th look): black-and-white stock grade, highlight captions, progress bar, flash into graphics,
glitch out of them, RGB split from stock into images, CLUE chapter cards, reel/tape footage as the "replay" motif.
Usage: python3 build.py
"""
import json
import re
from pathlib import Path

HERE = Path(__file__).parent


def I(n, f=(.5, .5), z=1.1, **kw):
    return {"img": f"../img/r-{n}.jpg", "focus": list(f), "zoom": z, **kw}


def S(n, f=(.5, .5), z=1.0, **kw):   # slow push on an image
    return I(n, f, z, to_zoom=round(z * 1.25, 2), drift=0, **kw)


def V(n, st=1.0, z=1.08, **kw):
    return {"video": f"../stock/{n}.mp4", "start": st, "zoom": z, **kw}


def K(*lines, times=None, **kw):
    lines = [[l, "white"] if isinstance(l, str) else list(l) for l in lines]
    return {"mg": "kinetic", "lines": lines, "times": times or [0.0] * len(lines), **kw}


def M(*lines, mark=None, times=None, **kw):
    return {"mg": "marker", "lines": list(lines), "mark": mark or [lines[-1]], "times": times or [0.0] * len(lines), **kw}


def Q(text, end=None, width=26):
    return {"mg": "quote", "text": text, **({"end": end} if end else {}), "width": width}


def CH(n, sub):
    return {"mg": "chapter", "label": "CLUE", "text": str(n), "sub": sub, "sub_at": 0.5}


def LT(title, sub, at=0.1):
    return {"mg": "lower_third", "title": title, "sub": sub, "at": at}


TRACKS = {"sad": ("../../../reels/audio/music/silent-descent.mp3", 50.0),
          "intrigue": ("../../../reels/audio/music/echoes.mp3", 140.0),
          "tense": ("../../../reels/audio/music/out-of-this-world.mp3", 80.0),
          "warm": ("../../../reels/audio/music/fifth-of-february.mp3", 20.0),
          "confident": ("../../../reels/audio/music/unforgiven.mp3", 90.0)}

P1 = [
    ("Here's a question I can't stop thinking about.", V("tape-reel", 1.0, 1.1), {"sfx": ["hook"], "music": "intrigue", "punch": True}),
    ("Why can you remember exactly what you said in a conversation from three years ago, the words, the pause, the tone of your voice,", S("threshold", (.5, .5), 1.0), {}),
    ("and yet you can't remember what you had for lunch on Tuesday?", K("THREE YEARS AGO: PERFECT.", ("TUESDAY'S LUNCH: ???", "red"), times=[0.0, "@lunch"]), {}),
    ("You're in the shower.", V("shower", 1.0), {}),
    ("Nothing is happening.", S("shower", (.5, .5), 1.0), {}),
    ("And suddenly you're back in that room, with that person, at that exact moment.", I("threshold", (.5, .5), 1.5, drift=0.03), {}),
    ("They say the thing. You answer.", K("THEY SAY THE THING.", "YOU ANSWER.", times=[0.0, "@you"]), {}),
    ("Only this time you answer better.", S("win-argument", (.5, .5), 1.0), {}),
    ("You find the perfect sentence you didn't have then.", I("win-argument", (.5, .35), 1.6, drift=0.03), {"in": "cut"}),
    ("You win the argument you lost years ago.", K("YOU WIN THE ARGUMENT", ("YOU LOST YEARS AGO.", "yellow"), times=[0.0, "@lost"]), {}),
    ("Then it ends, you turn off the water, and you feel worse than before you started.", S("worse-after", (.5, .5), 1.0), {}),
    ("This happens to almost everyone.", V("night-walk", 1.0), {}),
    ("It's one of the most common experiences after a breakup, a fight, or an awkward moment, and almost nobody talks about it, because it feels a little embarrassing.", S("empty-circle", (.5, .5), 1.0), {}),
    ("As if you're the only one whose mind refuses to let go.", S("zoom-out", (.5, .5), 1.0), {}),
    ("So I want to treat this like a case.", S("case-board", (.5, .5), 1.0), {}),
    ("We have a strange behaviour, a suspect, and four clues.", K("A STRANGE BEHAVIOUR.", "A SUSPECT.", ("FOUR CLUES.", "yellow"), times=[0.0, "@suspect", "@four"]), {}),
    ("By the end, you'll know why your mind does it, and how to switch it off.", S("pause-button", (.5, .5), 1.0), {}),
]

P2 = [
    ("Let's open the case file and look at what we actually know.", S("case-file", (.5, .5), 1.0), {"music": "intrigue"}),
    ("First, the replay is never random.", K("FIRST:", ("NEVER RANDOM.", "yellow"), times=[0.0, "@random"]), {}),
    ("It's always about a conversation that ended badly, or ended in a way you didn't choose.", S("old-fight", (.5, .5), 1.0), {}),
    ("A fight. A goodbye. A moment when you froze and said nothing.", K("A FIGHT.", "A GOODBYE.", ("YOU FROZE.", "yellow"), times=[0.0, "@goodbye", "@moment"]), {}),
    ("You never replay the ordinary ones.", V("night-walk", 6.0), {}),
    ("Second, the replay isn't a recording.", S("edit-film", (.5, .5), 1.0), {}),
    ("If you pay attention, you'll notice you keep editing it.", I("edit-film", (.5, .5), 1.6, drift=0.03), {"in": "cut"}),
    ("The words change. Your answer gets sharper. Their reaction gets kinder, or worse.", K("THE WORDS CHANGE.", "YOUR ANSWER GETS SHARPER.", "THEIR REACTION CHANGES.", times=[0.0, "@your", "@their"]), {}),
    ("Third, it usually comes when your mind has nothing else to hold.", S("bed-dark", (.5, .5), 1.0), {}),
    ("In the shower, on the commute, in bed with the lights off.", K("IN THE SHOWER.", "ON THE COMMUTE.", "IN BED, LIGHTS OFF.", times=[0.0, "@commute", "@bed"]), {}),
    ("And fourth, it comes in three different disguises.", {"mg": "list", "headline": "3 DISGUISES", "n": 3}, {}),
    ("Sometimes it's a trial, where you argue the case again and again.", S("trial", (.5, .5), 1.0), {}),
    ("Sometimes it's a rehearsal, where you practise what you'll say next time.", S("rehearsal", (.5, .5), 1.0), {}),
    ("And sometimes it's an investigation, where you read the same words over and over, asking what they really meant.", S("magnify-phone", (.5, .5), 1.0), {}),
    ("Three disguises, one habit.", K("THREE DISGUISES.", ("ONE HABIT.", "yellow"), times=[0.0, "@one"]), {}),
    ("So the question is: what is the mind trying to get out of it?", S("question-room", (.5, .5), 1.0), {}),
    ("And there's one more thing worth noticing.", V("moon", 5.0), {}),
    ("The replay doesn't care how old the conversation is.", K("DOESN'T CARE", ("HOW OLD IT IS.", "yellow"), times=[0.0, "@old"]), {}),
    ("A fight from last week and an awkward goodbye from ten years ago can sit in the same file, and both can come back on an ordinary Wednesday night, as sharp as the day they happened.", V("tape-player", 1.0), {}),
    ("Here's the prime suspect.", I("case-board", (.5, .5), 1.4, to_zoom=1.7, drift=0), {}),
    ("Your mind is trying to help you.", K("YOUR MIND IS", ("TRYING TO HELP YOU.", "yellow"), times=[0.0, "@trying"]), {}),
    ("That's what makes this case strange.", V("rain-glass", 1.0), {}),
]

P3 = [
    ("Clue number one.", CH(1, "UNFINISHED BUSINESS"), {"music": "intrigue"}),
    ("Your mind hates unfinished business.", K("YOUR MIND HATES", ("UNFINISHED BUSINESS.", "yellow"), times=[0.0, "@unfinished"]), {}),
    ("There's a classic idea in psychology, from the 1920s, named after a researcher called Bluma Zeigarnik.", S("blank-page", (.5, .5), 1.0),
     {"overlays": [LT("BLUMA ZEIGARNIK (1927)", "Unfinished tasks and memory", at="@called")]}),
    ("She noticed that waiters seemed to remember orders that hadn't been paid for yet, and forget them the moment the bill was settled.",
     {"mg": "receipt", "title": "TABLE 4", "items": [["Soup", "8"], ["Pasta", "12"], ["Coffee", "3"]], "status": "UNPAID", "paid_at": "@settled"}, {}),
    ("The idea became known as the Zeigarnik effect: unfinished things stay active in the mind.", K("THE ZEIGARNIK EFFECT", ("UNFINISHED THINGS", "yellow"), ("STAY ACTIVE.", "yellow"), times=[0.0, "@unfinished", "@stay"]), {}),
    ("I should be honest, later studies have found the effect to be less reliable than the story suggests.", M("LATER STUDIES:", "LESS RELIABLE THAN THE STORY.", mark=["LESS RELIABLE THAN THE STORY."], times=[0.0, "@less"]), {}),
    ("But as a description of what it feels like, it's hard to beat.", S("threshold", (.5, .5), 1.2), {}),
    ("Think about the conversations you replay.", V("laptop-night", 1.0), {}),
    ("None of them have an ending.", S("blank-page", (.5, .55), 1.4), {}),
    ("The argument never got resolved. The apology never came.", K("NEVER RESOLVED.", ("THE APOLOGY NEVER CAME.", "yellow"), times=[0.0, "@apology"]), {}),
    ("The sentence you needed to say stayed in your throat.", S("throat-words", (.5, .5), 1.0), {}),
    ("To your mind, that isn't a memory. It's an open tab.", S("open-tab", (.5, .5), 1.0), {}),
    ("And an open tab keeps pulling at your attention, the way a half-finished sentence pulls at you when someone cuts off mid-word.", S("tab-pull", (.5, .5), 1.0), {}),
    ("Your mind keeps going back to it, trying to close it.", I("tab-pull", (.72, .5), 1.6, drift=0.03), {"in": "cut"}),
    ("So the replay isn't a malfunction.", K("NOT A", ("MALFUNCTION.", "yellow"), times=[0.0, "@malfunction"]), {}),
    ("It's an attempt to finish something. That's the first clue.", S("half-sentence", (.5, .5), 1.0), {}),
]

P4 = [
    ("Clue number two.", CH(2, "IT FEELS LIKE SOLVING"), {"music": "tense"}),
    ("Replaying feels like problem solving.", K("REPLAYING FEELS LIKE", ("PROBLEM SOLVING.", "yellow"), times=[0.0, "@problem"]), {}),
    ("Humans are social animals.", V("night-walk", 11.0), {}),
    ("For most of history, being rejected by the group was dangerous, so the brain learned to treat social mistakes as something serious.", S("empty-circle", (.5, .5), 1.0), {}),
    ("When you say the wrong thing, or the wrong thing is said to you, an old alarm goes off,", S("alarm-bell", (.5, .5), 1.0), {}),
    ("and the alarm asks one question: how do I make sure this never happens again?", K("HOW DO I MAKE SURE", ("THIS NEVER HAPPENS AGAIN?", "yellow"), times=[0.0, "@never"]), {}),
    ("So your mind starts to work.", V("laptop-night", 8.0), {}),
    ("It goes back to the scene, looks for the mistake, tries other words, tests other outcomes.", S("trial", (.5, .5), 1.2), {}),
    ("From the inside, this feels useful. It feels like preparation.", S("win-argument", (.3, .5), 1.2), {}),
    ("It even gives you small rewards. The moment you find the perfect comeback, you feel a flash of relief.", S("relief-bulb", (.5, .5), 1.0), {}),
    ("But look at what's actually happening.", K("BUT LOOK AT WHAT'S", ("ACTUALLY HAPPENING.", "yellow"), times=[0.0, "@actually"]), {}),
    ("Your mind is searching for a solution to a conversation that's already over.", S("search-bar", (.5, .5), 1.0), {}),
    ("There's no new information. Nothing you say in the shower will reach the person.", V("shower", 5.0), {}),
    ("You're running the same search again and again, hoping a different result will appear.", S("refresh-loop", (.5, .5), 1.0), {}),
    ("It's a search engine that keeps refreshing the same page.", {"mg": "loop", "text": "SAME SEARCH", "labels": ["SAME PAGE", "SAME RESULT", "SAME PAGE"]}, {}),
    ("That's clue two.", K(("CLUE TWO:", "yellow"), "THE SEARCH NEVER ENDS.", times=[0.0, "@two"]), {}),
]

P5 = [
    ("Clue number three, and this is where the case gets serious.", CH(3, "THE COST"), {"music": "tense"}),
    ("In 1989, a powerful earthquake struck the San Francisco Bay Area, known as the Loma Prieta earthquake.", S("earthquake", (.5, .5), 1.0), {}),
    ("A psychologist named Susan Nolen-Hoeksema and her colleague Jannay Morrow happened to have been studying students' moods just before it hit.", V("write-man", 1.0),
     {"overlays": [LT("NOLEN-HOEKSEMA & MORROW (1991)", "Students' moods after the Loma Prieta earthquake", at="@morrow")]}),
    ("So they were able to follow up.", S("case-file", (.5, .5), 1.3), {}),
    ("In a study published in 1991, they found that the students who responded to their low mood by repeatedly thinking about it, going over it again and again, were still more depressed weeks later than the students who didn't.", S("spiral-stairs", (.5, .5), 1.0), {}),
    ("That's the part that matters.", K("THAT'S THE PART", ("THAT MATTERS.", "yellow"), times=[0.0, "@matters"]), {}),
    ("It wasn't how bad the mood was at the start. It was what people did with it.",
     {"mg": "versus", "left": ["AT THE START", "HOW BAD"], "right": ["WHAT MATTERED", "WHAT THEY DID"], "left_at": 0.2, "at": 2.6}, {}),
    ("Nolen-Hoeksema called this style rumination.", K(("RUMINATION.", "yellow")), {}),
    ("Going over and over your distress, and the reasons for it, without moving forward.", S("hamster-wheel", (.5, .5), 1.0), {}),
    ("Notice the cruel part.", V("moon", 9.0), {}),
    ("Rumination feels like trying to understand yourself. It feels productive.", S("write-desk", (.5, .5), 1.0), {}),
    ("But the research suggests it works the other way, it keeps the mood going.", S("wound-heart", (.5, .5), 1.0), {}),
    ("The replay isn't helping you heal.", K("NOT HELPING", ("YOU HEAL.", "yellow"), times=[0.0, "@heal"]), {}),
    ("It's feeding the wound. That's clue three.", I("wound-heart", (.55, .5), 1.6, drift=0.03), {"in": "cut"}),
]

P6 = [
    ("Clue number four is the strangest one.", CH(4, "MEMORY IS NOT A RECORDING"), {"music": "intrigue"}),
    ("Your memory is not a recording.", K("YOUR MEMORY IS", ("NOT A RECORDING.", "yellow"), times=[0.0, "@not"]), {}),
    ("Every time you recall something, your brain doesn't play it back from a file.", V("tape-reel", 6.0), {}),
    ("It rebuilds it, from pieces.", S("puzzle-rebuild", (.5, .5), 1.0), {}),
    ("Details fade, new feelings get mixed in, and the memory is stored again, slightly changed.", I("puzzle-rebuild", (.6, .5), 1.6, drift=0.03), {"in": "cut"}),
    ("This is one of the best-established ideas in memory science, and it has a strange consequence.", V("tape-player", 5.0), {}),
    ("Each replay edits the original.", K("EACH REPLAY", ("EDITS THE ORIGINAL.", "yellow"), times=[0.0, "@edits"]), {}),
    ("The version where you finally say the perfect thing feels so satisfying that it gets rehearsed, and the more it's rehearsed, the more real it starts to feel.", S("film-rewrite", (.5, .5), 1.0), {}),
    ("Meanwhile, the version where they were cruel gets sharper, too.", S("old-fight", (.5, .5), 1.3), {}),
    ("Your mind doesn't just remember the conversation. It slowly writes a new one.", S("typewriter", (.5, .5), 1.0), {}),
    ("So after a few hundred replays, you may be arguing with a version of that person who never existed, saying words they never said, in a tone they never used.", S("empty-chair-script", (.5, .5), 1.0), {}),
    ("That's why it never ends.", V("rain-glass", 7.0), {}),
    ("You can't win an argument against a character your own mind keeps rewriting.", M("YOU CAN'T WIN AGAINST", "A CHARACTER", "YOUR MIND KEEPS REWRITING.", mark=["YOUR MIND KEEPS REWRITING."], times=[0.0, "@character", "@your"]), {}),
    ("You can test this yourself.", V("laptop-night", 14.0), {}),
    ("Try to recall that conversation now, and notice how many details you're certain about.", S("details-quiz", (.5, .5), 1.0), {}),
    ("The colour of the room. What they were wearing. Whether you were sitting or standing.", K("THE COLOUR OF THE ROOM?", "WHAT THEY WERE WEARING?", "SITTING OR STANDING?", times=[0.0, "@what", "@whether"]), {}),
    ("Most people find that the certainty fades quickly once they start checking.", I("details-quiz", (.5, .5), 1.5, drift=0.03), {"in": "cut"}),
    ("Four clues. Let's put them together.", K("1. UNFINISHED", "2. SEARCHING", "3. FEEDING THE WOUND", "4. REWRITING", times=[0.0, 0.6, 1.2, 1.8]), {}),
]

P7 = [
    ("Here's what the evidence says.", S("case-board", (.5, .5), 1.0), {"music": "sad"}),
    ("Your mind found an unfinished conversation.", S("open-tab", (.5, .5), 1.2), {}),
    ("It treated it as a threat and went to work trying to solve it.", S("alarm-bell", (.5, .5), 1.2), {}),
    ("But the problem can't be solved, because the conversation is over, and the person isn't in the room.", S("empty-circle", (.3, .5), 1.3), {}),
    ("So the search never finds an answer. It just runs again.", {"mg": "loop", "text": "RUN AGAIN", "labels": ["NO ANSWER", "NO NEW INFO"]}, {}),
    ("The suspect, then, isn't a broken mind.", K("NOT A", ("BROKEN MIND.", "yellow"), times=[0.0, "@broken"]), {}),
    ("It's a helpful one, stuck in a loop.", S("tape-loop", (.5, .5), 1.0), {}),
    ("It wants an ending, and it doesn't know how to get one.", S("half-sentence", (.5, .5), 1.3), {}),
    ("And that's an important difference, because it changes what we should do.", V("rain-traffic", 1.0), {}),
    ("Fighting the thoughts doesn't work.", K("FIGHTING THE THOUGHTS", ("DOESN'T WORK.", "red"), times=[0.0, "@doesn't"]), {}),
    ("Anyone who has tried not to think about something knows it only makes the thing louder.", S("spiral-stairs", (.5, .5), 1.2), {}),
    ("Beating yourself up for replaying it adds a second problem on top of the first.", S("worse-after", (.5, .5), 1.3), {}),
    ("What works is giving the mind what it was looking for.", K("GIVE THE MIND", ("WHAT IT WANTED.", "yellow"), times=[0.0, "@looking"]), {}),
    ("Psychologists draw a useful line here.", V("write-man", 6.0), {}),
    ("Reflection asks a question that has an answer: what did I learn, and what will I do differently?", K("WHAT DID I LEARN?", ("WHAT WILL I CHANGE?", "yellow"), times=[0.0, 1.8]), {}),
    ("Rumination asks a question that has none: why did they say that, why am I like this, what if I'd answered differently?", K("WHY DID THEY SAY THAT?", "WHY AM I LIKE THIS?", ("WHAT IF I'D ANSWERED?", "red"), times=[0.0, 1.9, 3.4]), {}),
    ("One of them moves you forward. The other just keeps the tape rolling.", S("fork-road", (.5, .5), 1.0), {}),
]

P8 = [
    ("So how do we stop the tape? There are two moves. Here's the first.", V("tape-rec", 1.0), {"music": "confident"}),
    ("Catch it at the start, and change the voice.", K("MOVE ONE:", ("CATCH IT. CHANGE THE VOICE.", "yellow"), times=[0.0, "@change"]), {}),
    ("When the replay begins, say to yourself: this is the replay.", S("pause-button", (.5, .5), 1.0), {}),
    ("Just naming it creates a little space between you and the scene.", S("zoom-out", (.5, .5), 1.0), {}),
    ("You're no longer inside the room. You're watching yourself watch it.", I("zoom-out", (.5, .5), 1.7, drift=0.03), {"in": "cut"}),
    ("Then, change how you talk to yourself.", K("CHANGE HOW YOU", "TALK TO YOURSELF.", times=[0.0, "@talk"]), {}),
    ("In 2014, a psychologist named Ethan Kross and his colleagues published a set of studies on what they called distanced self-talk.", S("talk-mirror", (.5, .5), 1.0),
     {"overlays": [LT("KROSS ET AL. (2014)", "Distanced self-talk", at="@kross")]}),
    ("People who thought about a stressful moment using their own name, or the word \"he\" or \"she\", instead of \"I\", felt less distressed and handled the pressure better than people who used \"I\".",
     {"mg": "versus", "left": ["USING \"I\"", "MORE DISTRESS"], "right": ["USING YOUR NAME", "LESS DISTRESS"], "left_at": 0.3, "at": 4.0}, {}),
    ("So instead of: why did I say that?", K("WHY DID I SAY THAT?"), {}),
    ("Try: why did Sam say that? What does Sam need right now?", K(("WHY DID SAM SAY THAT?", "yellow"), ("WHAT DOES SAM NEED?", "yellow"), times=[0.0, "@what"]), {}),
    ("It sounds almost silly.", I("talk-mirror", (.5, .5), 1.4, drift=0.03), {}),
    ("But talking to yourself the way you'd talk to a friend, from the outside, helps.", S("care-heart", (.5, .5), 1.0), {}),
    ("It turns the scene from something you're drowning in into something you can look at.", S("zoom-out", (.5, .5), 1.3), {}),
    ("That's move one. Next, the harder one.", K("MOVE ONE: DONE.", ("NEXT: THE HARDER ONE.", "yellow"), times=[0.0, "@next"]), {}),
]

P9 = [
    ("Move two. Give the loop an ending.", K("MOVE TWO:", ("GIVE THE LOOP AN ENDING.", "yellow"), times=[0.0, "@give"]), {"music": "confident"}),
    ("Remember, the mind is replaying because the conversation is unfinished.", S("half-sentence", (.5, .5), 1.2), {}),
    ("So finish it, on purpose, in a way that doesn't need the other person.", S("write-desk", (.5, .5), 1.0), {}),
    ("Take a piece of paper.", V("write-man", 10.0), {}),
    ("Write down what you wish you'd said, all of it, as plainly and unfairly as you like.", I("write-desk", (.5, .5), 1.5, drift=0.03), {"in": "cut"}),
    ("Then, underneath, write one sentence that starts with: what I've decided is.", K("WHAT I'VE", ("DECIDED IS...", "yellow"), times=[0.0, "@decided"]), {}),
    ("What I've decided is that I'm not going to reopen this.", Q("What I've decided is that I'm not going to reopen this.", end="@reopen"), {}),
    ("What I've decided is that I forgive myself for freezing.", Q("What I've decided is that I forgive myself for freezing.", end="@freezing"), {}),
    ("What I've decided is that I don't need their answer.", Q("What I've decided is that I don't need their answer.", end="@answer"), {}),
    ("It doesn't have to be wise. It only has to be a decision.", K("IT DOESN'T HAVE TO BE WISE.", ("IT HAS TO BE A DECISION.", "yellow"), times=[0.0, "@only"]), {}),
    ("A decision is what closes the tab.", S("close-tab", (.5, .5), 1.0), {}),
    ("If the paper feels like too much, say it out loud, to an empty room or into a voice note you'll never send.", S("voice-note", (.5, .5), 1.0), {}),
    ("The point is the same: the words leave your head and land somewhere outside it.", I("voice-note", (.55, .4), 1.6, drift=0.03), {"in": "cut"}),
    ("And if the replay shows up again, which it probably will, don't fight it.", S("tape-loop", (.5, .5), 1.0), {}),
    ("Say: I already finished this one.", K(("\"I ALREADY FINISHED", "yellow"), ("THIS ONE.\"", "yellow"), times=[0.0, "@finished"]), {}),
    ("Then put your attention on something physical.", V("dishes", 1.0), {}),
    ("Wash a cup.", S("wash-cup", (.5, .5), 1.0), {}),
    ("Walk to the end of the street.", S("walk-street", (.5, .5), 1.0), {}),
    ("Your mind needs a new job, and your body is the best place to find one.", V("night-walk", 16.0), {}),
    ("Over a few weeks, the loops get shorter, and they come less often.", {"mg": "wave", "label": "THE LOOPS GET SHORTER", "run": 3.2}, {}),
]

P10 = [
    ("Let's go back to the question we started with.", V("tape-reel", 11.0), {"music": "warm"}),
    ("Why do you remember a three-year-old conversation word for word?", S("threshold", (.5, .5), 1.0), {}),
    ("Now we know.", K(("NOW WE KNOW.", "yellow")), {}),
    ("Because your mind isn't storing it as a memory. It's holding it as a question.", S("question-room", (.5, .5), 1.0), {}),
    ("An unfinished one, still waiting for an answer.", S("half-sentence", (.5, .5), 1.3), {}),
    ("That's not a flaw. It's care, pointed in the wrong direction.", K("NOT A FLAW.", ("CARE, AIMED WRONG.", "yellow"), times=[0.0, "@care"]), {}),
    ("Part of you is still trying to protect the person you were in that moment, and it keeps going back to make sure they're okay.", S("care-heart", (.5, .5), 1.0), {}),
    ("You can tell that part something kind.", S("talk-mirror", (.5, .5), 1.2), {}),
    ("You can tell it: that happened, it was hard, and I'm not in that room anymore.", Q("That happened, it was hard, and I'm not in that room anymore.", end="@anymore", width=24), {}),
    ("If the replays are taking over your days, if you can't sleep, or you can't stop for weeks, it's worth talking to a therapist or a doctor.", V("mug-sip", 3.0), {}),
    ("That isn't giving up. That's getting the right help for a mind that's been carrying a lot.", S("still-room", (.5, .5), 1.0), {}),
    ("The next time the tape starts playing, you'll recognise it.", V("tape-player", 9.0), {}),
    ("You'll know what it's really asking for.", K("YOU'LL KNOW WHAT", ("IT'S REALLY ASKING FOR.", "yellow"), times=[0.0, "@really"]), {}),
    ("So give it an answer.", S("decision-check", (.5, .5), 1.0), {}),
    ("And let the tape run out.", S("tape-end", (.5, .5), 1.0), {}),
]


PARTS = [P1, P2, P3, P4, P5, P6, P7, P8, P9, P10]

SFX_FOR = {"flash": "impact", "glitch": "glitch-hit", "rgb": "glitch-hit", "zoom": "sweep", "dip": "whoosh"}


def kind(v):
    return "img" if "img" in v else "video" if "video" in v else "mg"


def auto(shots):
    """Transition grammar for this video (mystery/case-file look): flash into graphics, glitch out of them, RGB split from
    stock into images, cuts otherwise; an explicit "in" wins."""
    out, prev = [], None
    for sh in shots:
        sh = dict(sh)
        k = kind(sh["v"])
        if "in" not in sh and prev:
            sh["in"] = "flash" if k == "mg" and prev != "mg" else "glitch" if prev == "mg" and k != "mg" else \
                "rgb" if (prev, k) == ("video", "img") else "cut"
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
    wj = HERE.parent / "output" / "replay" / f"part{n}_work" / "whisper.json"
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
        spec = {"out": f"../../output/replay/part{n}.mp4", "audio": f"p{n}.wav", "speed": 1.0,
                "tail": 2.0 if last else 0.45, "music_fade": 2.0 if last else 0.5, "music_cues": cues, "music_volume": 0.3,
                **({"fade_out": 2.0} if last else {}),
                "progress": True,
                "style": {"grade": "bw", "captions": "highlight", "caption_y": 0.86, "vignette": 0.42, "grain": 6},
                "shots": shots}
        (HERE / "parts" / f"part{n}.json").write_text(json.dumps(spec, indent=1, ensure_ascii=False))
        kinds = [kind(s["v"]) for s in shots]
        print(f"part {n}: {len(shots)} shots ({kinds.count('img')} AI, {kinds.count('video')} stock, {kinds.count('mg')} graphics)")
        total += len(shots)
    print("total", total)


if __name__ == "__main__":
    main()
