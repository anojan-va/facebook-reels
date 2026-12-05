"""Build parts/partN.json for "Why Breakups Hurt Like Physical Pain".

Editing style (the 7th look): moody "dusk" grade on stock (purple/blue shadows), captions on a soft dark slab with the
spoken word in yellow, iris-open transitions into graphics, blurred dissolves out of them, a part chip (n / 7),
and brain / heartbeat / craving-battery / no-contact graphics.
Usage: python3 build.py   (after the first render, long image/stock shots are re-split from Whisper timings)
"""
import json
import re
from pathlib import Path

HERE = Path(__file__).parent


def I(n, f=(.5, .5), z=1.1, **kw):
    return {"img": f"../img/b-{n}.jpg", "focus": list(f), "zoom": z, **kw}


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


def TITLE(text, at, y=0.78):
    return {"mg": "title", "text": text, "at": at, "y": y, "size": 96}


TRACKS = {"sad": ("../../../reels/audio/music/silent-descent.mp3", 50.0),
          "intrigue": ("../../../reels/audio/music/echoes.mp3", 140.0),
          "tense": ("../../../reels/audio/music/out-of-this-world.mp3", 80.0),
          "warm": ("../../../reels/audio/music/fifth-of-february.mp3", 20.0),
          "confident": ("../../../reels/audio/music/unforgiven.mp3", 90.0)}

BR_L, BR_R, BR_B = [-540, -250], [540, -250], [0, 440]    # label offsets for the brain graphic

P1 = [
    ("It's two in the morning.", I("awake-night", (.55, .45), 1.0, to=[.5, .4], to_zoom=1.4, drift=0), {"sfx": ["hook"], "music": "intrigue"}),
    ("You're lying in the dark, and your chest feels heavy, like someone is sitting on it.", I("chest-heavy", (.55, .4), 1.0, to=[.55, .45], to_zoom=1.45, drift=0), {}),
    ("Your stomach is in knots.", I("stomach-knot", (.55, .55), 1.35), {}),
    ("You haven't eaten properly in days.", V("sad-man-window-0", 1.0), {}),
    ("And you've picked up your phone again,", V("texting-phone-night-6", 1.0), {}),
    ("just to look at one photo, one old message,", I("ex-photo", (.5, .45), 1.05, to_zoom=1.5, drift=0), {}),
    ("one profile you promised yourself you'd stop checking.", V("texting-phone-night-5", 1.0), {}),
    ("Nothing is physically wrong with you.", I("doctor-nothing", (.5, .55), 1.0, drift=0.06), {}),
    ("You're not injured.", V("doctor-patient-7", 1.0), {}),
    ("A doctor would find nothing.", I("doctor-nothing", (.8, .45), 1.6), {}),
    ("And yet it hurts. Really hurts.", K("AND YET", ("IT HURTS.", "red"), times=[0.0, "@hurts"]), {"sfx": [{"name": "bass", "at": "@hurts", "gain": 0.7}]}),
    ("Not in a poetic, figure-of-speech way, but in a way you can actually feel in your body.", I("heavy-weight", (.5, .45), 1.0, to_zoom=1.35, drift=0), {}),
    ("So is it all in your head?", K("ALL IN YOUR", ("HEAD?", "yellow"), times=[0.0, "@head"]), {}),
    ("Are you being dramatic?", I("dramatic", (.5, .35), 1.5), {}),
    ("Are you weak, because you can't just move on?", I("curled-up", (.55, .45), 1.0, to_zoom=1.4, drift=0), {}),
    ("No.", K(("NO.", "yellow")), {"sfx": [{"name": "impact", "gain": 0.7}]}),
    ("And here's why. Scientists have put people who were going through a breakup", V("brain-scan-0", 1.0), {}),
    ("inside a brain scanner, and what they found is hard to argue with.", I("scanner", (.5, .5), 1.0, to_zoom=1.35, drift=0), {}),
    ("The pain of a breakup lights up some of the same areas of the brain as physical pain.",
     {"mg": "brain", "title": "WHAT THE SCAN SHOWED", "regions": [["BREAKUP PAIN", [560, 230], BR_R], ["PHYSICAL PAIN", [420, 200], BR_L]], "times": ["@breakup", "@physical"]},
     {"sfx": [{"name": "reveal", "at": "@breakup", "gain": 0.6}]}),
    ("Your brain isn't exaggerating.", K("YOUR BRAIN ISN'T", ("EXAGGERATING.", "yellow"), times=[0.0, "@exaggerating"]), {}),
    ("It's treating this like an injury.", I("stress-heart", (.5, .4), 1.3), {}),
    ("But that's only half the story.", I("fog-street", (.5, .5), 1.0, to_zoom=1.35, drift=0), {"music": "tense", "pause_before": 0.25}),
    ("Because there's a second thing happening in your brain right now,", I("brain-areas", (.7, .35), 1.2, drift=0.06), {}),
    ("and it looks a lot less like pain and a lot more like withdrawal.", VS(["LESS LIKE", "PAIN"], ["MORE LIKE", "WITHDRAWAL"], "@withdrawal", left_at="@pain"), {"in": "glitch"}),
    ("It explains the one habit that keeps almost everyone stuck for months.", I("craving-phone", (.45, .55), 1.0, to_zoom=1.4, drift=0), {"music_fx": "muffle"}),
    ("In this video, I'll show you what's really happening in your brain after a breakup,", V("brain-scan-1", 1.0), {"music": "warm"}),
    ("why checking on them makes it worse,", V("texting-phone-night-6", 4.0), {}),
    ("and the five things that actually help you heal faster.", {"mg": "list", "headline": "5 WAYS TO HEAL FASTER", "n": 5}, {}),
    ("Stay with me, because the last one is the one most people skip.", K("THE LAST ONE", ("MOST PEOPLE SKIP.", "yellow"), times=[0.0, "@most"]), {}),
]

