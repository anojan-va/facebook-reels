"""Build video.json for "Which Animal Would Survive the End of the World?" (~11 min).
A knockout tournament: cockroach vs tardigrade (nuclear war), naked mole-rat vs deep microbes (giant asteroid), and a
final in the far future when the Sun boils the oceans. Arena look: "ticker" captions (slanted broadcast lower third,
neon-green active word box), punchy "arena" grade, a diagonal "swipe" stinger into every card, fighter profile cards
with drawn silhouettes, VS match-up cards, a live bracket, scoreboard stat cards, KNOCKED OUT / CHAMPION stamps, real
NASA tardigrade microscopy and DART footage plus Mixkit stock (no AI images).
Usage: python3 build.py  ->  video.json
"""
import json
import re
from pathlib import Path

HERE = Path(__file__).parent
ORANGE = [80, 255, 140]   # neon green for kinetic words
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
OPEN = "intrigue"   # sleep opened on silent-descent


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


WHISTLE = lambda at, g=0.4: {"name": "click", "at": at, "gain": g}

CH1 = [
    ("Every time someone asks which animal would survive the end of the world, the internet gives the same answer.", V("meteor-earth", 0.5, 1.05), {"punch": True}),
    ("Cockroaches.", HF("f_roach", 0.6), {"captions": False, "in": "cut", "sfx": [{"name": "bass", "at": 0.05}]}),
    ("I wanted to know if that's actually true.", V("city-night", 1.0, 1.08), {}),
    ("So I've set up a tournament.", HF("b_draw"), {"captions": False, "in": "swipe"}),
    ("Four contenders.", K(("FOUR", "accent"), "CONTENDERS", times=[0.0, 0.2], size=170), {"in": "cut"}),
    ("Each one famous for being almost impossible to kill.", V("tg-walk", 0.2, 1.1, nosplit=True), {}),
    ("Two semi-finals and a final, and every round is a different way the world could end.", V("fireball", 0.5, 1.05), {}),
    ("Whoever is still alive at the end wins the planet.", V("earth-spin", 2.0, 1.08), {}),
    ("In the first semi-final, the cockroach, the internet's favourite, takes on the tardigrade, a tiny eight-legged animal smaller than a grain of salt.",
     HF("x_semi1"), {"captions": False, "in": "swipe"}),
    ("In the second semi-final, the naked mole-rat, the strangest mammal on Earth, faces a team of microbes that live kilometres down inside solid rock.",
     HF("x_semi2"), {"captions": False, "in": "swipe"}),
    ("The rules are simple.", V("ruins-house", 1.0, 1.1), {}),
    ("Survival alone isn't enough.", V("snow-hills", 2.0, 1.1), {"in": "cut"}),
    ("To win a round, your species has to come out the other side and keep going.", V("roots", 1.0, 1.1), {}),
    ("Let's meet the contenders.", V("meteor-shower", 1.0, 1.05), {"captions": False, "overlays": [RM("title", 0.05)], "sfx": [{"name": "impact", "at": 0.1, "gain": 0.6}]}),
]

