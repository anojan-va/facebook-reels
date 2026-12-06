#!/bin/bash
# Rebuild this video's motion layers into motion/: HyperFrames cards (MP4) and Remotion alpha overlays (PNG sequences).
# Needs: cd ../motion && npm ci; npx hyperframes browser ensure. Usage: ./motion.sh [hf|rm]; FORCE=1 re-renders Remotion layers.
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
M=$HERE/../motion
O=$HERE/motion
mkdir -p "$O"
CH=$(ls -d /root/.cache/hyperframes/chrome/chrome-headless-shell/*/chrome-headless-shell-linux64/chrome-headless-shell | head -1)
if [ "${1:-hf}" = hf ] || [ -z "$1" ]; then
  cd "$M/hyperframes"
  R() { npx hyperframes render . -c $1.html -o "$O/$2.mp4" -q delivery --quiet ${3:+--variables "$3"} >/dev/null; }
  C() { R sunclock $1 "$2"; }
  C clock-intro '{"time":"24:00:00","title":"ONE DAY IN THE DARK","sub":"MINUTE BY MINUTE · HOUR BY HOUR","dim":0.15}'
  C c1 '{"time":"T+ 00:08:20","title":"LIGHTS OUT","sub":"THE LAST SUNLIGHT ARRIVES","dim":0}'
  C c2 '{"time":"T+ 01:00:00","title":"PANIC","sub":"STARS AT LUNCHTIME","dim":0}'
  C c3 '{"time":"T+ 03:00:00","title":"NATURE REACTS","sub":"THE LONGEST NIGHT","dim":0}'
  C c4 '{"time":"T+ 12:00:00","title":"THE BIG CHILL","sub":"NO NEXT MORNING","dim":0}'
  C c5 '{"time":"T+ 24:00:00","title":"THE RETURN","sub":"EIGHT LONG MINUTES","dim":0.9}'
  R lighttravel lightgone '{"mode":"gone"}'
  R lighttravel lightback '{"mode":"back"}'
  R planets planets
  R orbit orbit1 '{"mode":"off","to":108000,"label":"KM DRIFTED IN THE FIRST HOUR"}'
  R orbit orbit2 '{"mode":"off","to":1300000,"label":"KM OFF COURSE AFTER 12 HOURS"}'
  R orbit orbit3 '{"mode":"back","to":2600000,"label":"KM DRIFTED IN 24 HOURS"}'
  T() { R thermo $1 "$2"; }
  T thermo1 '{"from":24,"to":17,"label":"CITY · 3 HOURS IN"}'
  T thermo2 '{"from":38,"to":1,"label":"DESERT · 12 HOURS IN"}'
  T thermo3 '{"from":15,"to":-1,"label":"WORLD AVERAGE · ~1 WEEK"}'
  T thermo4 '{"from":15,"to":-70,"label":"WORLD AVERAGE · ~1 YEAR"}'
  T thermo5 '{"from":2,"to":12,"label":"THE SUN IS BACK"}'
fi
if [ "${1:-rm}" = rm ] || [ -z "$1" ]; then
  cd "$M/remotion"
  r() { [ -d "$O/$2" ] && [ -z "$FORCE" ] && return; rm -rf "$O/$2"; npx remotion render src/index.ts $1 "$O/$2" --sequence --image-format=png \
          --public-dir="$PWD/public" --browser-executable="$CH" --props="$3" --log=error; }
  r TitleSlam title '{"top":"WHAT IF","bottom":"THE SUN DISAPPEARED FOR 24 HOURS?"}'
  r TitleSlam ending '{"top":"AND SAY","bottom":"THANK YOU"}'
  r Callout iss '{"title":"INTERNATIONAL SPACE STATION","sub":"RUNNING ON BATTERIES"}'
  r Stamp zero '{"text":"0 WATTS","sub":"EVERY ACTIVE SOLAR PANEL"}'
fi