P2 = [
    ("I remember my first real breakup.", V("couple-argument-0", 1.0), {"music": "sad"}),
    ("Not the argument, not the final conversation.", V("couple-argument-5", 1.0), {}),
    ("What I remember is the physical part.", I("chest-heavy", (.55, .35), 1.45), {}),
    ("For about two weeks I felt like I had the flu.", V("woman-crying-6", 1.0), {}),
    ("I was exhausted, my body ached,", I("curled-up", (.55, .45), 1.0, to_zoom=1.35, drift=0), {}),
    ("and I kept pressing my hand against my chest as if I could push the feeling out.", I("chest-heavy", (.6, .32), 1.9), {}),
    ("I told myself I was being ridiculous.", I("dramatic", (.5, .3), 1.5), {}),
    ("Then I read the research, and I realised I wasn't.", K("I WASN'T", ("RIDICULOUS.", "yellow"), times=[0.0, "@realised"]), {}),
    ("In 2011, a psychologist called Ethan Kross, at the University of Michigan, ran an experiment that sounds almost cruel.", V("brain-scan-7", 1.0),
     {"music": "tense", "pause_before": 0.25, "overlays": [LT("ETHAN KROSS (2011)", "University of Michigan · PNAS", at="@Ethan")]}),
    ("He recruited forty people who had recently been left by someone they weren't ready to lose.",
     {"mg": "grid", "rows": 4, "cols": 10, "h": 110, "cy": 0.45, "lit": [0, 40, 0.3, 2.4], "label": "40 PEOPLE, RECENTLY LEFT"}, {}),
    ("Each of them lay in a brain scanner.", I("scanner", (.55, .5), 1.0, to_zoom=1.5, drift=0), {}),
    ("In one part of the experiment, they looked at a photo of their ex and thought about the breakup.", I("ex-photo", (.5, .45), 1.0, to_zoom=1.4, drift=0), {}),
    ("In another, a researcher pressed something hot against their forearm.", I("hot-arm", (.5, .5), 1.0, drift=0.06), {}),
    ("Hot enough to hurt, but safe.", K("HOT ENOUGH TO HURT.", ("BUT SAFE.", "yellow"), times=[0.0, "@safe"]), {}),
    ("Then he compared the scans.", V("brain-scan-5", 1.0), {}),
    ("And the areas that lit up while they looked at their ex overlapped with the areas that lit up during the heat.",
     {"mg": "brain", "title": "THE SAME BRAIN AREAS", "regions": [["LOOKING AT THEIR EX", [520, 215], BR_L], ["DURING THE HEAT", [480, 240], BR_R]], "times": ["@ex", "@heat"]},
     {"sfx": [{"name": "impact", "at": "@overlapped", "gain": 0.6}]}),
    ("Parts of the brain that process how physical pain feels, not just how much it upsets you.", I("brain-areas", (.65, .4), 1.2, drift=0.06), {}),
    ("Not exactly the same.", K("NOT EXACTLY", ("THE SAME.", "white"), times=[0.0, "@same"]), {}),
    ("Heat doesn't feel like heartbreak.", K("HEAT", "ISN'T", ("HEARTBREAK.", "yellow"), times=[0.0, "@feel", "@heartbreak"]), {}),
    ("But the brain was using part of its pain system for both.", V("brain-scan-1", 3.0), {}),
    ("So when you say, my heart hurts, you're not being poetic.", I("broken-heart", (.5, .45), 1.0, to_zoom=1.35, drift=0), {"music": "sad"}),
    ("Your brain is quietly agreeing with you.", K("YOUR BRAIN", ("AGREES WITH YOU.", "yellow"), times=[0.0, "@agreeing"]), {"voice_fx": {"at": "@agreeing", "fx": "echo"}}),
]