CH2 = [
    ("The cockroach.", HF("f_roach"), CHAP({"music": "confident"})),
    ("Around for more than three hundred million years, older than the dinosaurs.", HF("f_roach", 3.0), {"captions": False, "in": "cut"}),
    ("It can go a month without food, hold its breath for forty minutes, and famously, it can live for a while without its head.", V("city-night", 6.0, 1.12), {}),
    ("It only dies because it can't drink.", K("IT DIES OF", ("THIRST.", "accent"), times=[0.0, "@drink"]), {}),
    ("The tardigrade, also called the water bear.", HF("f_tardi"), {"captions": False, "in": "swipe"}),
    ("Under a microscope it looks like a chubby little vacuum cleaner bag with claws.", V("tg-orange", 0.2, 1.05, nosplit=True), {}),
    ("When things get bad, it dries itself out, curls into a shrivelled ball called a tun, and basically pauses its life.", V("tg-dic", 0.2, 1.05, nosplit=True), {}),
    ("In that state, tardigrades have survived being frozen to just above absolute zero, crushed at pressures deeper than the deepest ocean, and twelve days in the vacuum of space.",
     V("earth-limb", 0.0, 1.05, nosplit=True), {"overlays": [RM("c_space", "@twelve")]}),
    ("The naked mole-rat.", HF("f_mole"), {"captions": False, "in": "swipe"}),
    ("Pink, wrinkly, nearly blind, with teeth that stick out through its lips.", HF("f_mole", 3.0), {"captions": False, "in": "cut"}),
    ("It lives in underground colonies in East Africa, it can survive eighteen minutes without any oxygen at all, it almost never gets cancer, and it can live for more than thirty years.",
     V("desert", 1.0, 1.08), {}),
    ("For a rodent its size, that's like a human living for several centuries.", K("LIKE A HUMAN LIVING", ("FOR CENTURIES", "accent"), times=[0.0, "@centuries"]), {}),
    ("And the deep microbes.", HF("f_mic"), {"captions": False, "in": "swipe"}),
    ("Single cells, living kilometres under our feet, in cracks in the rock, with no sunlight, ever.", V("bacteria-1", 1.0, 1.08), {}),
    ("Some of them get their energy from radiation in the rock itself.", V("bacteria-3", 1.0, 1.1), {}),
    ("I'll be honest.", V("microscope", 2.0, 1.1), {}),
    ("Before I researched this, I had my money on one of them.", V("tg-side", 0.2, 1.1, nosplit=True), {}),
    ("By the end, I'd changed my mind.", HF("b_draw", 3.0), {"captions": False, "in": "cut", **MUFFLE}),
]

CH3 = [
    ("The first ending. Nuclear war.", HF("x_semi1"), CHAP({"music": "tense", "sfx": [{"name": "boom", "at": 1.2, "gain": 0.5}]})),
    ("Thousands of warheads.", V("fireball", 1.5, 1.08), {"in": "cut"}),
    ("Cities burn, and the smoke rises so high that it blocks out a big part of the sunlight for years.", V("smoke", 1.0, 1.08), {}),
    ("Scientists call it nuclear winter.", V("snow-pines", 1.0, 1.08), {}),
    ("Summers that feel like winter, crops failing all over the world.", V("snow-hills", 6.0, 1.1), {}),
    ("And on top of that, radiation.", V("ruins-room", 1.0, 1.1), {}),
    ("This is supposed to be the cockroach's round.", HF("f_roach", 1.0), {"captions": False, "in": "swipe"}),
    ("The legend says they'd crawl out of the ruins unharmed.", V("ruins-house", 4.0, 1.12), {}),
    ("And they are tough.", V("city-night", 3.0, 1.1), {}),
    ("For humans, a radiation dose of around ten grays is almost always fatal.", HF("s_rads"), {"captions": False, "in": "swipe"}),
    ("Cockroaches can take several times that.", HF("s_rads", 2.0), {"captions": False, "in": "cut"}),
    ("In one well-known test, some of them were still alive a month after a dose about ten times what kills a person.", HF("s_rads", 3.5), {"captions": False, "in": "cut"}),
    ("But here's what the legend leaves out.", V("city-night", 8.0, 1.12), {}),
    ("Most of the cockroaches you meet are tropical insects that have hitched a ride with humans.", V("ruins-room", 5.0, 1.12), {}),
    ("They love our warm kitchens and our rubbish.", V("city-night", 10.0, 1.15), {}),
    ("Take away the heating and the food, and plunge the planet into years of cold and dark, and they're in serious trouble.", V("snow-pines", 6.0, 1.12),
     {"overlays": [RM("ko_roach", "@trouble")], "sfx": [{"name": "wrong", "at": "@trouble", "gain": 0.5}]}),
    ("Now the tardigrade.", HF("f_tardi", 1.0), {"captions": False, "in": "swipe"}),
    ("Tardigrades have been dosed with around five thousand grays of radiation and survived.", HF("s_rads", 5.0), {"captions": False, "in": "swipe"}),
    ("That's about five hundred times what would kill you.", K("500×", ("WHAT KILLS YOU", "accent"), times=[0.0, "@kill"], size=170), {}),
    ("They live in moss, in soil, on the sea floor, and in the coldest places on Earth.", V("tg-walk", 0.2, 1.12, nosplit=True), {}),
    ("A nuclear winter is just another winter.", V("snow-pines", 9.0, 1.12), {}),
    ("And if it gets truly bad, they curl up into a tun and wait.", V("tg-dic", 1.0, 1.15, nosplit=True), {}),
    ("In twenty sixteen, Japanese scientists revived tardigrades from a clump of moss that had been sitting in a freezer for more than thirty years.", HF("s_moss"),
     {"captions": False, "in": "swipe"}),
    ("One of them went on to lay eggs.", V("tg-orange", 3.0, 1.12), {}),
    ("Sorry, internet.", V("city-night", 6.0, 1.12), {"in": "cut"}),
    ("Winner of semi-final one, by a long way. The tardigrade.", HF("b_semi1"), {"captions": False, "in": "swipe", **DROP,
                                                                               "sfx": [{"name": "correct", "at": "@tardigrade", "gain": 0.6}]}),
]

