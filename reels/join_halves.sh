#!/bin/bash
# Join voice halves into one part take: 0.4 s gap + loudness normalise.
# Usage: bash reels/join_halves.sh p1x1.wav p1x2.wav p1.wav
set -e
ffmpeg -v error -y -i "$1" -f lavfi -t 0.4 -i anullsrc=r=48000:cl=stereo -i "$2" \
  -filter_complex "[0][1][2]concat=n=3:v=0:a=1,loudnorm=I=-16:TP=-1.5:LRA=11" -ar 48000 "$3"
echo "ok $3"