P3 = [
    ("So why would your brain do this?", I("sleepless-calm", (.5, .45), 1.0, to_zoom=1.3, drift=0), {"music": "tense"}),
    ("Why would it use the pain system for something that isn't an injury?", I("doctor-nothing", (.5, .5), 1.55), {}),
    ("One of the leading explanations goes back a very long way.", I("cave-fire", (.55, .5), 1.0, to=[.6, .5], to_zoom=1.3, drift=0), {}),
    ("For most of human history, being alone was dangerous.", I("cave-fire", (.78, .4), 1.7), {}),
    ("A person cast out of the group had no one to share food with, no one to keep watch at night, no one to help when they were hurt.",
     K("NO ONE TO SHARE FOOD", "NO ONE TO KEEP WATCH", ("NO ONE TO HELP", "yellow"), times=[0.0, "@keep", "@help"]), {}),
    ("Belonging wasn't a luxury. It was survival.", M("BELONGING WASN'T A LUXURY.", "IT WAS SURVIVAL.", mark=["IT WAS SURVIVAL."], times=[0.0, "@survival"]), {}),
    ("So the brain developed an alarm.", I("alarm-bell", (.5, .5), 1.0, to_zoom=1.3, drift=0), {"sfx": [{"name": "zap", "at": "@alarm", "gain": 0.5}]}),
    ("And the most effective alarm it already had was pain.", I("alarm-bell", (.5, .58), 1.3), {}),
    ("Pain is hard to ignore. It says, stop everything and fix this.", K("STOP EVERYTHING.", ("FIX THIS.", "yellow"), times=[0.0, "@fix"]), {}),
    ("The same system that tells you to pull your hand from a fire", I("hot-arm", (.55, .5), 1.4), {}),
    ("also tells you, something is wrong with your connection to someone who mattered.", V("holding-hands-2", 1.0), {}),
    ("That's why a breakup doesn't feel like a sad thought.", I("feelings-bubbles", (.5, .35), 1.2, drift=0.06), {}),
    ("It feels like an emergency.", K(("EMERGENCY.", "red")), {"sfx": [{"name": "bass", "gain": 0.7}]}),
    ("Your body is flooded with stress hormones.", I("stress-heart", (.5, .4), 1.25), {}),
    ("Your heart races.", {"mg": "ecg", "bpm_from": 72, "bpm_to": 128, "label": "HEART RATE", "run": 1.5}, {"sfx": [{"name": "heartbeat", "at": 0.2}, {"name": "heartbeat", "at": 0.7}]}),
    ("Your sleep falls apart.", V("texting-phone-night-3", 1.0), {}),
    ("Your appetite disappears. You can't focus.", V("woman-crying-7", 1.0), {}),
    ("Your brain is in survival mode, and it's treating the loss of one person as a threat to your safety.", V("city-rain-night-0", 1.0), {}),
    ("Doctors even have a name for the extreme end of this.", V("doctor-patient-7", 3.0), {}),
    ("It's called broken heart syndrome, where intense emotional stress can temporarily weaken the heart muscle.",
     I("broken-heart", (.5, .4), 1.2, to_zoom=1.6, drift=0), {"overlays": [TITLE("BROKEN HEART SYNDROME", "@broken", y=0.12)]}),
    ("It's rare, and usually temporary.", K("RARE.", ("AND USUALLY TEMPORARY.", "yellow"), times=[0.0, "@usually"]), {}),
    ("But the fact that it exists tells you how real this is.", I("stress-heart", (.5, .45), 1.0, drift=0.06), {}),
    ("So the first thing to understand is this.", K("#1", ("UNDERSTAND THIS", "yellow"), times=[0.0, "@understand"]), {"music": "warm", "pause_before": 0.25}),
    ("You are not weak.", K(("YOU ARE NOT WEAK.", "yellow")), {"sfx": [{"name": "impact", "gain": 0.6}]}),
    ("You are a human being with an alarm system that's doing exactly what it was built to do.", I("alarm-bell", (.5, .55), 1.0, to_zoom=1.3, drift=0), {}),
    ("The problem is that it can't tell the difference between a lion and a message that never got a reply.", I("lion-phone", (.5, .5), 1.0, to_zoom=1.35, drift=0), {"sfx": [{"name": "boom", "at": "@lion", "gain": 0.4}]}),
]

