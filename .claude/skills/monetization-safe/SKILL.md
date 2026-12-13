---
name: monetization-safe
description: Checklist that makes every new channel video (long-form first, reels where it fits) monetization-safe against YouTube's "reused / repetitive / mass-produced content" review. Use BEFORE planning any new long video and again before sending it for review - it covers visual depth, character motion, audio texture, format variety and the production archive. Works together with the "Template check" section of the longform-video skill.
---

# Monetization-safe videos

Source: the channel owner's own list after the Nov 2026 demonetisation wave. It **overrides** older defaults in
`longform-video` where they conflict (notably "35% stock": see rule 1b). The goal: every video must look like
custom, human-directed storytelling, not assets dropped onto an empty canvas by a template.

Run this checklist when writing the shot list (`build.py`), again at stills QA, and write the result in the video's
`script.md` under "Monetization check" (one line per rule: done / how). Do not send a video for review with a rule
missing unless the line says why and what the cheapest fix is.

## 1. Visual depth and scene variety

a. **No empty black canvas.** Every AI image prompt describes a real, lit environment: moody room interior,
   corridor, street, bathroom, desk with props, window light, warm or cool lighting gradient, a few layered props
   (foreground object, mid-ground figure, background wall/window). Pure black is allowed only as a deliberate beat
   (a title card, a "silence" shot, at most ~10% of shots). Keep line-art and the single glowing yellow figure.
   Never write "a plain black field" in a prompt anymore. Ask for "dark blue-grey room, soft warm lamp gradient".
   The earlier videos' black backgrounds are the thing being fixed.
b. **Stock is the minority and must be specific.** Max ~15% of shots, only when the clip is a literal metaphor for
   the sentence (tape reels for "replay", rain on glass for "can't sleep"). No generic office / dinner / city b-roll.
   If no clip fits, draw it (rule 1c) instead of padding.
c. **Bespoke metaphors and diagrams.** At least 6 per video: an illustrated metaphor image made for that exact
   point (e.g. a tab tied to the head by a rope), or a motion-graphic diagram (loop, versus, timeline, chart,
   case board). Each psychology claim gets one picture that could not be reused in another video.
d. **Parallax / depth.** Where the renderer allows, split a hero shot into 2-3 layers (background room, figure,
   foreground prop) and move them at different speeds; otherwise use `to`/`to_zoom` pushes with different focus
   points. Never leave a still image static: every shot has some camera movement (`drift`, `zoom`, `to`).

## 2. A dynamic character

- Vary framing across a video: wide establishing, medium, close-up on the face, over-the-shoulder / from behind,
  hands-only insert. Put the framing in the shot-list comment (`# CU`, `# OTS`, `# WIDE`) and make sure no
  framing repeats more than twice in a row.
- Continuous micro-motion on the figure: slow "breathing" scale (about 1 percent, 3-4 s period) and a tiny sway on
  every character shot; slow pushes toward the face on emotional lines. If `make_long.py` has no breathing option,
  add one (a per-shot `breathe` factor applied in `warp`) before the next video rather than skipping the rule.
- Blinks, gestures and expression changes need new art: for the 2-3 key emotional beats per part, generate an
  expression/gesture variant of the same pose (eyes closed, hand to chin, head down) and cut between the two
  frames for 0.2 s. Do not try more than that with the free image model.
- Facial expression must match the line (worried, relieved, resigned); do not reuse one sad face for everything.

## 3. Human audio texture

- **Voice** (Gemini TTS Charon, free): write for speech. Short and long sentences alternate; put real rhetorical
  pauses in the text (a one-line paragraph before a reveal, "..." only where a beat is wanted); vary the style note
  per part (warmer, slower, quieter, more urgent) instead of one flat read. Keep the voice-profile check, but do not
  silence-trim away the intentional pauses: cap trimming so pauses of 0.5-0.9 s survive (gap check stays under 0.8 s
  only for dead air, not for planned pauses; note them).
- **Foley and room tone**: every part gets sound design tied to what is on screen, from `reels/audio/sfx/`: phone buzz /
  message ping, pen scratch, page turn, footsteps, door, water drip, clock tick, breath, chair creak. At least 4 foley
  hits per part synced to the shot they belong to, plus a low room-tone bed (-38 to -34 dB) under the voice so
  silence never sounds digital. Music is one layer among several, not the whole soundtrack; duck it fully on
  pauses and let the foley carry.
- Missing sound in the library: generate or record a clean one, add it to `reels/audio/sfx/` and `catalog.json`, and
  commit it (so the next video can reuse it).
- A real human voice is better still. If the owner ever sends a recording, use it and skip TTS.

## 4. Diversify formats and packaging

- Rotate formats; never make the same shape twice in a row. Formats so far: letter, slow essay, listicle,
  mystery/case file. Add: numbered self-test (viewer answers along), story-driven deep dive with one named case,
  case study (a short invented-but-labelled composite, never presented as a real person), Q&A breakdown ("you asked"
  scenarios), myth vs fact, day-in-the-life timeline. Write the format in `script.md` and check the last 3
  videos' formats first.
- Vary the packaging too: hook type (question, confession, scene, statistic-free claim), length (7-15 min), caption
  style, grade, chapter-card style, title formula, thumbnail style. The "Template check" in `longform-video` lists
  looks already used; add each new video's look there.
- Be honest in content: label composites, cite real studies with year only when sure, no invented numbers.

## 5. Production archive (for a monetization appeal)

Keep every video reproducible and show a human workflow:
- `longform/<slug>/` holds `script.md` (final and draft notes), `parts/*.txt`, `build.py`, `gen-*.json` (every
  prompt), `stock/credits.json`, the thumbnails, and `metadata.md`. Commit all of it (media stays gitignored).
- Add `longform/<slug>/PRODUCTION.md` per video: date, topic research notes, sources, what was rewritten after
  review feedback, rejected images and why, voice takes and scores, tools used. This is the behind-the-scenes log.
- Keep the owner's review messages and the fixes made in the skill's feedback table. For an appeal, screen-record
  the timeline/script editing walkthrough from these files.

## Quick checklist (copy into script.md)

- [ ] No pure-black image backgrounds beyond ~10% of shots; every prompt names a lit environment
- [ ] Stock <= 15%, each clip a literal metaphor; >= 6 bespoke metaphors/diagrams
- [ ] Every shot moves; framing varied (wide / CU / OTS / hands); breathing on character shots; 2-3 expression variants per part
- [ ] Voice: planned pauses and varied style notes; foley >= 4 hits per part; room tone bed; music ducked
- [ ] Format differs from the last 3 videos; look/hook/title/thumbnail style new
- [ ] `PRODUCTION.md` written and everything committed
