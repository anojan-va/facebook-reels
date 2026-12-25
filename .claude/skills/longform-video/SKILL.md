---
name: longform-video
description: Make a 15–25 minute (or a short sample) 16:9 long-form psychology video for the same channel as the reels — highly edited, high-retention, mixing AI line-art images (glowing yellow man), stock videos/photos and motion graphics, with retention sound design. Use whenever the user asks for a long video, a YouTube/Facebook long-form video, a sample/pilot of one, or changes to one.
---

# Long-form psychology videos (16:9)

Same channel as the reels (`.claude/skills/facebook-reels/SKILL.md`): same voice, same yellow man, same music
library and the same feedback rules where they apply. Different editing: 1920x1080, a mix of
**AI line-art images + graded stock video + motion graphics**, and a cut or visual change every 1.5–3 s.

**Before delivering any video, run the `monetization-safe` skill** (`.claude/skills/monetization-safe/SKILL.md`): no raw AI text on screen, spelled-out TTS numbers, ducked music with drops and real SFX, `proof_pack.py` edit evidence.

Everything lives in `longform/`: renderer `make_long.py` (schema in its docstring), stock search `stock.py`,
extra SFX in `longform/sfx/`, Anton font in `longform/fonts/`, one folder per video (`longform/<slug>/`),
renders in `longform/output/`. Sample to copy from: `longform/spotlight-effect/`.

## The user's feedback on long-form (never repeat)