P4 = [
    ("Now for the second thing, the one that explains why you keep checking.", K("#2", ("THE CRAVING", "yellow"), times=[0.0, "@second"]), {"music": "tense"}),
    ("A researcher called Helen Fisher, an anthropologist who has spent decades studying romantic love,", V("brain-scan-1", 5.0),
     {"overlays": [LT("HELEN FISHER", "Anthropologist · studies romantic love", at="@Helen")]}),
    ("scanned people who had just been rejected in love.", V("brain-scan-0", 4.0), {}),
    ("And she found something many people don't expect.", I("brain-areas", (.7, .4), 1.6), {}),
    ("Alongside the pain, the parts of the brain involved in reward and craving were active.",
     {"mg": "brain", "title": "REJECTED IN LOVE", "regions": [["PAIN", [560, 230], BR_R], ["REWARD + CRAVING", [470, 350], BR_B]], "times": ["@pain", "@reward"]}, {}),
    ("The same family of systems that's involved when a person intensely wants something, the way an addict wants a drug.", I("craving-phone", (.5, .55), 1.0, to_zoom=1.4, drift=0), {}),
    ("Think about what that means.", I("feelings-bubbles", (.5, .35), 1.5), {}),
    ("In a relationship, your brain learned to link this person with reward.", V("holding-hands-1", 1.0), {}),
    ("Their voice, their messages, their touch.", K("THEIR VOICE.", "THEIR MESSAGES.", ("THEIR TOUCH.", "yellow"), times=[0.0, "@messages", "@touch"]), {}),
    ("All of it triggered dopamine.", K(("DOPAMINE.", "yellow")), {"sfx": [{"name": "sparkle", "at": "@dopamine"}]}),
    ("Then, suddenly, the supply is cut off.", I("hands-reach", (.5, .45), 1.0, to_zoom=1.25, drift=0), {"sfx": [{"name": "glitch-hit", "at": "@cut", "gain": 0.5}]}),
    ("But your brain doesn't understand that it's over.", I("ex-photo", (.5, .4), 1.4), {}),
    ("It just knows that something it badly wants is missing.", I("window-cafe", (.4, .55), 1.0, to_zoom=1.3, drift=0), {}),
    ("So it does what a craving brain does.", I("reread-chat", (.55, .4), 1.0, drift=0.06), {}),
    ("It pushes you to look.", K("IT PUSHES YOU TO", ("LOOK.", "yellow"), times=[0.0, "@look"]), {}),
    ("Check their profile. Reread the old messages.", V("texting-phone-night-5", 3.0), {}),
    ("Drive past the place where you used to meet.", V("city-rain-night-3", 1.0), {}),
    ("Each time you do, you get a tiny hit.", {"mg": "battery", "start": 10, "end": 68, "label": "A TINY HIT OF RELIEF", "at": 0.3}, {"sfx": [{"name": "sparkle", "at": "@tiny"}]}),
    ("A little relief, a little hope, a little pain.", K("A LITTLE RELIEF.", "A LITTLE HOPE.", ("A LITTLE PAIN.", "red"), times=[0.0, "@hope", "@pain"]), {}),
    ("And each time, you teach your brain that the craving works.", I("craving-phone", (.5, .55), 1.35), {}),
    ("That's why checking on them feels like relief for ten seconds,", {"mg": "timer", "seconds": 10, "label": "RELIEF", "end_label": "GONE", "run": 2.6}, {}),
    ("and like starting over for the rest of the day.", I("curled-up", (.5, .45), 1.3), {}),
    ("Here's the thing.", I("sleepless-calm", (.5, .4), 1.0, drift=0.07), {"music": "warm", "pause_before": 0.25}),
    ("The craving isn't a sign that you should go back.", K("THE CRAVING ISN'T", ("A SIGN.", "yellow"), times=[0.0, "@sign"]), {}),
    ("It isn't proof that they were the one.", I("ex-photo", (.6, .4), 1.5), {}),
    ("It's a sign that your brain was trained, and the training has been interrupted.", I("brain-areas", (.7, .35), 1.3, drift=0.06), {}),
    ("Withdrawal feels like love, but it isn't proof of it.", M("WITHDRAWAL FEELS LIKE LOVE.", "IT ISN'T PROOF.", mark=["IT ISN'T PROOF."], times=[0.0, "@proof"]), {"sfx": [{"name": "impact", "at": "@proof", "gain": 0.6}]}),
]