CH4 = [
    ("The second ending. A giant asteroid.", HF("x_semi2"), CHAP({"music": "tense"})),
    ("Sixty six million years ago, a rock about ten kilometres wide hit what's now Mexico.", V("meteor-fire", 0.5, 1.05), {"sfx": [{"name": "boom", "at": "@hit", "gain": 0.6}]}),
    ("It set off fires, tsunamis and years of darkness,", V("volcano-night", 2.0, 1.08), {}),
    ("and about three quarters of all species on Earth disappeared, including every dinosaur that couldn't fly.", HF("s_chix"), {"captions": False, "in": "swipe"}),
    ("So let's rerun that.", V("meteor-impact", 0.5, 1.08), {"sfx": [{"name": "rewind", "at": 0.0, "gain": 0.5}]}),
    ("Honestly, the naked mole-rat is built for this.", HF("f_mole", 1.0), {"captions": False, "in": "swipe"}),
    ("The animals that came through that last impact best were small, lived in burrows, and didn't need much to eat.", V("roots", 4.0, 1.12), {}),
    ("That's exactly what a naked mole-rat is.", HF("f_mole", 4.0), {"captions": False, "in": "cut"}),
    ("Its whole colony lives in tunnels under dry ground, safe from the fires.", V("desert", 4.0, 1.12), {}),
    ("It's used to stale air with very little oxygen and lots of carbon dioxide.", V("ants", 1.0, 1.1), {}),
    ("And it eats tubers, swollen roots that can stay alive underground for a long time.", V("roots", 8.0, 1.15), {}),
    ("I genuinely think the naked mole-rats would make it.", V("desert", 9.0, 1.15), {}),
    ("But the microbes don't even notice.", HF("f_mic", 1.0), {"captions": False, "in": "swipe"}),
    ("In a gold mine in South Africa, nearly three kilometres down, scientists found a single species of bacteria living alone in water trapped in the rock.",
     HF("s_mine"), {"captions": False, "in": "swipe"}),
    ("It doesn't need the Sun at all.", V("bacteria-2", 1.0, 1.1), {}),
    ("Radioactive elements in the rock split water molecules apart, and the bacteria live off the chemicals that are left.", V("cells", 1.0, 1.08), {}),
    ("An asteroid could set the whole surface on fire, and down there, nothing would change.", V("lava-flow", 2.0, 1.08), {}),
    ("So it comes down to the tiebreak.", V("microscope", 8.0, 1.12), {}),
    ("Which species would still be around ten million years later?", K("10 MILLION", ("YEARS LATER?", "accent"), times=[0.0, "@later"], size=160), {}),
    ("The mole-rats need plants.", V("roots", 2.0, 1.15), {"in": "cut"}),
    ("The microbes need nothing from the surface at all.", V("bacteria-1", 6.0, 1.15), {}),
    ("It hurts me to say it, but the winner of semi-final two is the deep microbes.", HF("b_semi2"), {"captions": False, "in": "swipe",
                                                                                                  "overlays": [RM("ko_mole", 0.4)]}),
]