| Video | What the user said | Rule |
|---|---|---|
| — | "not fully AI images" | Mix: roughly 35% AI images, 35% stock video, 30% motion graphics |
| — | "high user retention edit in audio and visuals" | Every cut has a transition SFX; every reveal has a graphic + hit |
| 1 | "duration not exceeding 20 minutes, 10–20 is good" | Aim for ~12–14 min (≈1,900–2,200 words at this voice's ~2.8 w/s); check the total before rendering |
| What-if thumbnail | "do not add human or realistic person in thumbnail" | Thumbnails: no people or realistic faces. Use the subject itself (e.g. fireball over a city) (e.g. fireball over a city). Rotate thumbnail styles (see Anti-template rules); the dark-art + huge words + red arrow formula (`asteroid-full/thumb/make_thumb.py`) is only one of them |
| Oil thumbnails | "do not follow the same pattern, give me a totally different which we never used" | Thumbnail style must differ from the previous video's. A tiny human figure counts as a person: keep it out of thumbnails (ant video used an ant instead). Styles so far: dark art + huge condensed words + arrow/tag (asteroid…oil v1, sun); clean studio minimal, crossed-out 2×2 grid, magnifier zoom bubble (`oil/thumb2/make_thumb.py`); evidence board, data chart, split cross-section (`yellowstone/thumb`); podium ranking, collectible trading cards, ten-item ranking grid (`planets/thumb`); waterline ruler, before/after real map, melting ice-cube Earth (`ice/thumb`); broadsheet front page, then-vs-now split, NASA flare + warning tape (`carrington/thumb`); macro + measuring ruler, macro + countdown timer, field-notebook page with taped photo (`ant/thumb`); sonar lock-on over real footage, true-scale depth ruler, object in red circle, face-on real creature (`ocean/thumb`) |
| Sun video | "do not follow the same templated editing … so it will not show as templated video" | Every video gets a different look (captions, accent colour, chapter cards, transitions, grade). See Anti-template rules |
| Channel review | asked whether we are "doing in template way" after a video on YouTube's inauthentic-content demonetisation | Follow the Anti-template rules below on every video, and log each video in `longform/variety-log.md` |
| What-if timeline graphics | "when the narrator says +1 month or +1000 years the motion graphics not show it correctly" | Every on-screen time stop must match the spoken jump exactly: the timeline card (`motion/hyperframes/timeline.html`, vars stop/from/label/dur) needs a stop for every narrated jump, full labels with units, a big "+ N UNIT" readout, and the highlight landing while the line is spoken. Never reuse a card for a different time. QA: grab a frame at each time-jump shot. |
| What-if sample | rejected a 3D/JavaScript-scene-animation version | No 3D/JS scene animation: stock + AI stills with Ken Burns/punch-ins + bold kinetic text, a cut every 2–3 s, full sound design |

## Anti-template rules (YouTube "inauthentic content" policy — read before planning any video)

Since **July 15, 2025** YouTube's monetisation policy (support.google.com/youtube/answer/1311392) calls it
**inauthentic content** and refuses to monetise content that "looks like it's made with a template, or that may feel
repetitive to viewers after watching several videos in a row from the same channel", and "AI-generated content made
with generic or unoriginal templates giving the impression of mass production without adding the creator's original,
authentic insights or perspective". Allowed: the same intro/outro when "the bulk of your content is different", and a
series where "each video has a distinct storyline, focus, or concept". Reviewers judge the **whole channel** (newest and
most-viewed videos, titles, thumbnails, descriptions), so a run of look-alike videos puts every video at risk.

Before writing a script, read `longform/variety-log.md` (one row per video) and make the new video differ from the
**last two** on every line below. Add its row when you deliver.

1. **Story format.** Rotate; never the same format twice in a row: time-jump timeline (+1 hour … +10 years),
   minute-by-minute mission clock, funny second-person diary ("day one, you…"), mystery / investigation
   ("scientists found something strange…"), myth vs fact, three scenarios (best / likely / worst), countdown to an
   event, real-history case study told as a story, explainer built around one real experiment or event.
2. **Host perspective (the channel's own voice).** Every script has a 30–60 s "host take" written in the first person
   for the user: an honest opinion, what they would do, a surprising thing they learned, or an answer to a viewer
   comment. Mark it in the script (`[HOST TAKE]`) and tell the user it is there; offer that they record it themselves
   (their own voice is the strongest authenticity signal). Never present an AI persona as a real expert.
3. **Look.** Rotate visual looks; never reuse the previous video's combination of caption style, accent colour,
   chapter-card design, transition mix and colour grade. Building blocks in `make_long.py` "look" (box / mono / pill / line / serif / tape / sonar captions,
   letterbox bars, sticky HUD, per-shot grade incl. doc / lava / space / ice / archive (sepia) / macro / abyss, iris/slide/leak/blur/push/warp/wave/burn/ripple/sink transitions) and the classic look; new cards are
   welcome (each video should add at least one topic-specific graphic nobody has seen on the channel).
4. **Voice delivery.** Same narrator is fine (series identity), but change the delivery brief per video
   (urgent / awe-struck / playful / calm investigative) and the pace; consider the user's own voice for the host take.
5. **Music.** Don't open two videos in a row with the same track; vary the cue order.
6. **Titles.** Not every title starts "What if…". Rotate patterns: question, statement ("The Sun vanished for 24 hours.
   This is what happened"), number ("3 things…"), challenge ("You have 8 minutes"). Keep the topic searchable.
7. **Thumbnails.** Different style from the previous video (see the feedback table for the styles used so far).
8. **Sources and value.** Fact-check every number; show the source on screen when a study/agency is quoted and list
   sources in the description. Prefer real footage/events over generic AI stills where they exist.
9. **Pace of publishing.** Fewer, more distinct videos beat many similar ones; say so if asked to batch-produce
   look-alike topics.

## Online-money / creator-economy channel (voice approved 2026-12-17)

Separate channel (YouTube policies, monetization, step-by-step skill guides for people making money online).
- Voice: same Gemini **Algenib** narrator, **tone D** (casual friendly YouTube mentor) — record with
  `python3 longform/tts_money.py take.txt take.wav` (style: "like a friendly YouTube mentor sharing a secret with his
  viewers, animated, curious and upbeat, natural and casual"). Sample: `longform/money-voice-sample/sample-D.mp3`
  (~2.85 w/s, ~111 Hz, no speed-up needed).
- History: tone A (calm expert) was approved, then sped up 12%, then rejected as "news reading, no tutorial emotions";
  tone B (news-insider) and C (excited creator, ~143 Hz) were not chosen. The reference channels the user likes:
  aiTrends, E'Calm, RandomAI, PantherUnlocked (first-person tutorial hosts).
- Keep style prompts short: the long B prompt was read aloud by Gemini on 2 of 4 attempts.
- Transcribe every take: Gemini read the style text aloud on some attempts with the longer B style.

## "What if" videos (non-psychology, e.g. `asteroid-sample/`)

- Voice: Gemini TTS voice **Algenib** (the user's preferred Chirp 3 HD voice name; Gemini has the same voice):
  `tts.py script.txt voice-b.wav Algenib "as a fast-paced, energetic YouTube documentary narrator with a deep voice, urgent and dramatic, brisk pace with short pauses"` → ~3.1 w/s (172 words ≈ 55 s). The calm channel style ran 73 s for the same script.
- Images: cinematic photoreal stills, no yellow man, no refs (`asteroid-sample/gen-01.json` has the style prefix).
- Stock: only Mixkit works in the cloud unless a Pexels/Pixabay key is set (720p; the renderer upscales + grades).
- Motion layers (`longform/motion/`, `npm ci` there, then `npx hyperframes browser ensure` once):
  - **HyperFrames** (`motion/hyperframes/*.html`, GSAP, fonts in `assets/`): full-screen cards — size comparison,
    chapter card, map/route with timer. Render `npx hyperframes render . -c card.html -o ...mp4 -q delivery`, use as a
    shot with `{"video": "motion/card.mp4", "grade": false}`; make each card longer than its shot (clips loop).
    Big text must never wrap into the subtitle: `bignum.html` auto-shrinks each number to one line; keep sub-labels
    under ~28 characters and bar labels short enough that the value fits right of the bar (check a frame of every card).
  - **Real footage of real events:** NASA media (images-api.nasa.gov, `https://images-assets.nasa.gov/video/{id}/{id}~large.mp4`)
    is public domain — SDO sun footage beat every AI sun still. Grade it off (`"grade": false`) so the colours stay true.
    For stock clips, clamp `start`/`rate` so no clip runs past its end (`carrington/build.py` `fit_clips`).
  - **Remotion** (`motion/remotion/src/Layers.tsx`): transparent overlays — TitleSlam, BigNumber (+ speed dial),
    Countdown (T-MINUS HUD), Stamp, Reticle, Callout. Render as PNG sequences
    (`--sequence --image-format=png --browser-executable=<hyperframes chrome-headless-shell> --public-dir=$PWD/public`)
    and put them on a shot with the renderer's `{"mg": "clip", "dir": "motion/name", "at": "@word"}` overlay.
  - Each video keeps a `motion.sh` that rebuilds its layers (renders are git-ignored).
  - **Voice takes**: Gemini sometimes returns a broken take (ant take6: 655 s, pitch 77 Hz) — check every take's length
    against ~2.6–3 words/s and its pitch before building. Long pauses (> 0.9 s) and trailing silence make static
    shots: tighten them to 0.6 s with `python3 longform/trim_pauses.py <project>` (keeps originals in `chapters/orig/`).
    Never ask Gemini TTS for a "hushed"/"whispering" delivery: it whispers (2.0 w/s, unstable pitch); use "warm, full voice,
    never whispering". Transcribe every take with faster-whisper (decode with ffmpeg to float32 yourself; the bundled
    av is broken) and listen for mangled words (ocean take 2 said "sun or face" for "sunrise"); re-record those.
    If the full-mix transcription drops a phrase (whisper.json gap → a 0 s shot in the stills log), patch the cached
    words from a single-take transcription shifted by the take's offset.
  - Public-domain deep-sea footage: NOAA Ocean Exploration WP API
    `https://oceanexplorer.noaa.gov/wp-json/wp/v2/media?media_type=video&per_page=30&search=Q` (old pages 404). Many clips
    carry a burned-in "OCEAN EXPLORATION" logo for the whole clip, title cards or software UI: check corner sheets of
    every cut and crop (`ocean/stock/*-crop.mp4`). Real Mixkit underwater ambience / sonar / hull-crack SFX are in
    `longform/sfx` (`deep`, `sonar` beds; `hull-crack`, `bubbles`, `ping`, `sinking`). Consecutive shots with the same
    `amb` now play as one continuous bed (no pumping on every cut).
  - Lightning video additions: `volt` captions, `storm` grade, `strike` transition; cards `stopwatch.html`, `scope.html`,
    `flashbang.html` (assets/volt.css, JetBrains Mono). Montserrat-Black.ttf is a VARIABLE font: in PIL call
    `font.set_variation_by_name("Black")` or it renders Thin. Night lightning stock is black between flashes: measure each
    clip's visible windows (signalstats YAVG), start shots just before the flash, mark short bright clips
    `nosplit=True` (build.py split_long honours it) and never slow them down. NASA images API
    (`images-api.nasa.gov/search?q=…&media_type=video`) has public-domain ISS lightning; crop corner bugs/labels and skip
    segments credited to third parties (ESA, photographers). An "excited" TTS brief raised Algenib's pitch to 150–200 Hz:
    keep "deep, low, steady voice, quiet excitement". When Gemini keeps flipping a phrase ("stops waiting" → "starts
    waiting"), rephrase the line instead of re-rolling.
  - Background commands are stopped after 30 minutes unless given a longer `timeout`: always start full renders (and long
    `rec2.py` / `motion.sh` runs) with run_in_background + timeout 7200000, or the render dies at ~75% and its part
    files are unusable (no moov atom). A full 13-minute render takes ~45 min while other jobs share the 4 cores.
  - When pollinations (402) and Gemini image models (free-tier 429) are both unavailable, build footage-first: Mixkit
    single-word searches (multi-word queries often return nothing; space searches ≥25 s apart or Mixkit returns 429),
    NASA/NOAA public domain, and more custom HyperFrames cards (cross-sections, charts, fact-check). Zero-AI videos are
    the safest for monetization anyway.
  - Moon-night video additions: `hud` captions (mono caps, active word in corner brackets), `apollo` grade, `flare`
    transition (anamorphic lens flare); cards `decision.html` (num override for the last card), `pick.html` (A/B/C +
    3-2-1 countdown) and `readout.html` (telemetry value + optional °C scale with marks "v:label;…"; end labels only
    without marks), assets/lunar.css. A real "pause and pick": the pick card's shot is the spoken line and the NEXT shot
    gets `pause_before` 2.6 s (silence before a cut extends the previous shot). Remotion Stamp / Callout / TitleSlam take
    an optional `color`. HyperFrames cards must be at least as long as the longest line they sit under (a short card
    loops back to frame 0 mid-shot: make decision cards 8 s, readouts 10 s). When pollinations returns HTTP 402 (balance
    spent) it does not refill within hours: plan footage-heavy and use NASA stills (images-assets.nasa.gov, follow
    redirects with `curl -L`; `~orig.jpg`) for thumbnails. NASA explainer videos carry caption boxes and logo
    animations: sample a 1 s contact sheet and cut only clean windows; `-ss` before `-i` with `-to` is NOT a duration
    (use `-t`). Clip ends often fade to black: check the last second's luma and trim.
  - Render speed: the music muffle/drop envelopes used `np.convolve` with a 0.15–0.25 s kernel over the whole track
    (hundreds of billions of operations, repeated in every `--jobs` child before the first frame: no part files for an
    hour). They now use `_movavg` (cumulative sum). If a render shows no `part*.mp4` after a few minutes, `py-spy dump
    --pid <child>` shows where it is stuck.
  - Patch re-renders (`--from/--to`): pass `--jobs 1`. A short range auto-split into 4 parallel jobs stalled for an hour
    on the ocean video; the same range rendered in 3 minutes as one job.
  - **Real ambience beds**: any mp3 in `longform/sfx/amb/` (rain, breeze, crickets…) is usable as `"amb"`; short beds
    loop. Mixkit sound effects: `https://mixkit.co/free-sound-effects/<query>/` lists ids; the file is
    `https://assets.mixkit.co/active_storage/sfx/<id>/<id>-preview.mp3` (titles on the page sit one item off).
- Full video (`asteroid-full/`, 11 min): `build.py` reuses the approved sample's shots for the intro and adds chapter
  lists; chapter cards are `chapter.html` rendered with `--variables` (label/big/sub/size). Render every HyperFrames
  card at least as long as its longest shot (6 s): a stock/card clip shorter than its shot loops back to frame 0.
  A second shot on the same card continues it with `"start"` (seconds into the card).
  `npx hyperframes render . -c card.html` prints "No index.html found" but still renders the card.
- Gemini TTS: a 429 right after a run of calls can be the 3-per-minute limit (wait 60 s), not the daily one.
  The Pollinations fallback's Algenib is a different-sounding voice (median pitch ~145 Hz against ~105 Hz for
  Gemini Algenib): never mix it into a Gemini-voiced video; wait for the daily reset instead: midnight Pacific time, i.e. 07:00 UTC in summer (PDT) but **08:00 UTC in winter (PST)**. The 429 body names the quota (`GenerateRequestsPerDayPerProjectPerModel-FreeTier`) and the retry delay. **429 responses count against the 10/day too**: stop at the first 429, never retry in a loop; space calls ≥ 65 s (3/min limit). Takes of ~100–200 words; record with `<video>/rec2.py`.
- **Real maps beat AI maps.** For anything geographic (flooding, coastlines, regions) use real data, never AI-drawn maps:
  `ice/maps/` builds a 2-arc-minute elevation mosaic from GMT Earth Relief tiles (oceania.generic-mapping-tools.org,
  `earth_relief_02m_g/*.jp2`, z = 0.5·v − 16384 m), computes ocean-connected flooding per metre (`floodlevel.py`) and renders
  animated flood maps with city labels (`floodmap.py`, `maps.sh`; `END_ONLY=1` → clean final frames for slow zooms). Only
  claim a city floods if the data shows it, and say on screen that dykes and land rebound are not modelled.
- Music levels: trapanomics and silent-descent are ~5 dB louder than echoes/out-of-this-world: cue them with
  `"volume"` 0.56 / 0.62 (fifth-of-february 1.15).

## Pipeline

1. **Script** (~2.4 words/s → 20 min ≈ 2,900 words). Structure: cold-open hook (0–30 s, open loop: "and the one
   most people get wrong…") → promise ("7 tricks") → chapters (each opens with a chapter card, mini-hook, story or
   study, payoff) → re-hooks every ~60–90 s ("but that's not even the strangest part") → ending that loops back
   to the hook. Fact-check every study (author, year, numbers). Never invent statistics.
2. **Voice**: one take per chapter: `python3 ../../reels/tts.py chapters/chN.txt chapters/chN.wav`, all takes listed
   in order in `"audio"` (joined with `take_gap` 0.5 s). Score with `reels/audio/voice_profile.py` (convert
   `voice-ref.m4a` to wav first in the cloud); chapters land at 3–8, keep the closest of any retakes.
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

## Notes from videos 17–19 (sleep, animals, dark sky)
- **Disk**: a full render needs ~1 GB per minute of temp space (raw parts + master). Before starting several
  renders, `df -h /` and delete intermediates of already-delivered videos (`output/*-full.mp4`, `*-master*.mp4`,
  `*-patched*.mp4`, old `*_work/`; never the final `*-1080p.mp4` / `*-720p.mp4`). A full disk kills render chunks.
- **Resume a crashed `--jobs N` render**: the surviving `part*.mp4` files in `<out>_work/` are readable up to where
  they stopped. Keep them, render only the missing ranges with `--from A --to B --part pX.mp4 --jobs 1`
  (frame-aligned: A = frame/30), then join in the final two-pass encode with a `trim=end_frame=…` + `concat`
  filter and `mix.wav` as the audio. Saves the 60 % that already rendered.
- **Audio-only fixes** (drop count, SFX, ambience gain): `make_long.py video.json --audio-only` swaps a new mix
  into the existing render in seconds; no re-render needed. Count drops before the final encode (rule: 1–3).
- `radio-static`, `boom` etc. are **SFX** (`sfx` key); only files in `longform/sfx/amb/` work as `amb` beds.
- HyperFrames cards with a reveal (cross-outs, rings, timelines) must be started late (`HF(name, start)`) on short
  shots, or the payoff never shows; check every card shot in the stills sheets.
- New looks: captions `marker` (sleep), `ticker` (animals), `chalk` (dark sky, PatrickHand font, OFL);
  transitions `page`, `swipe`, `twinkle` (star burst); grades `tungsten`, `arena`, `indigo`.
  Blackboard cards: `chalk.html`, `forest.html`, `shells.html`, `suspects.html`, `thinkers.html`, `horizon.html`,
  `stretch.html`, `quote.html` (`assets/slate.css`). Arena cards: `fighter`, `matchup`, `bracket`, `scoreboard`.