P5 = [
    ("So how do you actually heal faster?", K("HOW TO HEAL", ("FASTER.", "yellow"), times=[0.0, "@faster"]), {"music": "warm"}),
    ("I can't make it painless.", V("city-rain-night-0", 4.0), {}),
    ("But I can tell you what makes a real difference.", V("sunrise-window-morning-0", 1.0), {}),
    ("The first thing is to cut the supply.", K("#1", ("CUT THE SUPPLY", "yellow"), times=[0.0, "@cut"]), {}),
    ("If your brain is craving, every check is feeding it.", I("craving-phone", (.45, .55), 1.0, drift=0.06), {}),
    ("So make it harder to check.", I("mute-phone", (.5, .5), 1.0, to_zoom=1.25, drift=0), {}),
    ("Mute them. Archive the chat. Unfollow, or at least hide, their profile.",
     {"mg": "checklist", "title": "HARDER TO CHECK", "items": ["MUTE THEM", "ARCHIVE THE CHAT", "UNFOLLOW OR HIDE THEIR PROFILE"], "times": ["@Mute", "@Archive", "@Unfollow"]}, {}),
    ("Put their photos somewhere you don't see every day.", I("photo-box", (.55, .5), 1.0, to_zoom=1.3, drift=0), {}),
    ("It isn't about being cold.", K("NOT ABOUT", ("BEING COLD.", "white"), times=[0.0, "@cold"]), {}),
    ("It's about letting the craving fade, and it can't fade while you keep feeding it.", {"mg": "battery", "start": 100, "end": 15, "label": "THE CRAVING", "at": 0.4}, {}),
    ("I won't pretend this is easy.", V("woman-crying-1", 1.0), {}),
    ("When I did it, the first few days were awful.", I("reread-chat", (.5, .4), 1.25), {}),
    ("I reached for my phone ten times an hour.", V("texting-phone-night-4", 1.0), {}),
    ("But the urge came in waves. It rose, it peaked, and it passed, usually within minutes, if I didn't follow it.", {"mg": "wave", "label": "THE URGE"}, {}),
    ("And every time I let one pass, the next one felt weaker.", K("EVERY TIME", ("IT GETS WEAKER.", "yellow"), times=[0.0, "@weaker"]), {"sfx": [{"name": "sparkle", "at": "@weaker"}]}),
    ("The second thing is to give the pain a name.", K("#2", ("NAME THE PAIN", "yellow"), times=[0.0, "@name"]), {"music": "confident", "pause_before": 0.25}),
    ("When a feeling is huge and shapeless, your brain treats it like danger.", I("feelings-bubbles", (.5, .35), 1.15, drift=0.06), {}),
    ("When you put words on it, it gets smaller.", I("journal-write", (.5, .5), 1.0, to_zoom=1.3, drift=0), {}),
    ("Write down what you're feeling, in plain words.", I("journal-write", (.5, .78), 1.7), {}),
    ("I'm sad. I'm angry. I feel rejected. I'm scared I'll be alone.",
     {"mg": "sticky", "notes": ["I'm sad", "I'm angry", "I feel rejected", "I'm scared I'll be alone"], "times": ["@sad", "@angry", "@rejected", "@scared"]}, {}),
    ("Don't make it pretty. Don't send it to anyone.", K("DON'T MAKE IT PRETTY.", ("DON'T SEND IT.", "yellow"), times=[0.0, "@send"]), {}),
    ("Just get it out of your head and onto the page.", I("journal-write", (.55, .55), 1.35), {}),
    ("It can feel strange at first.", I("feelings-bubbles", (.5, .35), 1.7), {}),
    ("But a feeling you can see is a feeling you can handle.", M("A FEELING YOU CAN SEE", "IS ONE YOU CAN HANDLE.", mark=["IS ONE YOU CAN HANDLE."], times=[0.0, "@handle"]), {}),
    ("A feeling you can't name is one that just fills the whole room.", I("curled-up", (.5, .45), 1.0, to_zoom=1.3, drift=0), {}),
]

