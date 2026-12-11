#!/bin/bash
cd "$(dirname "$0")/parts"
for i in 1 2 3 4 5 6 7; do
  [ -s ../../output/text-2am/part$i.mp4 ] && continue
  python3 ../../make_long.py part$i.json > ../render$i.log 2>&1
done
