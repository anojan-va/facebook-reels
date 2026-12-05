# Moving the studio to a new repo, another Claude account, or Codex

Everything the agent needs is in this repo: the two skill files (`.claude/skills/*/SKILL.md`) hold the full
process and every piece of feedback, `CLAUDE.md` points Claude Code at them, and `AGENTS.md` points Codex at them.
What is NOT in the repo: API keys, generated media (images, stock clips, voice takes, full-quality renders) and
the Claude Docs scripts in your claude.ai account (export any you want to keep).

## 1. Make the new standalone repo (once)

1. On github.com: **New repository** → name it (e.g. `psych-video-studio`) → **Private** → do NOT add a README,
   .gitignore or licence (it must be empty).
2. Push this repo into it. From any computer with git:
   ```bash
   git clone https://github.com/anojan-va/facebook-reels.git psych-video-studio
   cd psych-video-studio
   git checkout portable          # the branch with everything (reels + long-form + Codex files)
   git branch -M main             # make it the main branch of the new repo
   git remote set-url origin https://github.com/anojan-va/psych-video-studio.git
   git push -u origin main
   ```
   Or ask Claude in a session that has the new repo connected to push it for you.
3. The full history comes along (~550 MB incl. the 720p finals in `deliveries/`). GitHub warns about files over
   50 MB; that is fine (the limit is 100 MB per file).

## 2. Use it with Codex

**Codex cloud (chatgpt.com/codex):**
1. Connect GitHub and pick the new repo.
2. Create an environment for it:
   - Setup script: `bash cloud/setup.sh`
   - Environment variables / secrets: `POLLINATIONS_KEY`, `GEMINI_API_KEY` (optional `PEXELS_API_KEY`).
     For several free Gemini keys use `GEMINI_API_KEYS=key1,key2,key3,key4` (rotates when one hits its daily limit).
     Note: in Codex cloud, values saved as *secrets* are only available to the setup script; the agent needs the
     keys while it works, so check the current Codex docs and use whichever setting makes them visible to the task.
   - Agent internet access: ON, allowing at least gen.pollinations.ai, generativelanguage.googleapis.com,
     assets.mixkit.co, mixkit.co, huggingface.co, api.pexels.com (and package registries).
3. Start a task: "Make a long video about <topic>" or paste a script. Codex reads `AGENTS.md`, which sends it to
   the skill file.

**Codex CLI on your own computer:**
1. Install ffmpeg, Python 3.11+, then `pip install "numpy<2.3" faster-whisper librosa soundfile pillow opencv-python-headless scipy`.
2. `git clone` the new repo, `cd` into it, run the voice-ref step from `cloud/setup.sh`:
   `ffmpeg -i reels/audio/voice-ref.m4a -ac 1 -ar 16000 reels/audio/voice-ref.wav`
3. `export POLLINATIONS_KEY=... GEMINI_API_KEY=...` in the shell (or a git-ignored `.env` you load yourself).
4. Run `codex` in the repo folder and give it the topic.

What changes in Codex: it cannot write Claude Docs (it writes `longform/<slug>/script.md` instead) and it sends
files back as files in the repo or task output rather than chat attachments. Rendering is plain Python + ffmpeg,
so it works the same. A 10–15 min video renders in ~45–60 min on 4 CPUs; make sure the task/time limit allows it,
or render part by part.

## 3. Use it with another Claude account

1. In that account: claude.ai → Claude Code → connect GitHub → pick the new repo.
2. Environment: setup script `bash cloud/setup.sh`; network: allow the hosts listed above; add the keys as
   network secrets for gen.pollinations.ai and generativelanguage.googleapis.com (or as environment variables).
3. Start a session and say "make a long video about <topic>". Claude reads `CLAUDE.md` and the skills.

## 4. Keeping it in sync

Work in ONE repo from now on (the new one). When the user corrects something, the agent adds a row to the skill's
feedback table and commits it, so every tool (Claude, Codex, a new account) learns the same rule.
