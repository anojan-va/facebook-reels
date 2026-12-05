#!/bin/bash
# Environment setup for the reels + long-form pipeline (Ubuntu/Debian, runs as root).
# Claude Code cloud: paste into the environment's "Setup script". Codex cloud: paste into the environment setup script.
# Local machine: run once with sudo (or install the same packages yourself).
set -e
apt-get update -qq
apt-get install -y -qq ffmpeg fonts-liberation fonts-dejavu-core fonts-noto-color-emoji fonts-inter >/dev/null || \
  apt-get install -y -qq ffmpeg fonts-liberation fonts-dejavu-core fonts-noto-color-emoji >/dev/null
PKGS='numpy<2.3 faster-whisper librosa soundfile pillow opencv-python-headless scipy'
pip install -q $PKGS 2>/dev/null || pip install -q --break-system-packages $PKGS
# Whisper model for word timings (needs huggingface.co reachable)
python3 -c "from faster_whisper import WhisperModel; WhisperModel('small.en', device='cpu', compute_type='int8')"
# Reference clip of the channel voice, used by voice_profile.py to score every take
for d in facebook-reels psych-video-studio .; do
  if [ -f "$d/reels/audio/voice-ref.m4a" ]; then
    ffmpeg -v error -y -i "$d/reels/audio/voice-ref.m4a" -ac 1 -ar 16000 "$d/reels/audio/voice-ref.wav"; break
  fi
done
echo "setup done"
