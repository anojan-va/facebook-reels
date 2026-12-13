# Psychology video studio: instructions for Codex (and any other coding agent)

This repo makes videos for a psychology/relationships channel: 9:16 Facebook reels and 10–15 minute 16:9
long-form videos. The full know-how lives in two skill files. **Read the matching one completely before doing
any work, and follow it exactly, including its feedback table** (those are the channel owner's own corrections):

| The user asks for | Read first |
|---|---|
| A reel, a reel script, or a change to a reel | `.claude/skills/facebook-reels/SKILL.md` |
| ANY new video, before planning it (monetization safety checklist) | `.claude/skills/monetization-safe/SKILL.md` |
| A long video, a sample of one, parts, merging, thumbnails, title/description/tags | `.claude/skills/longform-video/SKILL.md` |

`CLAUDE.md` says the same for Claude Code; keep both files pointing at the same skills, and when the user corrects
something, add a row to the skill's feedback table and commit it.

## Setup

- `bash cloud/setup.sh` (ffmpeg, fonts, Python packages, Whisper model, `reels/audio/voice-ref.wav`).
- API keys come from environment variables only, never from files in the repo:
  - `POLLINATIONS_KEY`: images (`reels/polli.py`) and the paid voice fallback.
  - `GEMINI_API_KEY`: free voice (`reels/gtts.py`, `reels/tts.py`). To rotate several free keys, set
    `GEMINI_API_KEYS="key1,key2,key3,key4"` instead: when one hits its daily limit the scripts move on to the next
    (`reels/gemini_keys.py`). Each key must come from a different Google Cloud project.
  - Optional: `PEXELS_API_KEY`, `PIXABAY_API_KEY` for `longform/stock.py` (Mixkit needs no key).
- Network hosts used: gen.pollinations.ai, generativelanguage.googleapis.com, assets.mixkit.co, mixkit.co,
  api.pexels.com, pixabay.com, huggingface.co (Whisper model), PyPI.

## Hard rules (also in the skills)

- Before ANY render, open EVERY AI image at full size and count each person's heads, arms, hands and legs; reject and
  regenerate any image with extra or missing limbs, colour leaks, logos, real-looking faces or the wrong scene.
- Every long video gets its own new editing style (grade, captions, transitions, graphics).
- Long videos are rendered in 5–8 parts split at paragraph ends; the user reviews parts before `longform/merge.py`.
- Voice calls run one at a time. Score every take with `reels/audio/voice_profile.py`.
- Never commit generated media except the 720p finals in `deliveries/` (< 100 MB each).
