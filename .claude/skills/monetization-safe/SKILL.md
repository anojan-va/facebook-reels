---
name: monetization-safe
description: Make every Anomiz video (long-form and reels) monetization-safe on YouTube/Facebook — no raw AI text on screen, documentary-grade TTS numbers and pronunciation, music ducked under narration with drops on twists and real-world SFX, and an edit-evidence pack for appeals. Use before delivering ANY video, when writing a narration script, when the user asks about monetization, demonetization, "reused/inauthentic content", limited ads or an appeal, and whenever a video is fixed or re-rendered.
---

# Monetization-safe checklist (Anomiz)

The anti-template rules in `longform-video/SKILL.md` keep videos from looking mass-produced; this skill covers
the four things a reviewer (or the automated "inauthentic / reused content" check) notices next. Run it on every
video **before** delivery and report the result in the delivery message ("Monetization check: 4/4 ✓", or what
was waived and why). It applies to reels too (sections 1, 2 and 3).

## 1. No raw AI text on screen

AI image models write gibberish ("MAJNORS OF THE..."). Nothing generated may show legible-looking fake text:
newspapers, letters, case files, signs, labels, screens, book spines, telegraph tape, chart axes.

- **Prompting:** for documents add "blank pages, no text, no lettering, no words, no logos" and prefer shots where
  the paper is out of focus, edge-on or held away from camera. Ask for "abstract glowing lines" on screens.
- **After generation, check every still** (open it, not just the stills sheet): any text-like marks → fix by one of
  - regenerate with a tighter crop / no-text prompt,
  - `python3 longform/blur_text.py img/<name>.jpg x0,y0,x1,y1 [...]` (fractions of the image; feathered
    depth-of-field blur, writes `img/<name>-clean.jpg`, point the shot at it),
  - crop tighter in the shot (`focus` + higher `zoom` so the text area is off-frame for the whole move),
  - or cover it with **real typography**: a HyperFrames card or Remotion overlay (headline, case file, chart) set
    in our fonts. All headlines, case files, charts, dates and numbers the viewer is meant to read are real type —
    never baked into an AI image.
- Zooms reveal text: check the **end** frame of each zooming still, not only the first.
- Stock clips with third-party logos/brand names in focus: crop, blur, or pick another clip.
- QA: when reviewing the stills sheets and the 0.4 fps frame sheets, look for text specifically and list each hit.

## 2. TTS numbers and pronunciation (sound like a documentary host)

The take files (`chapters/take*.txt`) are what the voice reads; the chapter files are what the captions show and
may keep the same words. In take files:

- **No digits or symbols.** Years: "eighteen fifty nine", "twenty twenty four", "two thousand and three",
  "nineteen twenty one". Numbers: "fifteen hundred", "thirty eight of the forty nine", "about six million",
  "one to two trillion dollars", "twelve percent", "minus eight hundred and fifty".
  Units spelled: "kilometres", "nanotesla", "degrees Celsius". Ranges: "fifteen to sixty minutes".
- Acronyms: letters the narrator should spell get spaces or periods ("G P S", "S D O"); acronyms said as words
  stay as words ("NASA", "NOAA" → write "Noah" only if the voice misreads it).
- Names and places the voice might stumble on get a phonetic spelling in the take only (e.g. "Malmö" → "Malmo",
  "Québec" → "Kebeck" if it mispronounces), never in the captions.
- Lint before recording (must print nothing):
  `grep -nE "[0-9%$£€&/+=]|\b(km|mph|kg|nT|vs)\b" longform/<project>/chapters/take*.txt`
- After recording, listen to every number, year and name; re-record a take (`rec2.py` a/b split) when one is
  misread, sounds robotic, or the pitch jumps (`reels/audio/voice_profile.py` median within ~±12 Hz of the rest).

## 3. Audio mix and real sound design

- **Music under narration −4 to −8 dB.** `make_long.py` ducks the bed by `music_duck_db` (default 7.5 dB) whenever
  the voice speaks, on top of `music_volume` 0.35. Never set the duck below 4 dB; raise it if a quiet voice
  passage sounds crowded. Final mix ≈ −14 LUFS integrated (check with ebur128).
- **Drop the music on the twist.** 1–3 per video: the key reveal / twist / stamp / "not if, when" moment gets
  `"music_fx": "drop"` on that shot (music fades out in 0.25 s and comes back on the next shot), usually with one
  hit SFX (boom, bass-hit, glass) and nothing else. Don't drop on consecutive shots or more than ~3 times.
  `"music_fx": "muffle"` (low-pass) is the softer version for tense passages.
- **Real-world SFX, not only whooshes.** Every video gets topic-true sounds where the picture shows them:
  paper rustle on case files/newspapers, typing/telegraph clicks on documents, rumble under quakes/eruptions/CMEs,
  geiger or seismograph clicks under readings, wind/ice cracks, crowd murmur, rain, fire crackle. One-shots go in
  a shot's `sfx` list (`longform/sfx/` + the SFX table in `make_long.py`); beds go in the shot's
  `"amb": {"name": <stem>, "gain": 0.1}`, any mp3 in `longform/sfx/amb/` is picked up by file name.
  Source missing sounds from Mixkit free sound effects (free licence, no attribution) and note them in the
  project's `stock/credits.json`. Keep SFX subtle: under the voice, never on every cut.

## 4. Edit evidence for appeals

The motion graphics, maps and charts are the proof of editorial work, so keep evidence of the edit:

- After the final render run `python3 longform/proof_pack.py longform/<project>/video.json` → `proof/`:
  `timeline.png` (multi-track timeline: picture by source type, overlays, captions, transitions, SFX, music
  cues and drops), `manifest.md` (script, voice takes, custom cards/maps, stock licences, AI prompt files, counts)
  and the stills sheets. Commit `proof/` with the project.
- Also keep locally (not in git) until the video is monetized: `img/`, `stock/`, `motion/` renders and the
  master render. Offer the user a 20–30 s screen recording of a card rendering in HyperFrames
  (`npx hyperframes preview`) or of the build → render log if they want extra proof.
- If a video gets flagged: tell the user to appeal with `timeline.png`, one stills sheet, the custom card renders
  and a short note: original script, own narration direction, custom-built maps/graphics, licensed/public-domain
  footage with credits.

## Delivery line

Add to every delivery message:
`Monetization check: AI text ✓ (n stills fixed) · TTS numbers ✓ · mix ✓ (duck x dB, n drops, real SFX: …) · proof pack ✓`

## Feedback log

| Date | Feedback | Rule |
|---|---|---|
| 2026-12-13 | User: "add these as a skill to make monetization safe" (text mockups, TTS numbers, audio mixing, edit timelines) | This skill; `blur_text.py`, `proof_pack.py`, `music_fx: drop`, `music_duck_db`, `sfx/amb/` added |
| 2026-12-13 | Audit of the Carrington video: `newspaper-aurora` shows fake masthead text (shots 26–27, 83–85), `paper-fire` tape has fake marks | Check every still for text before render (section 1) |
