import json, sys
src = json.load(open("../text-2am/gen-01.json"))
pre = src["jobs"][0]["prompt"].split(" Setting:")[0]
ROOM = "a dim apartment room"
J = {
"shower": ("a small bathroom shower cabin with steam", "the yellow man stands in the shower under falling water drops, eyes open and distant, thin white thought-bubble outlines floating above his head filled with scribble lines"),
"threshold": ("a dark hallway", "the yellow man stands at the open door of a small brightly lit empty room, a chair and a table inside, as if stepping back into a memory; warm white light spills out"),
"win-argument": (ROOM, "the yellow man stands alone in the dark room pointing one finger forward triumphantly, mouth open as if giving a speech, a big white speech-bubble outline filled with scribble lines floating in front of him"),
"worse-after": ("a bathroom", "the yellow man sits on the edge of a bathtub with his head in his hands, a towel on his shoulders, tired and deflated, steam faintly visible"),
"case-board": (ROOM, "an investigation board on the wall with white thumbtacks, blank paper cards and thin white strings connecting them, a big white question mark in the middle; the yellow man stands in front of the board with his hand on his chin"),
"case-file": ("a desk in the dark", "a closed case-file folder on a desk with a magnifying glass lying on it and a desk lamp casting a cone of light; the small yellow man stands beside the desk looking at the folder"),
"edit-film": (ROOM, "the yellow man holds a pencil and a long white film strip with several frames, erasing and redrawing one frame, frames drawn as simple empty white rectangles"),
"trial": ("a plain dark courtroom", "a wooden gavel and a pair of balance scales on a table, the yellow man stands behind the table arguing with both hands raised, no other people"),
"rehearsal": ("a hallway with a tall mirror", "the yellow man stands in front of a tall white-framed mirror practising a speech with his hand gesturing, the mirror shows only a plain dark glass with a white shine line, no reflection of a person"),
"magnify-phone": (ROOM, "the yellow man holds a big magnifying glass over a phone lying on a table, the phone screen shows only plain white lines like a chat, he is leaning in puzzled"),
"train-window": ("a night commuter train carriage", "the yellow man sits alone on a train seat by the window, forehead near the glass, tired, white outline of passing city lights outside, empty seats around"),
"bed-dark": ("a dark bedroom", "the yellow man lies in bed with eyes open under the covers, a faint white thought-loop scribble floating above his head"),
"old-fight": (ROOM, "only ONE yellow man, sitting on a chair facing an empty white outline chair; two thin white speech-bubble outlines filled with jagged lines float in the air between the chairs; no second person at all"),
"open-tab": ("a plain black field", "a large white outlined browser window with a row of many small tabs on top, one tab glowing yellow, the window contains only a thin white circle; the small yellow man stands in front of it looking up"),
"tab-pull": ("a plain black field", "a thick white rope tied to the yellow man's head pulling him toward a glowing open browser-tab window floating on the right, he leans back resisting"),
"half-sentence": ("a plain black field", "a single white line of dashes that trails off into dots at the end, like an unfinished sentence, the small yellow man stands below the line looking up at it, with a throat glow"),
"throat-words": ("a dark room", "close-up of the yellow man's head and neck from the side, a small white speech-bubble outline stuck in his throat, mouth closed tightly"),
"blank-page": ("a dark room", "a big blank white page floating in the air with a pen hovering above it, the yellow man looking at the page, unfinished feeling"),
"alarm-bell": ("a plain black field", "an old-fashioned white outline alarm bell ringing with thin white vibration lines above the yellow man's head, he winces"),
"empty-circle": ("a dark open space with a ring of empty chairs", "the yellow man stands outside a circle of empty white outline chairs, looking in; nobody else is in the picture"),
"refresh-loop": ("a plain black field", "a large white outlined search window with a circular refresh arrow spinning, the small yellow man stands watching it, hopeful then tired"),
"search-bar": ("a plain black field", "a large white search bar with a magnifying glass and an empty cursor, the yellow man leaning over it with arms crossed"),
"relief-bulb": ("a dark room", "the yellow man looks up at a glowing white light bulb that has just appeared above his head, small relief smile, short flash lines"),
"earthquake": ("a city street with simple white outline buildings tilting slightly", "cracks in the ground and buildings shaking drawn as thin white lines with vibration marks; the yellow man stands steady in the middle with arms slightly out for balance"),
"wound-heart": ("a plain black field", "a white outline heart with a bandage on it, a small thin white hand-shaped finger poking the bandage; the yellow man stands beside the heart watching"),
"spiral-stairs": ("a plain black field", "a white outline spiral staircase going nowhere, the yellow man walking up it, the stairs loop back on themselves"),
"puzzle-rebuild": ("a plain black field", "ONE solid glowing yellow man standing and holding a single white jigsaw puzzle piece up to examine it; behind him, white outline jigsaw pieces are assembling into a simple picture of a window; his whole body is solid yellow, no clothes, no other figures or shadows"),
"film-rewrite": (ROOM, "a vintage movie projector projecting onto the wall a scene drawn in white lines, the projected scene shows an empty chair and speech bubbles with a pencil drawing over it; the yellow man sits and watches"),
"typewriter": ("a dark desk", "the yellow man sits at an old typewriter, a long white paper streaming out of it and curling on the floor, he types fast with a worried face"),
"empty-chair-script": (ROOM, "a single empty chair facing the yellow man, a white script page lying on it, the man holding a pencil to edit it"),
"details-quiz": (ROOM, "the yellow man stands in the room with white question marks floating over the objects around him: a lamp, a chair, a window, a sweater on a hook, scratching his head"),
"hamster-wheel": ("a plain black field", "the yellow man running on a giant white outline hamster wheel, sweating, going nowhere, motion lines"),
"tape-loop": ("a plain black field", "a white outline audio cassette with its tape unspooled in a big loop around the yellow man's feet, he stands in the loop looking at it"),
"fork-road": ("a plain pure black field with no sky colour", "pure black background, a white outline road splitting into two paths, one going straight ahead and one curving back in a circle; the glowing yellow man stands at the fork; strictly black, white and yellow only, no colour in the sky, no signs or text"),
"pause-button": ("a plain black field", "the yellow man presses a huge white pause button symbol floating in front of him with one hand, calm determination"),
"zoom-out": ("a dark room seen from far above", "very wide high angle view of a small room, the tiny yellow man sits on a chair in the middle, a lot of dark space around him, quiet"),
"talk-mirror": ("a dim room with a white-framed mirror", "the yellow man looks at himself kindly in a mirror, the mirror shows a white speech-bubble outline with a heart shape and no reflection of a person, gentle posture"),
"write-desk": ("a dark desk with a lamp", "the yellow man sits at a desk writing on paper by lamp light, a pen in his hand, a calm focused expression"),
"decision-check": ("a plain black field", "a large white sheet of paper with a bold white check mark drawn across it, the yellow man stands beside it with a small nod of relief"),
"voice-note": (ROOM, "the yellow man stands in the empty room talking into a phone held in front of his mouth, voice sound waves drawn as thin white lines going out"),
"wash-cup": ("a small kitchen", "the yellow man washes a cup at the sink with soap bubbles, relaxed shoulders, window light"),
"walk-street": ("a quiet street at night drawn only with white outlines on a pure black background", "the yellow man walks calmly along the pavement, hands relaxed, a few white outline streetlights; the sky is pure black, strictly black, white and yellow only, no blue or orange glow"),
"close-tab": ("a plain black field", "a big white browser window with a glowing yellow X being clicked closed by a white pointer arrow, the small yellow man stands beside it with relief"),
"question-room": (ROOM, "the yellow man stands in the room looking at a floating large white question mark, quiet, thoughtful"),
"care-heart": ("a dark room", "the yellow man holds a small glowing white heart in both hands in front of his chest, gentle eyes, soft light"),
"tape-end": ("a plain black field", "a white outline audio cassette whose tape has finished, the spool is empty and a long loose end lies on the ground, the yellow man sitting beside it, calm"),
"still-room": ("a calm apartment living room with soft window light", "the yellow man sits relaxed on the couch with a mug, the room quiet and peaceful, curtains still"),
}
jobs = []
for i, (n, (setting, scene)) in enumerate(J.items()):
    jobs.append({"out": f"img/r-{n}.jpg", "prompt": f"{pre} Setting: {setting}. Scene: {scene}.", "refs": src["jobs"][0]["refs"], "seed": 41000 + i})
only = sys.argv[1:]
if only:
    jobs = [j for j in jobs if any(j["out"].endswith(f"r-{o}.jpg") for o in only)]
json.dump({**{k: v for k, v in src.items() if k != "jobs"}, "jobs": jobs}, open("gen-01.json", "w"), indent=1)
print(len(jobs))