P6 = [
    ("The third thing is to move your body.", K("#3", ("MOVE YOUR BODY", "yellow"), times=[0.0, "@move"]), {"music": "warm"}),
    ("Not because exercise is magic, but because your body is full of stress, and it needs somewhere to go.", I("stress-heart", (.5, .4), 1.0, to_zoom=1.3, drift=0), {}),
    ("A walk, a run, a workout,", I("run-dawn", (.5, .45), 1.0, to_zoom=1.4, drift=0), {}),
    ("even dancing alone in your kitchen.", V("dancing-alone-4", 1.0), {}),
    ("Pain that lives in the body needs a way out through the body.", V("yoga-stretching-0", 1.0), {}),
    ("For me, thirty minutes of moving was often the difference between a night of spiralling and a night of actual sleep.",
     {"mg": "timer", "seconds": 1800, "label": "30 MINUTES OF MOVING", "end_label": "SLEEP"}, {}),
    ("The fourth thing is to stop replaying the story.", K("#4", ("STOP REPLAYING THE STORY", "yellow"), times=[0.0, "@stop"]), {"music": "intrigue", "pause_before": 0.25}),
    ("Your brain will keep editing the memory.", I("film-cut", (.5, .55), 1.0, to_zoom=1.4, drift=0), {}),
    ("It will show you the best moments and quietly hide the bad ones.", V("photo-album-0", 1.0), {}),
    ("So write two lists.", I("two-lists", (.5, .45), 1.0, drift=0.06), {}),
    ("One with what was good about the relationship.", I("two-lists", (.3, .45), 1.6), {}),
    ("And one, just as honest, with what wasn't.", VS(["LIST ONE", "THE GOOD"], ["LIST TWO", "THE REAL"], "@honest", left_at=0.0), {}),
    ("The times you felt alone, ignored, anxious, or small.", K("ALONE.", "IGNORED.", "ANXIOUS.", ("SMALL.", "red"), times=[0.0, "@ignored", "@anxious", "@small"]), {}),
    ("Keep that second list on your phone.", I("phone-memory", (.55, .4), 1.0, to_zoom=1.3, drift=0), {}),
    ("When the craving says, they were perfect, read it.", Q("\"They were perfect.\"", end="@perfect", width=26), {}),
    ("It's not about hating them.", K("NOT ABOUT", ("HATING THEM.", "white"), times=[0.0, "@hating"]), {}),
    ("It's about seeing the whole picture.", K("SEE THE", ("WHOLE PICTURE.", "yellow"), times=[0.0, "@whole"]), {"sfx": [{"name": "sparkle", "at": "@whole"}]}),
    ("And the fifth thing, the one most people skip, is to let people in.", K("#5", ("LET PEOPLE IN", "yellow"), times=[0.0, "@let"]), {"music": "warm", "pause_before": 0.25}),
    ("Remember, the pain of rejection is your brain's alarm for disconnection.", I("alarm-bell", (.5, .5), 1.2, drift=0.06), {}),
    ("In my experience, that alarm turns down when you feel connected again.", V("friends-hugging-1", 1.0), {}),
    ("Call a friend.", I("phone-friend", (.5, .45), 1.0, to_zoom=1.3, drift=0), {}),
    ("Sit in a room with someone who loves you, even if you don't talk.", I("friend-sofa", (.5, .55), 1.0, to_zoom=1.3, drift=0), {}),
    ("Let someone hug you.", V("talking-to-friend-1", 1.0), {}),
    ("That isn't weakness. It's exactly what your brain is asking for.", I("hands-reach", (.55, .4), 1.0, to_zoom=1.3, drift=0), {}),
    ("Don't hide. When you're hurting, the instinct is to disappear.", I("curled-up", (.5, .45), 1.0, drift=0.06), {}),
    ("Resist it. Hiding keeps the alarm ringing.", I("alarm-bell", (.5, .35), 1.6), {"sfx": [{"name": "zap", "at": "@ringing", "gain": 0.4}]}),
]

