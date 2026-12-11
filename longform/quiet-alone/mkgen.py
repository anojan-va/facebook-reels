import json, sys
src = json.load(open("../text-2am/gen-01.json"))
pre = src["jobs"][0]["prompt"].split(" Setting:")[0]
ROOM = "a quiet, sparsely furnished apartment living room"
J = {
"apt-empty": (ROOM, "wide shot from behind: the yellow man stands in the middle of the room with his arms at his sides, a plain couch on the left, a shelf with one mug, a window letting in a soft shaft of light across the floor"),
"mug-shelf": ("a wooden shelf in a dim apartment drawn only in white outlines", "close shot of a shelf drawn as thin white outlines only: one mug and one small plant outlined in white, no colour on them, the small yellow man standing far away at the right edge looking at the mug"),
"mug-shelf-old": ("a wooden shelf in a dim apartment", "close shot of a shelf with a single mug and a small plant, a soft shaft of window light falling on them, the small yellow man standing far away in the blurred background looking at the mug"),
"light-floor": (ROOM, "low wide shot of an empty floor with a long diagonal shaft of window light on it, the yellow man sitting small on the far side of the room"),
"hands-ears": (ROOM, "the yellow man stands in the middle of the empty room pressing both hands over his ears, thin white wavy sound lines radiate from the walls, the floor and the ceiling toward him"),
"hallway-door": ("a dim apartment hallway with a closed door at the end", "the yellow man stands alone in the hallway facing the door, faint white footstep marks on the floor leading to the door"),
"kitchen-call": ("a small dark kitchen drawn in white outlines", "the yellow man sits alone at a small table with only ONE chair, a single cup in front of him, the rest of the kitchen is empty, a doorway behind him; exactly one person in the image"),
"kitchen-call-old": ("a small kitchen with a table and two chairs", "the yellow man sits alone at the table, the second chair opposite him is empty and pushed in, a small white speech-line curl floats from the kitchen doorway"),
"two-cups": ("a kitchen counter", "the yellow man's hand reaches for two cups on a shelf while his other hand holds one cup, he pauses; the shelf shows two cups, side view, the yellow man is on the left"),
"architecture": (ROOM, "the yellow man walks across the room, around him thin white dotted outlines of extra furniture and an extra doorway that no longer exist, drawn like architectural blueprint ghosts of objects only, no people"),
"bump-wall": (ROOM, "the yellow man stops mid-step with one hand raised touching an invisible wall, the white dotted outline of a door frame floats in front of him leading to nothing"),
"couch-dent": (ROOM, "the yellow man sits at one end of a big couch, the empty cushion next to him has a soft dent in it, a throw blanket folded over the arm"),
"blur-self": (ROOM, "the yellow man stands in the centre of the room, his body outline drawn with soft fuzzy double contour lines as if slightly out of focus, a few thin white question marks float around his head"),
"mirror-q": ("a bare apartment hallway", "the yellow man stands facing a tall white-framed mirror, the mirror shows only a large white question mark instead of a reflection"),
"held-strings": ("an empty dark room", "the yellow man stands with thin white support strings attached to his shoulders and arms that go up out of the frame and now hang loose and slack, he sways a little"),
"floor-question": (ROOM, "the yellow man sits on the floor hugging his knees, one large white question mark floats above him"),
"plain-room": ("a plain empty room with white line walls and nothing in it", "the yellow man sits on a single wooden chair in the middle of the bare room, hands on knees, looking at the floor"),
"shock-button": ("a plain empty room", "a lone white pedestal with one round button on it, the yellow man stands beside it with his finger hovering just above the button, hesitant"),
"thought-loops": (ROOM, "close view of the yellow man's head and shoulders, thick tangled white scribble loops spiralling around his head, tired eyes"),
"pantry-jar": ("a small dark pantry with empty shelves", "the yellow man stands in front of the empty shelves holding one single jar, the shelves are otherwise bare"),
"doorway-six": ("an apartment entrance at dusk drawn only in thin white outlines", "the yellow man stands in the open front door holding keys, behind him the dark apartment is empty and black with only white outlines, no colour or photographic textures, no warm light"),
"doorway-six-old": ("an apartment entrance at dusk", "the yellow man stands in the open front door holding keys, the apartment behind him is dark and still, warm dusk light behind him"),
"sunday-sofa": (ROOM, "the yellow man sits slumped on the couch, a long late-afternoon window shadow stretches across the floor, a clock on the wall, nothing else happening"),
"bed-ceiling": ("a dark bedroom", "the yellow man lies on his back in bed staring up at the ceiling with open eyes, hands on his chest, a faint beam of streetlight crosses the ceiling"),
"reflex-turn": (ROOM, "the yellow man turns toward the empty other side of the room with one hand raised and his mouth open mid-sentence as if about to tell someone something, the space he is looking at is empty"),
"phone-lower": (ROOM, "the yellow man holds a phone in one hand and slowly lowers it, looking at the floor, the screen a plain white rectangle"),
"signal-lot": ("a bare outdoor night scene with a flat empty lot", "a white dotted line with a small arrow travels from the left toward a flat empty lot where a house used to be, only a bare outline of a doorstep and a fallen mailbox remain; the only yellow figure is the man standing on the left looking at the arrow"),
"signal-lot-old": ("a bare outdoor night scene with a flat empty lot", "a white dotted line with a small arrow travels toward a flat empty lot where a house used to be, only a bare outline of a doorstep remains; tiny yellow man far to the side watching"),
"fading-waves": ("a plain black field", "white concentric signal ripples spreading and fading out in thin lines, the outermost lines almost invisible, one small yellow man standing at the bottom looking at them"),
"tv-noise": (ROOM, "the yellow man sits on the couch, a television glows plain white, thin white music notes and little speech-bubble shapes crowd the air around the room"),
"night-street": ("a city street at night with streetlights", "the yellow man stands alone on the pavement outside an apartment building door with his back half turned, hesitating to go in, a streetlight above him"),
"shadow-chair": ("a dim bedroom corner", "a small simple wooden chair in the corner casts a giant spiky light-grey shadow on the wall, the shadow is only a distorted jagged chair shape with sharp points, it has no head, no face and no arms; the yellow man stands beside it looking up at the shadow"),
"shadow-chair-old": ("a dim bedroom wall", "a small simple chair in the corner casts a huge frightening shadow on the wall that looks like a monster, the yellow man stands in the middle looking at the shadow and the small chair"),
"phone-pipe": (ROOM, "the yellow man sits holding a phone, a thick white pipe line pours out of the phone screen and fills the empty room with swirling white lines"),
"headphones-night": ("a dim bedroom", "the yellow man sits on the floor with big headphones on, his head down, thin white music notes drift from the headphones"),
"window-sit": ("a calm apartment living room with an open window, curtains blowing gently", "the yellow man sits on a chair by the open window holding a mug, eyes closed, a gentle breeze moves the curtain, calm and peaceful"),
"cooking": ("a small kitchen", "the yellow man cooks at the stove with a pan, steam rising, a chopping board with vegetables next to him, relaxed"),
"long-walk": ("a long curving path through a quiet park at night, white line art trees, a black sky", "the yellow man walks along the path with his hands in his pockets, small and calm, white outline trees on both sides, no colour in the sky"),
"long-walk-old": ("a long curving path through a quiet park at golden hour", "the yellow man walks along the path with his hands in his pockets, small and calm, long shadows, trees on both sides"),
"sketch-self": ("a blank black field", "the glowing yellow man stands, his left half is a solid glowing yellow body, his right half dissolves into thin white dotted construction lines like an unfinished blueprint, no clothes, bare simple body"),
"sketch-self-old": ("a blank black field", "a half-drawn blueprint-style white line sketch of the yellow man, its lower half still only thin construction lines, its head and shoulders already filled with solid glowing yellow"),
"own-shelf": (ROOM, "the yellow man places a small plant on a shelf next to a stack of books, the shelf is his own, soft lamp light, nothing else on the shelf"),
"own-shelf-old": (ROOM, "the yellow man places a guitar, a plant and a stack of books on a shelf that is his own, a sense of rebuilding, soft lamp light"),
"still-here": (ROOM, "wide shot of the room with the window light in the centre, the yellow man standing quietly in the light with a small calm posture"),
"loud-bed": ("a dark bedroom with a window", "the yellow man sits up in bed hugging a pillow, looking at a window where a pale light glows, thin white sound lines faint around the room"),
"bond-leaving": (ROOM, "soft white glowing dust particles drift out of an open window like a presence leaving the room, the yellow man sits on the couch watching them go"),
"normal-sounds": (ROOM, "the yellow man sits relaxed on the couch listening, small white icons hover around: a fridge, a door, a car outside the window, each drawn in a tiny simple outline"),
"window-open": ("a calm apartment living room at dawn", "the yellow man stands beside a large window and pushes the window open with one hand only, his other arm hangs at his side, curtains blowing, pale morning light"),
"window-open-old": ("a calm apartment living room at dawn", "the yellow man opens a large window with both hands, curtains blowing, pale morning light entering the room"),
}
jobs = []
R = {'x'} | {'kitchen-call','mug-shelf','long-walk','doorway-six','own-shelf','shadow-chair','signal-lot','sketch-self','window-open'}
for i, (n, (setting, scene)) in enumerate(J.items()):
    if n.endswith("-old"):
        continue
    jobs.append({"out": f"img/q-{n}.jpg", "prompt": f"{pre} Setting: {setting}. Scene: {scene}.", "refs": src["jobs"][0]["refs"], "seed": 31000 + i + (1400 if n in R else 0)})
only = sys.argv[1:]
if only:
    jobs = [j for j in jobs if any(j["out"].endswith(f"q-{o}.jpg") for o in only)]
json.dump({**{k: v for k, v in src.items() if k != "jobs"}, "jobs": jobs}, open("gen-01.json", "w"), indent=1)
print(len(jobs))
