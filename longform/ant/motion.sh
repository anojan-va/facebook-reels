#!/bin/bash
# Rebuild this video's motion layers into motion/: HyperFrames cards (MP4), Remotion alpha overlays (PNG sequences).
# Ant video: field-notebook cards (hourclock, scale, fieldnum, fall, survlog). FORCE=1 re-renders.
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
M=$HERE/../motion
O=$HERE/motion
mkdir -p "$O"
CH=$(ls -d /root/.cache/hyperframes/chrome/chrome-headless-shell/*/chrome-headless-shell-linux64/chrome-headless-shell | head -1)
if [ "${1:-hf}" = hf ] || [ -z "$1" ]; then
  cd "$M/hyperframes"
  R() { [ -f "$O/$2.mp4" ] && [ -z "$FORCE" ] && return; npx hyperframes render . -c $1.html -o "$O/$2.mp4" -q delivery --quiet ${3:+--variables "$3"} >/dev/null 2>&1; echo "$2"; }
  H() { R hourclock $1 "{\"hour\":\"$2\",\"title\":\"$3\",\"time\":\"$4\"}"; }
  F() { R fieldnum $1 "{\"cap\":\"$2\",\"big\":\"$3\",\"sub\":\"$4\",\"big2\":\"$5\",\"sub2\":\"$6\",\"note\":\"$7\"}"; }
  H h0 0 "START THE CLOCK" "8:00 AM"
  H h1 1 "YOUR NEW BODY" "9:00 AM"
  H h3 3 "THE FALL" "11:00 AM"
  H h4 4 "THE ANTS" "12:00 PM"
  H h6 6 "THIRST" "2:00 PM"
  H h7 7 "HUNGER & COLD" "3:00 PM"
  H h8 8 "THE RAIN" "4:00 PM"
  H h12 12 "NIGHT FALLS" "8:00 PM"
  R scale size '{"title":"YOUR NEW SIZE","show":"sand,you,ant"}'
  R scale dropsize '{"title":"A BIG RAINDROP","show":"you,drop"}'
  F weight "YOUR NEW WEIGHT" "0.3 MG" "A THIRD OF A MILLIGRAM" "" "" "600× SHORTER = 216 MILLION× LIGHTER"
  F voice "YOUR VOICE (STRING MODEL)" "~200 HZ" "NORMAL" "1000s HZ" "ANT-MAN SIZE" "ESTIMATE · PHYSICIST JAMES KAKALIOS"
  F light "LIGHT REACHING YOUR EYES" "360,000×" "LESS" "" "" "PUPIL 600× NARROWER"
  F drop1m "A ONE-METRE FALL" "1 M" "ANT-SIZED YOU" "600 M" "NORMAL-SIZE EQUIVALENT" ""
  F film "WATER FILM AFTER A SHOWER" "~0.5 KG" "NORMAL YOU" "≈ YOUR WEIGHT" "ANT-SIZED YOU" "AFTER J. B. S. HALDANE, ON BEING THE RIGHT SIZE"
  F skin "SKIN PER GRAM OF BODY" "600×" "MORE THAN BEFORE" "" "" "HEAT IS MADE IN VOLUME, LOST THROUGH SKIN"
  F shrew "BODY MASS" "~1.8 G" "SMALLEST SHREW" "0.0003 G" "ANT-SIZED YOU" "THOUSANDS OF TIMES SMALLER"
  F dropmass "A BIG RAINDROP" "~30 MG" "WEIGHT" "100×" "HEAVIER THAN YOU" "FALLING AT ~9 M/S"
  F balloon "SCALED UP TO YOUR NORMAL SIZE" "2 M+" "BALL OF WATER" "30 KM/H" "FALL SPEED" "AS HEAVY AS AN ELEPHANT"
  F mosq "RAINDROP VS MOSQUITO" "UP TO 50×" "HEAVIER" "20" "BODY LENGTHS RIDDEN" "DICKERSON, SHANKLES, MADHAVAN & HU · PNAS 2012"
  R fall fall
  R survlog survlog
fi
if [ "${1:-rm}" = rm ] || [ -z "$1" ]; then
  cd "$M/remotion"
  r() { [ -d "$O/$2" ] && [ -z "$FORCE" ] && return; rm -rf "$O/$2"; npx remotion render src/index.ts $1 "$O/$2" --sequence --image-format=png \
          --public-dir="$PWD/public" --browser-executable="$CH" --props="$3" --log=error; echo "$2"; }
  r TitleSlam title '{"top":"SHRUNK TO ANT SIZE","bottom":"SURVIVE 24 HOURS"}'
  r TitleSlam ending '{"top":"WHAT KILLS YOU","bottom":"FIRST?"}'
  r Callout haldane '{"title":"J. B. S. HALDANE · 1926","sub":"ON BEING THE RIGHT SIZE"}'
  r Callout kakalios '{"title":"JAMES KAKALIOS · PHYSICIST","sub":"THE PHYSICS OF SUPERHEROES"}'
  r Callout gatech '{"title":"GEORGIA TECH · 2012","sub":"MOSQUITOES SURVIVE RAINDROP COLLISIONS"}'
  r Stamp survived '{"text":"SURVIVED","sub":"HOUR 24 · 8:00 AM"}'
fi