P7 = [
    ("Now, one more thing, because I don't want to leave you with just a list.", I("sleepless-calm", (.5, .45), 1.0, to_zoom=1.3, drift=0), {"music": "warm"}),
    ("You might be wondering how long this takes.", V("rain-window-1", 1.0), {}),
    ("I wish I could give you a number. I can't.", K("I CAN'T GIVE YOU", ("A NUMBER.", "yellow"), times=[0.0, "@number"]), {}),
    ("Anyone who gives you an exact date is guessing.", I("dramatic", (.5, .4), 1.4), {}),
    ("Some people feel lighter in weeks. For others it takes months.", VS(["SOME PEOPLE", "WEEKS"], ["OTHERS", "MONTHS"], "@others", left_at=0.0), {}),
    ("It depends on how long you were together, how it ended, and what else is going on in your life.",
     K("HOW LONG", "HOW IT ENDED", ("WHAT ELSE IS GOING ON", "yellow"), times=[0.0, "@ended", "@else"]), {}),
    ("But here's what I know.", I("stand-up", (.5, .35), 1.2, drift=0.06), {"music": "confident", "pause_before": 0.25}),
    ("It doesn't hurt like this forever.", K("IT DOESN'T HURT", ("LIKE THIS FOREVER.", "yellow"), times=[0.0, "@forever"]), {"sfx": [{"name": "impact", "at": "@forever", "gain": 0.6}]}),
    ("The brain is built to adapt.", I("brain-areas", (.7, .4), 1.2, drift=0.06), {}),
    ("The craving fades.", {"mg": "battery", "start": 100, "end": 10, "label": "THE CRAVING", "at": 0.1, "run": 1.5}, {}),
    ("The alarm quiets.", V("rain-window-3", 1.0), {}),
    ("The memories lose their sting.", I("ex-photo", (.5, .4), 1.0, to_zoom=1.5, drift=0), {}),
    ("Not because you forgot, but because your brain finally learned that the emergency is over.", I("afternoon-park", (.5, .45), 1.0, to_zoom=1.3, drift=0), {}),
    ("And one day, probably when you're not expecting it, you'll notice something.", V("sunrise-window-morning-1", 1.0), {"music": "warm", "pause_before": 0.25}),
    ("You'll go a whole afternoon without thinking about them.", V("jogging-sunrise-0", 1.0), {}),
    ("Then a whole day.", K(("A WHOLE DAY.", "yellow")), {"sfx": [{"name": "sparkle", "gain": 0.5}]}),
    ("You'll hear their name and feel something small instead of something huge.", VS(["THEN", "HUGE"], ["NOW", "SMALL"], "@small", left_at=0.0), {}),
    ("That isn't a betrayal of what you had. That's healing.", M("NOT A BETRAYAL.", "THAT'S HEALING.", mark=["THAT'S HEALING."], times=[0.0, "@healing"]), {"sfx": [{"name": "reveal", "at": "@healing", "gain": 0.6}]}),
    ("So if you're in the middle of it right now, be gentle with yourself.", V("city-rain-night-5", 1.0), {}),
    ("You're not overreacting. You're not weak.", M("NOT OVERREACTING.", "NOT WEAK.", mark=["NOT OVERREACTING.", "NOT WEAK."], times=["@overreacting", "@weak"]), {}),
    ("Your brain is doing what brains do, and it's doing it loudly.", I("brain-areas", (.7, .35), 1.0, to_zoom=1.3, drift=0), {}),
    ("Cut the supply, name the pain, move your body, see the whole story, and let people in.",
     {"mg": "checklist", "title": "HEAL FASTER", "items": ["CUT THE SUPPLY", "NAME THE PAIN", "MOVE YOUR BODY", "SEE THE WHOLE STORY", "LET PEOPLE IN"], "times": ["@Cut", "@name", "@move", "@see", "@let"]}, {}),
    ("If this hit home, send it to someone who's hurting tonight.", K("SEND THIS TO", ("SOMEONE HURTING TONIGHT", "yellow"), times=[0.0, "@someone"]), {}),
    ("They may not say it, but they'll need it.", I("hands-reach", (.55, .4), 1.0, to_zoom=1.25, drift=0), {}),
    ("And if you made it to the end of this video, that's already one more hard day behind you.", I("sunrise-hill", (.5, .65), 1.2, drift=0.06), {}),
    ("I'll see you in the next one.", V("sunrise-window-morning-0", 3.0), {}),
]