CH5 = [
    ("Quick word for a few contenders who were unlucky not to get a place.", HF("b_semi2", 3.0), CHAP({"music": "confident"})),
    ("There's a bacterium called Deinococcus radiodurans, nicknamed Conan the Bacterium.", V("bacteria-3", 4.0, 1.12), {}),
    ("It can survive thousands of grays of radiation by stitching its own shattered DNA back together.", V("virus-micro", 1.0, 1.08), {}),
    ("It was first found in a can of meat that had been blasted with radiation to sterilise it, and was still going off.", V("microscope", 12.0, 1.12), {}),
    ("There's a jellyfish, smaller than your little fingernail, that can turn back into a younger form when it's injured or starving.", V("ocean-dark", 1.0, 1.08), {}),
    ("In theory, it can do that again and again.", V("ocean-dark", 6.0, 1.15), {}),
    ("There are tube worms living on the sea floor next to volcanic vents, in total darkness, fed by bacteria that live off chemicals pouring out of the Earth.",
     V("geyser", 4.0, 1.1), {}),
    ("And then there's us.", V("city-night", 2.0, 1.08), {}),
    ("We're fragile, we need a lot of food, and we can't survive a single night in the vacuum of space.", V("earth-sat", 2.0, 1.08), {}),
    ("But we're the only contender that can see an ending coming.", V("earth-spin", 8.0, 1.12), {}),
    ("In twenty twenty two, NASA crashed a spacecraft into an asteroid on purpose, just to prove we could knock one off course.", V("dart-launch", 0.2, 1.05, nosplit=True),
     {"overlays": [RM("c_dart", "@nasa")]}),
    ("No tardigrade has ever done that.", V("dart-rock", 2.4, 1.1, nosplit=True), {}),
    ("But we didn't enter this tournament for a reason.", V("earth-limb", 1.0, 1.1), {}),
    ("Let's be honest about our chances in the final.", HF("x_final"), {"captions": False, "in": "swipe", **MUFFLE}),
]

CH6 = [
    ("Before the final, I have to admit something.", HF("f_tardi", 2.0), CHAP({"music": "intrigue"})),
    ("The tardigrade is not quite the indestructible superhero the internet says it is.", V("tg-orange", 0.2, 1.1, nosplit=True), {}),
    ("Most of those extreme records happened in the tun state, dried out and paused.", V("tg-dic", 0.2, 1.1, nosplit=True), {}),
    ("An active tardigrade, walking around in a drop of water, is surprisingly fragile.", V("tg-walk", 0.2, 1.15, nosplit=True), {}),
    ("In one study, active tardigrades started dying after a day in water at just thirty seven degrees, about the temperature of your body.", HF("s_hot"), {"captions": False, "in": "swipe"}),
    ("And in the tun state, a tardigrade can't eat, can't grow and can't lay eggs.", V("tg-side", 0.2, 1.12, nosplit=True), {}),
    ("It's not living.", K("IT'S NOT LIVING.", size=150), {"in": "cut"}),
    ("It's waiting.", K(("IT'S WAITING.", "accent"), size=170), {"in": "cut", "sfx": [{"name": "bass", "at": 0.05}]}),
    ("Sooner or later it needs liquid water and something to eat, or it never wakes up.", V("desert", 10.0, 1.15), {}),
    ("Hold on to that.", V("tg-orange", 4.0, 1.2, nosplit=True), {}),
    ("It's about to matter a lot.", V("sun-sdo", 0.3, 1.08), MUFFLE),
]

