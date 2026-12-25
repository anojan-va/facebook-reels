#!/bin/bash
# Rebuild this video's motion layers into motion/: HyperFrames cards (MP4), Remotion alpha overlays (PNG sequences).
# Animals video (arena look): fighter profile cards with drawn silhouettes, VS match-up cards, the bracket after each
# round, scoreboard stat cards. FORCE=1 re-renders.
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
M=$HERE/../motion
O=$HERE/motion
mkdir -p "$O"
CH=$(ls -d /root/.cache/hyperframes/chrome/chrome-headless-shell/*/chrome-headless-shell-linux64/chrome-headless-shell | head -1)
if [ "${1:-hf}" = hf ] || [ -z "$1" ]; then
  cd "$M/hyperframes"
  R() { [ -f "$O/$2.mp4" ] && [ -z "$FORCE" ] && return; npx hyperframes render . -c $1.html -o "$O/$2.mp4" -q delivery --quiet ${3:+--variables "$3"} >/dev/null 2>&1; echo "$2"; }
  F() { R fighter $1 "{\"who\":\"$2\",\"name\":\"$3\",\"tag\":\"$4\",\"stats\":\"$5\",\"seed\":\"$6\"}"; }
  X() { R matchup $1 "{\"round\":\"$2\",\"a\":\"$3\",\"b\":\"$4\",\"an\":\"$5\",\"bn\":\"$6\",\"arena\":\"$7\"}"; }
  S() { R scoreboard $1 "{\"cap\":\"$2\",\"big\":\"$3\",\"sub\":\"$4\",\"note\":\"$5\",\"a\":\"$6\",\"b\":\"$7\",\"c\":\"$8\"}"; }
  R bracket b_draw '{"stage":"0","title":"THE DRAW"}'
  R bracket b_semi1 '{"stage":"1","title":"AFTER SEMI-FINAL 1"}'
  R bracket b_semi2 '{"stage":"2","title":"THE FINAL IS SET"}'
  R bracket b_final '{"stage":"3","title":"CHAMPION OF THE END OF THE WORLD"}'
  F f_roach  cockroach  "THE COCKROACH"      "300 MILLION YEARS OLD · THE INTERNET'S PICK" "RADIATION:45;COLD:25;HUNGER:70;NEEDS HUMANS:90" "CONTENDER 1"
  F f_tardi  tardigrade "THE TARDIGRADE"     "SMALLER THAN A GRAIN OF SALT"               "RADIATION:98;COLD:96;VACUUM:90;HEAT (ACTIVE):30" "CONTENDER 2"
  F f_mole   molerat    "THE NAKED MOLE-RAT" "18 MINUTES WITHOUT OXYGEN"                  "LOW OXYGEN:95;CANCER:95;LIFESPAN:90;COLD:20" "CONTENDER 3"
  F f_mic    microbe    "THE DEEP MICROBES"  "KILOMETRES DOWN, IN SOLID ROCK"             "NO SUNLIGHT:100;NO FOOD FROM ABOVE:100;PATIENCE:100;SPEED:5" "CONTENDER 4"
  X x_semi1 "SEMI-FINAL 1" cockroach tardigrade "COCKROACH" "TARDIGRADE" "NUCLEAR WAR"
  X x_semi2 "SEMI-FINAL 2" molerat microbe "MOLE-RAT" "MICROBES" "GIANT ASTEROID"
  X x_final "THE FINAL" tardigrade microbe "TARDIGRADE" "MICROBES" "THE SUN BOILS THE OCEANS"
  S s_rads   "A RADIATION DOSE THAT KILLS" "≈ 10 GRAYS" "" "FOR A HUMAN" "HUMAN:≈ 10 GY:10" "COCKROACH (SOME SURVIVED):≈ 100 GY:100" "TARDIGRADE:≈ 5,000 GY:5000"
  S s_moss   "TARDIGRADES IN A FROZEN MOSS SAMPLE" "30+ YEARS" "THEN THEY WOKE UP AND LAID EGGS" "TSUJIMOTO ET AL. · CRYOBIOLOGY 2016" "" "" ""
  S s_chix   "66 MILLION YEARS AGO" "~75 %" "OF ALL SPECIES WIPED OUT" "CHICXULUB IMPACT · ~10 KM ASTEROID" "" "" ""
  S s_mine   "MPONENG GOLD MINE · SOUTH AFRICA" "2.8 KM DOWN" "A WHOLE ECOSYSTEM POWERED BY RADIOACTIVE ROCK" "CHIVIAN ET AL. · SCIENCE 2008" "" "" ""
  S s_hot    "ACTIVE TARDIGRADES IN WARM WATER" "≈ 37 °C" "HALF DEAD AFTER A DAY" "NEVES ET AL. · SCIENTIFIC REPORTS 2020" "" "" ""
  S s_sun    "THE SUN GETS BRIGHTER" "+1 %" "EVERY ~100 MILLION YEARS" "OCEANS START BOILING AWAY IN ~1 BILLION YEARS" "" "" ""
  S s_revive "SEA-FLOOR MUD MICROBES" "100 MILLION YEARS" "BURIED, THEN FED, AND THEY WOKE UP" "MORONO ET AL. · NATURE COMMUNICATIONS 2020" "" "" ""
fi
if [ "${1:-rm}" = rm ] || [ -z "$1" ]; then
  cd "$M/remotion"
  r() { [ -d "$O/$2" ] && [ -z "$FORCE" ] && return; rm -rf "$O/$2"; npx remotion render src/index.ts $1 "$O/$2" --sequence --image-format=png \
          --public-dir="$PWD/public" --browser-executable="$CH" --props="$3" --log=error; echo "$2"; }
  NG='"color":"#50ff8c"'
  r TitleSlam title "{\"top\":\"4 CONTENDERS\",\"bottom\":\"1 PLANET LEFT\",$NG}"
  r TitleSlam ending "{\"top\":\"WHO WERE YOU\",\"bottom\":\"ROOTING FOR?\",$NG}"
  r Stamp ko_roach '{"text":"KNOCKED OUT","sub":"THE COCKROACH","color":"#ff3d8b"}'
  r Stamp ko_mole '{"text":"KNOCKED OUT","sub":"THE NAKED MOLE-RAT","color":"#ff3d8b"}'
  r Stamp ko_tardi '{"text":"RUNNER-UP","sub":"THE TARDIGRADE","color":"#ff3d8b"}'
  r Stamp win_mic '{"text":"CHAMPION","sub":"THE DEEP MICROBES","color":"#50ff8c"}'
  r Callout c_oxford "{\"title\":\"OXFORD & HARVARD · 2017\",\"sub\":\"SLOAN, BATISTA & LOEB · SCIENTIFIC REPORTS\",$NG}"
  r Callout c_dart "{\"title\":\"NASA DART · 26 SEPTEMBER 2022\",\"sub\":\"A SPACECRAFT KNOCKED AN ASTEROID OFF COURSE\",$NG}"
  r Callout c_space "{\"title\":\"FOTON-M3 · 2007\",\"sub\":\"TARDIGRADES SURVIVED 12 DAYS IN OPEN SPACE\",$NG}"
fi
