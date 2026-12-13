---
name: longform-video
description: Make a 15–25 minute (or a short sample) 16:9 long-form psychology video for the same channel as the reels — highly edited, high-retention, mixing AI line-art images (glowing yellow man), stock videos/photos and motion graphics, with retention sound design. Use whenever the user asks for a long video, a YouTube/Facebook long-form video, a sample/pilot of one, or changes to one.
---

# Long-form psychology videos (16:9)

Same channel as the reels (`.claude/skills/facebook-reels/SKILL.md`): same voice, same yellow man, same music
library and the same feedback rules where they apply. Different editing: 1920x1080, a mix of
**AI line-art images + graded stock video + motion graphics**, and a cut or visual change every 1.5–3 s.

Everything lives in `longform/`: renderer `make_long.py` (schema in its docstring), stock search `stock.py`,
extra SFX in `longform/sfx/`, Anton font in `longform/fonts/`, one folder per video (`longform/<slug>/`),
renders in `longform/output/`. Sample to copy from: `longform/spotlight-effect/`.

## The user's feedback on long-form (never repeat)

| Video | What the user said | Rule |
|---|---|---|
| — | "not fully AI images" | Mix: roughly 35% AI images, 35% stock video, 30% motion graphics |
| — | "high user retention edit in audio and visuals" | Every cut has a transition SFX; every reveal has a graphic + hit |
| 2 | Girl with 3 arms in "I have to go" (li-goodbye) slipped through QA | Before ANY render, open EVERY image at full size (one or two per view, never only small contact sheets) and count each person's arms, hands, legs and heads; reject extra/missing/duplicated limbs. Prompts with people say "correct anatomy: exactly two arms, two hands, two legs" |
| 2 | "do not have exactly same editing style … keep some variations" | Every video gets its own `style` (grade, captions, chip/progress) and its own mix of transitions and graphics; never copy the previous video's build.py rules unchanged |
| 2 | "do not render everything as 1 video … split it 5-8 parts at the end of a paragraph" | Render part by part (one spec + one voice take per part, split only at paragraph ends), user reviews parts, then `merge.py` |
| 1 | "duration not exceeding 20 minutes, 10–20 is good" | Aim for ~12–14 min (≈1,900–2,200 words at this voice's ~2.8 w/s); check the total before rendering |
| 2–5 | "human touch … my own opinion, my findings … continuous story telling … no section 1,2,3"; "only 1–2 research"; "western audience"; "first 30 s – 1 min strong hook" | Script: first person, a friend's story with a common Western name, [MY TAKE] markers where the user can add their own story, 1–2 fact-checked studies only, guru-style practical advice at the end, hook on the viewer's pain in the first 30–60 s (do not open with the story) |
| 4–6 | "10–15 minutes" | Default target 10–15 min (≈1,700–2,400 words); re-count after edits |
| 7 | Chirp 3 HD voices "like robotic"; "our current voice seems good, more expressions and emotions" | Keep Gemini TTS Charon with the style prompt as the channel voice. Chirp 3 HD (all 16 male voices tested, `reels/chirp_tts.py`) was rejected; to remove the free-quota wait, use paid Gemini (AI Studio billing or Cloud Gemini-TTS), not a different voice |
| 3 | PsychToons-style thumbnails, "couldn't see any text" | Thumbnails: flat cartoon art on black (left half empty, no text in the art) + 2–4 huge words, one red keyword (`longform/thumbtext.py`); give 3 options |
| 3b | "completely different thumbnail from the last ones, no white avatar" | Vary thumbnail style per video: full-bleed colour art (no characters, a symbol/scene: empty chair, one toothbrush, phone heart) + big text over a gradient with `longform/thumbtext_over.py`; never reuse the white stick figure on black |

**Monetization safety:** before planning ANY new video, read `.claude/skills/monetization-safe/SKILL.md` and follow it
(textured environments instead of black, little and specific stock, dynamic character, foley + pacing, format variety,
production archive). It overrides the old "35% stock" mix below.

## Template check (YouTube "repetitive content" risk; added after the user shared a video on the Nov 2026 demonetisation wave)

YouTube's policy targets content that "looks like it's made with a template" or feels repetitive across several videos in a
row (same title formula, thumbnail layout, length, script structure, visuals). Our own scripts so far: all 10.3-10.9 min,
all open on the viewer's pain, all use 2 studies + a first-person friend story + a numbered tips list, and all end with
"send it to someone … I'll see you in the next one". Before writing a new script, vary at least THREE of these against the
last three videos, and record the choice in the notes of the script doc:

1. Length: 7-8, 11-12 or 15-16 min (not 10-11 again).
2. Script shape: myth-bust, case study, letter to the viewer, "what I'd tell a friend", a debate between two viewpoints, a
   timeline; not always "hook, story, studies, 5 tips".
3. Hook type: a question, a surprising claim, a scene, a number, a confession.
4. Ending: a different closing line and call to action every time.
5. Title formula (not always "Why …" or "How to …") and thumbnail layout (text left/art right only 1 video in 3; try a close-up
   face, a split, a single huge word, a symbol).
6. Banned stock phrases after one use in the last three videos: "Stay with me", "Here's the thing", "You're not lazy/weak",
   "send it to someone who …", "I'll see you in the next one".
7. Visual mix and graphics: new graphic types per video (already done), plus real footage with commentary where it fits.

First-person stories ("my friend Daniel", "when I did it") drafted by Claude are PLACEHOLDERS. Never present them as real:
the user replaces them with true experiences (or the line is rewritten as "imagine…" / "one person told me"). Never invent
statistics or study details; the user fact-checks every cited figure before publishing.

## What the user expects for a new topic (the whole job, in order)

1. Script as a Claude Doc (or `script.md` where Docs are not available): notes (angle, hook, research, length) +
   the full script with part breaks. Unless told otherwise, go straight on to make the video after writing it.
2. Voice, images (strict anatomy check), stock, `build.py` with a NEW style, stills QA, render 5–8 parts,
   send the parts for review. Fix only what the user names, re-render only those parts.
3. On "merge": `merge.py`, send the final, commit the 720p copy to `deliveries/`.
4. Thumbnails (3 options) + `metadata.md`: 3 title options, description (hook paragraph, what they'll learn,
   research credits, chapters from the part start times minus 0.4 s per dip, CTA, hashtags), ~20 tags.
   Past examples: `longform/nice-ignored/metadata.md`, `longform/*/thumb/`.

## Pipeline

1. **Script** (~2.4 words/s → 20 min ≈ 2,900 words). Structure: cold-open hook (0–30 s, open loop: "and the one
   most people get wrong…") → promise ("7 tricks") → chapters (each opens with a chapter card, mini-hook, story or
   study, payoff) → re-hooks every ~60–90 s ("but that's not even the strangest part") → ending that loops back
   to the hook. Fact-check every study (author, year, numbers). Never invent statistics.
2. **Voice**: one take per chapter: `python3 ../../reels/tts.py chapters/chN.txt chapters/chN.wav`, all takes listed
   in order in `"audio"` (joined with `take_gap` 0.5 s). Score with
   `python3 reels/audio/voice_profile.py reels/audio/voice-ref.wav take1.wav take2.wav` (the setup script makes
   `voice-ref.wav` from `voice-ref.m4a`; the channel voice is ~89 Hz, keep takes ~83–101 Hz, distance < 10);
   chapters land at 3–8, keep the closest of any retakes.
   **Free route (used since video 4):** `python3 reels/gtts.py pN.txt pN.wav` (Gemini only, add `--deep` for a
   retake), texts ≤ ~210 words, so split a part into `pNx1.txt`/`pNx2.txt` at a paragraph end and join with
   `bash reels/join_halves.sh pNx1.wav pNx2.wav pN.wav`. ~14 halves per video = 2 days of free quota: record
   what fits, build everything else meanwhile, finish the rest after the quota resets (~08:00 UTC).
   **Key rotation:** with `GEMINI_API_KEYS="k1,k2,k3,k4"` (keys from different Google Cloud projects) `tts.py` and
   `gtts.py` move to the next key on HTTP 429 and skip used-up keys until midnight Pacific (`reels/gemini_keys.py`).
   In a Claude cloud environment the saved network secret for generativelanguage.googleapis.com overrides any key a
   script sends, so remove that secret and set the keys as environment variables for rotation to work there.
   The free Gemini quota is 10 requests/day and **failed 502 calls count too** (~250-word calls often 502).
   When it runs out, `tts.py` falls back to the same Charon voice through Pollinations
   (`google/gemini-3.8-flash-tts`, ≈ $0.02/min; force it with `tts.py --polli ...`). If a take scores > 8, retake it
   with the "deep low relaxed voice" style. The voice runs ~2.6–2.9 words/s.
3. **Word timings**: the renderer runs Whisper itself (cached in `<out>_work/whisper.json`).
   To plan shots first, transcribe with faster-whisper on a decoded array (see `make_long.py`; this VM's PyAV
   can't open files through faster-whisper).
4. **AI images** (`../../reels/polli.py gen.json`, Klein 4B, `"size": "2048x1152"`): house style from the reels
   skill, but "Horizontal 16:9 widescreen composition, cinematic framing", man description in every prompt,
   `refs: ["../../reels/refs/man.jpg"]` + "Use the reference image ONLY for how the yellow man looks… Completely
   replace the background." Review on a gridded sheet; reject colour leaks/real-looking faces of real people.
   Budget ≈ 1 image per 8–10 s of video (≈ 120–150 for 20 min, ~$0.6–0.8).
5. **Stock**: `python3 ../stock.py search "<query>" stock` → contact sheet `stock/cand/<query>.jpg`; pick by eye,
   `python3 ../stock.py get <hd-url> stock/<name>.mp4`. Write picks to `stock/credits.json`.
   Providers: Pexels (`PEXELS_API_KEY` env or network secret for `api.pexels.com`), Pixabay (`PIXABAY_API_KEY`),
   Mixkit (no key, 720p). Read a per-second strip of each clip to choose `start`. Stock is graded automatically
   (desaturated, contrasty, cool shadows) so it sits next to the black line-art.
6. **Shot list**: write `build.py` (copy `spotlight-effect/build.py`): per chapter a list of
   `(text, visual, extras)` with helpers `I()` image, `V()` stock, `K()` kinetic text, `CH()` chapter card, `LT()`
   study credit, `TITLE()`, `TAG()`, `SCAN()`, `R()` recap. It checks every shot text word-for-word against the
   chapter scripts and adds transitions, transition SFX, graphic SFX, chapter openers and music cues by rule, then
   writes `full.json` (schema: docstring of `make_long.py`). ~6–8 words per shot. Editing grammar:
   - **Hook**: stock close-up or the man, `sfx: ["hook"]`, `punch: true`, first 3 s never static.
   - **Abstract feeling** (anxiety, judging, thinking) → AI image with a camera move (`to`/`to_zoom`) or punch on
     the key word. **Real-world statement** → stock video. **Number, study, list, comparison** → motion graphic.
   - Never the same source type 3× in a row. Cuts 1.5–3 s; a motion graphic may hold 3–4 s if it animates.
   - Transitions (`in`): `whip` (default between shots), `zoom` (into a reveal), `flash` (onto a fact/number),
     `glitch` (twist / "but…"), `dip` (new section, with `pause_before: 0.25`). Each gets an SFX.
   - Motion graphics: `kinetic` (punch lines), `title` overlay (concept names), `year`, `lower_third` (study
     credit: authors + year), `grid` (people icons + % counter), `bars` (guess vs reality), `list` (locked teaser
     cards), `chapter` (TRICK #n + red stamp), `scan` (HUD box on a person), `tag` (◀◀ REPLAY timestamp).
     Keep graphics above y ≈ 0.75; captions sit at y 0.86. Set `captions: false` when the screen already
     shows the same words.
   - Captions: 1–3 word phrases, active word yellow, pop on each phrase (automatic).
   - Progress bar on (`"progress": true`).
7. **Sound design** (retention):
   - Music per section with `music_cues` (same library and mood rules as reels: echoes = intrigue, unforgiven =
     confident, out-of-this-world = tense, fifth-of-february = warm). Change track at chapter boundaries.
   - `music_fx: "muffle"` on a suspense line ("The real number?") — the bed goes underwater, then the reveal
     slams back with `bass`. Never real silence (reels rule: pauses ≤ 0.6 s).
   - `voice_fx: {"fx": "echo"}` on one punch word per section at most.
   - `amb` crowd murmur under crowd/room stock at 0.08–0.14.
   - SFX names: everything in the reels table plus `switch`, `click`, `tick`, `typing`, `shutter`, `sweep`,
     `swoosh`, `swoosh-fast`, `trailer`, `reveal`, `boom`, `tunnel`, `glitch-hit`, `glass`, `zap`.
   - Music: tracks loop around their end automatically (long videos resume tracks many times).
8. **Render**: `python3 ../make_long.py full.json --stills` first (≈ 10 min incl. Whisper: one frame per shot
   into `<out>_work/stills_NN.jpg`, 30 per sheet) → fix framing/dark clips/long static shots → full render
   (`--jobs 4` by default, ≈ 4–5 min per minute of video on this 4-core VM; a 20-min video ≈ 1.5 h — run it in the
   background). `--from/--to` renders one section.
9. **QA** (before replying): the stills sheets; total length in `timeline.json`; static shots > 4.5 s split;
   loudness ≈ −14 to −15 LUFS; quietest 0.1 s window > −40 dB; check muffle on `music.wav`.
10. **Deliver**: the 1080p master (≈ 1.1 MB/s) goes to the user with SendUserFile. GitHub only takes files < 100 MB,
    so commit a 720p copy re-encoded to fit (`deliveries/<slug>-720p.mp4`, two-pass at ~1.1 Mbps video) and the
    video folder without `img/`, stock clips or wavs.

## Part-by-part workflow (since video 2, "Why People Lose Interest in You")

- Script lives in a Claude Doc the user edits; read the final text from the doc, then split it into 5–8
  `parts/pN.txt` at paragraph ends (hook+story, then one part per reason or pair of reasons).
- One TTS take per part (`tts.py --polli`, run the calls ONE AT A TIME — parallel calls fail), retake any part > 10.
- `build.py` writes `parts/partN.json` (own audio, `tail` 0.45 s and `music_fade` 0.5 s except the last part,
  `fade_out` only on the last). Stills QA per part, render per part (`make_long.py partN.json`), the user reviews.
- A change → edit that part's shots (or text + voice), re-render only that part.
- The real voice runs slower than a placeholder draft voice, so shots get longer: after the real takes are in and
  Whisper has run once, re-split image/stock shots > 4.6 s (`split_long()` in `nice-ignored/build.py`: cut at the
  phrase break nearest the middle, second half punches in ×1.25 on the same image or ×1.15 on the same stock clip;
  zoom OUT instead when the shot is already ≥ 1.45). Check the punch-ins on the stills: no heads cut off.
- A take that stays a little high after the retakes allowed (quota gone) can be lowered with
  `rubberband=pitch=0.93:formant=preserved`; re-score it and say so to the user.
- `python3 merge.py final.mp4 part1.mp4 … part7.mp4` joins them with a 0.4 s dip through black and writes the
  chat copy (`-send`, < 400 MB) and the git copy (`-720p`, < 100 MB).

## Style options in make_long.py (pick a different combination per video)

`"style": {"grade": "cool"|"warm"|"bw"|"night"|"film"|"teal", "captions": "phrase"|"pill"|"punch"|"underline"|"karaoke"|"highlight",
"caption_y": 0.86, "vignette": 0.38, "grain": 4, "chip": {"text": "REASON 2 / 7", "from": 3.0}}`; `"progress": true`
for a progress bar instead of a chip. Transitions: `cut whip zoom flash glitch dip slide blur wipe spin iris push pixel rgb`.
Graphics: `kinetic title year grid bars list chapter versus recap chat marker quote reason checklist curve lesson
polaroid loop receipt timer stamps gauge sticky tabs countdown battery rooms wave` (+ overlays `lower_third scan tag
title notify`). Read each `mg_*` docstring in `make_long.py` for its parameters.

Looks used so far (do not repeat a combination): 1 spotlight-effect cool/phrase/progress · 2 lose-interest
warm/pill/chip, slide+blur · 3 miss-you bw/punch/letterbox, iris+push · 4 cant-let-go night/underline, spin ·
5 nice-ignored film/karaoke, wipe, stamps/gauge/sticky · 6 focus teal/highlight/progress, pixel+rgb,
tabs/countdown/battery/rooms/wave.
8 miss-her amber/pill/progress, slide+push+spin, qcard+lean · 9 text-2am night/highlight/progress, zoom into graphics + blur out + iris stock→image, chat/brain/timer/checklist graphics (7 parts, ~6:50, letter-to-the-viewer script, thumbnails bottom-banner/left via `thumbtext_over.py` modes).
10 quiet-alone cool/underline/progress, soft blur on every picture-type change + push into graphics, few graphics and long calm shots (8 parts, ~8:30, slow quiet essay with no list, two studies, neutral "they" for the ex; thumbnails: photo-style dark-blue rooms, text top / bottom / left via `thumbtext_over.py` after brightening the art).
11 replay bw/highlight/progress, white flash into graphics + glitch out + RGB split stock→image, CLUE chapter cards, reel/tape stock as the "replay" motif (10 parts, ~11:40, mystery/case-file with a question hook, four clues, verdict, two moves; callback ending with no comment prompt; kinetic/marker lines must stay under ~26 characters or they clip at the frame edge).
