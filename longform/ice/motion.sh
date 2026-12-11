#!/bin/bash
# Rebuild this video's motion layers into motion/: HyperFrames cards (MP4), Remotion alpha overlays (PNG sequences).
# Flood maps (motion/map-*.mp4) come from maps/maps.sh (real elevation data). FORCE=1 re-renders.
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
M=$HERE/../motion
O=$HERE/motion
mkdir -p "$O"
CH=$(ls -d /root/.cache/hyperframes/chrome/chrome-headless-shell/*/chrome-headless-shell-linux64/chrome-headless-shell | head -1)
if [ "${1:-hf}" = hf ] || [ -z "$1" ]; then
  cd "$M/hyperframes"
  R() { [ -f "$O/$2.mp4" ] && [ -z "$FORCE" ] && return; npx hyperframes render . -c $1.html -o "$O/$2.mp4" -q delivery --quiet ${3:+--variables "$3"} >/dev/null 2>&1; echo "$2"; }
  D() { R dial $1 "{\"pos\":\"$2\",\"title\":\"$3\",\"value\":\"$4\",\"readout\":\"$5\",\"note\":\"$6\"}"; }
  D dial0 "BEFORE WE TURN THE DIAL" "WHERE IS ALL THE ICE?" 0 "0 M" "THE ICE BUDGET"
  D dial1 "DIAL POSITION ONE" "THE FIRST METRES" 7 "+7 M" "TODAY, THEN GREENLAND"
  D dial2 "DIAL POSITION TWO" "SEVENTY METRES" 70 "+70 M" "EVERY GLACIER AND ICE SHEET GONE"
  D dial3 "DIAL POSITION THREE" "A PLANET WITHOUT ICE" 70 "+70 M" "WHAT THE ICE WAS HIDING"
  D dial4 "DIAL POSITION FOUR" "COULD IT HAPPEN?" 0.5 "+9 CM" "WHERE WE ARE TODAY"
  D host "HOST TAKE" "SHOULD WE BE SCARED?" 1 "MY VIEW" "WHAT SURPRISED ME MOST"
  R budget budget; R icecube icecube; R albedo albedo; R riseline riseline; R history history
fi
if [ "${1:-rm}" = rm ] || [ -z "$1" ]; then
  cd "$M/remotion"
  r() { [ -d "$O/$2" ] && [ -z "$FORCE" ] && return; rm -rf "$O/$2"; npx remotion render src/index.ts $1 "$O/$2" --sequence --image-format=png \
          --public-dir="$PWD/public" --browser-executable="$CH" --props="$3" --log=error; echo "$2"; }
  r TitleSlam title '{"top":"ALL THE ICE","bottom":"MELTS"}'
  r TitleSlam ending '{"top":"WOULD YOU","bottom":"STAY DRY?"}'
  r BigNumber n70 '{"to":70,"unit":" METRES","sub":"USGS · IF ALL GLACIERS AND ICE SHEETS MELTED","y":0.42,"decimals":0,"dial":false}'
  r Callout nasa93 '{"title":"NASA · SINCE 1993","sub":"+9 CM · RATE OF RISE HAS DOUBLED"}'
  r Callout ipcc '{"title":"IPCC · 2021","sub":"BY 2100: ABOUT 0.3 TO 1 METRE"}'
  r Callout denman '{"title":"DENMAN GLACIER · EAST ANTARCTICA","sub":"BEDROCK ~3.5 KM BELOW SEA LEVEL"}'
  r Stamp notlife '{"text":"NOT IN OUR LIFETIME","sub":"THOUSANDS OF YEARS"}'
fi
