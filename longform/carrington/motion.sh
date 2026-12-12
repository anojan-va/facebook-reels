#!/bin/bash
# Rebuild this video's motion layers into motion/: HyperFrames cards (MP4), Remotion alpha overlays (PNG sequences).
# The aurora map (motion/aurmap.mp4) comes from maps/aurmap.py (real elevation data). FORCE=1 re-renders.
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
M=$HERE/../motion
O=$HERE/motion
mkdir -p "$O"
CH=$(ls -d /root/.cache/hyperframes/chrome/chrome-headless-shell/*/chrome-headless-shell-linux64/chrome-headless-shell | head -1)
if [ "${1:-hf}" = hf ] || [ -z "$1" ]; then
  cd "$M/hyperframes"
  R() { [ -f "$O/$2.mp4" ] && [ -z "$FORCE" ] && return; npx hyperframes render . -c $1.html -o "$O/$2.mp4" -q delivery --quiet ${3:+--variables "$3"} >/dev/null 2>&1; echo "$2"; }
  T() { R telegram $1 "{\"num\":\"$2\",\"date\":\"$3\",\"title\":\"$4\",\"note\":\"$5\"}"; }
  B() { R bignum $1 "{\"cap\":\"$2\",\"big\":\"$3\",\"sub\":\"$4\",\"big2\":\"$5\",\"sub2\":\"$6\",\"note\":\"$7\"}"; }
  T tg1 "PART ONE" "1 SEPT 1859" "THE FLASH" "REDHILL · SURREY · ENGLAND"
  T tg2 "PART TWO" "2 SEPT 1859" "THE NIGHT THE SKY CAUGHT FIRE" "TELEGRAPH LINES · WORLDWIDE"
  T tg3 "PART THREE" "1921 – 2024" "IT HAPPENED AGAIN" "QUEBEC · STARLINK · MAY 2024"
  T tg4 "PART FOUR" "TOMORROW?" "IF IT HIT US TODAY" "A WORLD THAT RUNS ON ELECTRICITY"
  T tg5 "PART FIVE" "23 JULY 2012" "THE NEAR MISS" "NASA · STEREO-A"
  T tghost "HOST TAKE" "TODAY" "SHOULD WE BE WORRIED?" "MY HONEST ANSWER"
  B odds "CHANCE OF A CARRINGTON-SIZED STORM" "~12%" "PER DECADE · RILEY, 2012" "" "" "OTHER ESTIMATES ARE LOWER"
  B cost "WORST CASE FOR THE U.S. · NATIONAL ACADEMY OF SCIENCES, 2008" "\$1–2 TRILLION" "IN THE FIRST YEAR" "4–10 YEARS" "TO FULLY RECOVER" "OTHER STUDIES ARE MORE OPTIMISTIC"
  B quebec "QUEBEC · 13 MARCH 1989" "90 SEC" "FOR THE GRID TO COLLAPSE" "~6 MILLION" "WITHOUT POWER · ~9 HOURS" "A MUCH WEAKER STORM THAN 1859"
  B starlink "FEBRUARY 2022 · A MINOR STORM" "49" "STARLINK SATELLITES LAUNCHED" "38" "DRAGGED DOWN AFTER THE STORM" "THEY BURNED UP ON RE-ENTRY"
  R bars storm '{"title":"STORM STRENGTH · DST INDEX (ESTIMATES)","items":"1859 CARRINGTON*|1.0|−850 TO −1,050 NT;1921 RAILROAD|0.86|~ −907 NT;1989 QUEBEC|0.56|−589 NT;MAY 2024|0.39|−412 NT","note":"LOVE ET AL. 2019 · WORLD DATA CENTER KYOTO"}'
  R transit transit; R l1 l1
  for i in 0 1 2 3 4 5 6; do R eras eras$i "{\"hi\":\"$i\"}"; done
fi
if [ "${1:-rm}" = rm ] || [ -z "$1" ]; then
  cd "$M/remotion"
  r() { [ -d "$O/$2" ] && [ -z "$FORCE" ] && return; rm -rf "$O/$2"; npx remotion render src/index.ts $1 "$O/$2" --sequence --image-format=png \
          --public-dir="$PWD/public" --browser-executable="$CH" --props="$3" --log=error; echo "$2"; }
  r TitleSlam title '{"top":"THE DAY THE SUN","bottom":"ATTACKED EARTH"}'
  r TitleSlam ending '{"top":"DID YOU SEE","bottom":"THE LIGHTS?"}'
  r Callout carrington '{"title":"RICHARD CARRINGTON · 1 SEPTEMBER 1859","sub":"THE FIRST SOLAR FLARE EVER RECORDED"}'
  r Callout quote '{"title":"CARRINGTON, 1859","sub":"\"ALREADY MUCH CHANGED AND ENFEEBLED\""}'
  r Callout kew '{"title":"KEW OBSERVATORY · LONDON","sub":"THE MAGNETIC NEEDLES TWITCHED"}'
  r Callout baker '{"title":"DANIEL BAKER · UNIVERSITY OF COLORADO","sub":"\"AT LEAST AS STRONG AS THE CARRINGTON EVENT\""}'
  r Stamp missed '{"text":"MISSED","sub":"BY ABOUT ONE WEEK"}'
  r Callout brewster '{"title":"BREWSTER, NEW YORK · MAY 1921","sub":"A TELEGRAPH FIRE BURNED THE STATION DOWN"}'
fi