CH7 = [
    ("The final ending. And this one isn't a maybe. It's going to happen.", HF("x_final"), CHAP({"music": "tense"})),
    ("The Sun is slowly getting brighter.", V("sun-sdo", 0.5, 1.12), {}),
    ("Very slowly, about one percent every hundred million years.", HF("s_sun"), {"captions": False, "in": "swipe"}),
    ("In roughly a billion years, it will be bright enough to start boiling the oceans away.", V("sunset-sea", 1.0, 1.08), {}),
    ("The surface of the Earth will turn into a desert hotter than anything alive today can stand.", V("desert", 2.0, 1.08), {}),
    ("It won't happen all at once.", V("sun-clouds", 1.0, 1.1), {}),
    ("Long before the oceans go, the extra heat will slowly pull carbon dioxide out of the air, and plants will start to struggle.", V("roots", 12.0, 1.15), {}),
    ("Without plants, the animals that eat them go next, then the animals that eat those.", V("ants", 6.0, 1.12), {}),
    ("Mole-rats, cockroaches, us, all gone long before the final whistle.", K("MOLE-RATS", "COCKROACHES", ("US", "accent"), times=["@mole", "@cockroaches", "@us"], size=140),
     {"sfx": [WHISTLE("@final")]}),
    ("By the end, the only things left on the surface will be tough little survivors in the last pools of water.", V("geyser", 20.0, 1.12), {}),
    ("Like tardigrades.", V("tg-walk", 0.5, 1.2, nosplit=True), {"in": "cut"}),
    ("In twenty seventeen, a team at Oxford and Harvard looked at what it would take to wipe out tardigrades completely.", V("earth-sat", 12.0, 1.1),
     {"overlays": [RM("c_oxford", "@oxford")]}),
    ("Asteroids, exploding stars, gamma ray bursts.", V("meteor-shower", 4.0, 1.1), {}),
    ("Their conclusion was that almost nothing short of the oceans boiling could do it.", V("sunset-sea", 6.0, 1.12), {}),
    ("Tardigrades will probably outlive us, by a lot.", V("tg-orange", 1.0, 1.15, nosplit=True), {}),
    ("But the oceans boiling is exactly what's coming.", V("sun-sdo", 1.5, 1.2), {**DROP, "sfx": [{"name": "boom", "at": 0.2, "gain": 0.5}]}),
    ("As the surface dries out and heats up, the tardigrade's last trick stops working.", V("desert", 6.0, 1.15), {}),
    ("It can curl into a tun and survive the heat for a while.", V("tg-dic", 2.0, 1.2, nosplit=True), {}),
    ("But when it needs water to come back to life, there won't be any.", V("desert", 11.0, 1.2), {"overlays": [RM("ko_tardi", "@won't")]}),
    ("Meanwhile, kilometres down, in the hot wet rock, the microbes carry on.", V("bacteria-2", 4.0, 1.12), {}),
    ("Scientists have pulled cells out of sea floor mud that had been buried for a hundred million years, fed them, and watched them wake up.", HF("s_revive"),
     {"captions": False, "in": "swipe"}),
    ("Some deep microbes are thought to divide only once every few thousand years.", V("cells", 5.0, 1.12), {}),
    ("They are, quite literally, in no rush.", V("bacteria-1", 10.0, 1.15), {}),
    ("Some studies suggest the very last living things on Earth will be microbes like these, deep underground, hanging on for hundreds of millions of years after every animal is gone.",
     V("earth-limb", 0.5, 1.12, nosplit=True), {}),
    ("And the winner of the end of the world is the deep microbes.", HF("b_final"), {"captions": False, "in": "swipe", "overlays": [RM("win_mic", 1.6)],
                                                                                 "sfx": [{"name": "correct", "at": 1.6, "gain": 0.6}]}),
]