PARTS = [P1, P2, P3, P4, P5, P6, P7]
SFX_FOR = {"iris": "sweep", "blur": "swoosh", "glitch": "glitch-hit", "zoom": "sweep", "flash": "swoosh-fast", "dip": "whoosh"}


def kind(v):
    return "img" if "img" in v else "video" if "video" in v else "mg"


def auto(shots):
    """Transition grammar for this video: iris-open into graphics, blurred dissolve out of them and from stock into
    images, cuts otherwise; an explicit "in" (glitch on the twist) wins."""
    out, prev = [], None
    for sh in shots:
        sh = dict(sh)
        k = kind(sh["v"])
        if "in" not in sh and prev:
            sh["in"] = "iris" if k == "mg" and prev != "mg" else "blur" if prev == "mg" and k != "mg" else \
                "blur" if (prev, k) == ("video", "img") else "cut"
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
    wj = HERE.parent / "output" / "breakups" / f"part{n}_work" / "whisper.json"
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
        spec = {"out": f"../../output/breakups/part{n}.mp4", "audio": f"p{n}.wav", "speed": 1.0,
                "tail": 2.0 if last else 0.45, "music_fade": 2.0 if last else 0.5, "music_cues": cues, "music_volume": 0.32,
                **({"fade_out": 2.0} if last else {}),
                "style": {"grade": "dusk", "captions": "slab", "caption_y": 0.86, "vignette": 0.42, "grain": 5,
                          "chip": {"text": f"{n} / 7", "from": 3.0}},
                "shots": shots}
        (HERE / "parts" / f"part{n}.json").write_text(json.dumps(spec, indent=1, ensure_ascii=False))
        kinds = [kind(s["v"]) for s in shots]
        print(f"part {n}: {len(shots)} shots ({kinds.count('img')} AI, {kinds.count('video')} stock, {kinds.count('mg')} graphics)")
        total += len(shots)
    print("total", total)


if __name__ == "__main__":
    main()
