#!/bin/bash
# records p1..p7 one at a time (Gemini Charon, free keys rotate); skips parts that already have a wav
cd "$(dirname "$0")/parts"
for i in 1 2 3 4 5 6 7 8 9 10; do
  [ -s p$i.wav ] && continue
  python3 ../../../reels/gtts.py p$i.txt p$i-raw.wav 2>&1 | tail -3
  [ -s p$i-raw.wav ] && ffmpeg -y -loglevel error -i p$i-raw.wav -af "silenceremove=stop_periods=-1:stop_duration=0.5:stop_threshold=-38dB:stop_silence=0.1" p$i.wav
done