CH8 = [
    ("So the cockroach went out in the first round, which I find weirdly satisfying.", HF("b_final", 3.0), CHAP({"music": "warm"})),
    ("The tardigrade was the favourite, and it deserves the hype.", V("tg-orange", 2.0, 1.1, nosplit=True), {}),
    ("It got to the final, and it'll almost certainly outlive our species.", V("tg-walk", 1.0, 1.12, nosplit=True), {}),
    ("If I'm honest, it's still my favourite animal on the list.", V("tg-side", 1.0, 1.15, nosplit=True), {}),
    ("But the result made me think differently about what toughness actually means.", V("earth-spin", 12.0, 1.1), {}),
    ("The tardigrade survives by being hard to break.", V("tg-dic", 0.5, 1.12, nosplit=True), {}),
    ("The microbes survive by needing nothing at all.", V("bacteria-3", 8.0, 1.12), {}),
    ("No sunlight, no food from the surface, no hurry.", K("NO SUNLIGHT", "NO FOOD", ("NO HURRY", "accent"), times=["@sunlight", "@food", "@hurry"], size=140), {}),
    ("And here's the part I love.", V("sunset-sea", 10.0, 1.12), {}),
    ("Those microbes aren't on some other planet.", V("earth-sat", 18.0, 1.12), {}),
    ("They're under your feet right now.", V("roots", 4.0, 1.12), {}),
    ("Life on Earth may have started somewhere a lot like that, in the dark, warm rock.", V("volcano-night", 10.0, 1.12), {}),
    ("So it's oddly fitting that it might end there too.", V("lava-flow", 6.0, 1.12), {}),
    ("Which one were you rooting for? And would you have picked a different winner? Tell me in the comments.", HF("b_final", 6.0),
     {"captions": False, "in": "swipe", "overlays": [RM("ending", 0.05)]}),
]

CHAPTERS = [CH1, CH2, CH3, CH4, CH5, CH6, CH7, CH8]

# Arena transition grammar: a broadcast "swipe" stinger into every card, inside chapters hard cuts with slides and
# zooms (no page, heat, flare, strike, sink, ripple or burn: those were the last videos).
TRANS_SFX = {"swipe": "swoosh-fast", "slide": "swoosh", "zoom": "sweep", "dip": "tunnel"}
CH_AMB = {3: ("low-drone", 0.05), 4: ("low-drone", 0.05), 7: ("low-drone", 0.05)}


def kind(v):
    return "img" if "img" in v else "video" if "video" in v and not v["video"].startswith("motion/") else "mg"


def auto(shots):
    out, prev, n = [], None, 0
    for sh in shots:
        sh = dict(sh)
        k = kind(sh["v"])
        if sh.pop("chapter", False):
            sh.setdefault("in", "swipe")
            sh.setdefault("pause_before", 0.35)
            sh["captions"] = False
            sh["sfx"] = [{"name": "impact", "at": 0.55, "gain": 0.5}] + sh.get("sfx", [])
        if "in" not in sh and prev:
            n += 1
            sh["in"] = ("swipe" if prev != "mg" else "cut") if k == "mg" and sh["v"].get("mg") != "kinetic" else \
                "cut" if k == "mg" else \
                ["cut", "slide", "cut", "zoom"][n % 4] if prev == "mg" else \
                ["cut", "slide", "cut", "zoom", "cut", "cut", "slide", "zoom"][n % 8]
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
    tl_path = HERE / "../output/animals-full_work/timeline.json"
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
            sh.setdefault("grade", "arena")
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
    spec = {"out": "../output/animals-full.mp4", "audio": takes(), "take_gap": 0.4, "speed": 1.0,
            "music_cues": cues, "music_volume": 0.34, "fade_out": 2.5, "progress": True,
            "look": {"captions": "ticker", "accent": [80, 255, 140], "grade": "arena"}, "shots": shots}
    (HERE / "video.json").write_text(json.dumps(spec, indent=1, ensure_ascii=False))
    n_img = sum(1 for s in shots if kind(s["v"]) == "img")
    n_vid = sum(1 for s in shots if kind(s["v"]) == "video")
    n_ov = sum(1 for s in shots for o in s.get("overlays", []) if o["mg"] == "clip")
    print(f"{len(shots)} shots: {n_img} AI images, {n_vid} stock videos, {len(shots) - n_img - n_vid} motion-graphic shots, "
          f"{n_ov} Remotion overlays; {len(cues)} music cues")


if __name__ == "__main__":
    main()
