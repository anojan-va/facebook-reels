#!/bin/bash
# Rebuild this video's motion layers into motion/: HyperFrames cards (MP4), Remotion alpha overlays (PNG sequences).
# Ocean video: sonar chapter cards, abyssnum stat cards, true-scale depth column. FORCE=1 re-renders.
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
M=$HERE/../motion
O=$HERE/motion
mkdir -p "$O"
CH=$(ls -d /root/.cache/hyperframes/chrome/chrome-headless-shell/*/chrome-headless-shell-linux64/chrome-headless-shell | head -1)
if [ "${1:-hf}" = hf ] || [ -z "$1" ]; then
  cd "$M/hyperframes"
  R() { [ -f "$O/$2.mp4" ] && [ -z "$FORCE" ] && return; npx hyperframes render . -c $1.html -o "$O/$2.mp4" -q delivery --quiet ${3:+--variables "$3"} >/dev/null 2>&1; echo "$2"; }
  S() { R sonar $1 "{\"kicker\":\"$2\",\"title\":\"$3\",\"depth\":\"$4\"}"; }
  N() { R abyssnum $1 "{\"cap\":\"$2\",\"big\":\"$3\",\"sub\":\"$4\",\"big2\":\"$5\",\"sub2\":\"$6\",\"note\":\"$7\"}"; }
  D() { R depth $1 "{\"title\":\"$2\",\"show\":\"$3\",\"note\":\"$4\"}"; }
  S c_size "BEFORE WE DIVE" "HOW BIG IS THIS PLACE?" "0 M"
  S c_v1 "VISITOR 1 OF 3" "THE MEN IN THE STEEL BALL" "10,900 M"
  S c_city "GALÁPAGOS RIFT · 1977" "THE CITY IN THE DARK" "~2,500 M"
  S c_v2 "VISITOR 2 OF 3" "THE WHALE" "~2,900 M"
  S c_limit "IS THERE A LIMIT?" "HOW DEEP CAN LIFE GO?" "8,336 M"
  S c_v3 "VISITOR 3 OF 3" "THE BAG" "10,898 M"
  S c_map "STILL UNKNOWN" "THE MAP WE DON'T HAVE" "~25% MAPPED"
  S c_host "MY TAKE" "WOULD I GO?" "SURFACE"
  D d_everest "HOW DEEP IS IT?" "everest,light,deep" "DRAWN TO SCALE"
  D d_life "WHO GOT HOW FAR?" "light,vent,fish,bag,deep" "DRAWN TO SCALE"
  N pressure "PRESSURE AT THE BOTTOM" "1,000×" "MORE THAN WHAT YOU FEEL NOW" "" "" "≈ A SMALL CAR ON EVERY SQUARE CENTIMETRE"
  N trip "TRIESTE · 23 JANUARY 1960" "~5 HRS" "SINKING" "20 MIN" "AT THE BOTTOM" "THEN MORE THAN 3 HOURS BACK UP"
  N moon "1960 – 2012" "12" "PEOPLE ON THE MOON" "2" "AT THE BOTTOM OF THE TRENCH" "52 YEARS BEFORE ANYONE WENT BACK"
  N snail "DEEPEST FISH EVER FILMED" "8,336 M" "SNAILFISH · 2022" "~8,200 M" "LIMIT FOR ANY FISH" "IZU–OGASAWARA TRENCH, SOUTH OF JAPAN"
  N amph "AMPHIPODS FROM 6 DEEP TRENCHES" "72%" "HAD PLASTIC OR FIBRES INSIDE" "" "" "JAMIESON ET AL. · ROYAL SOCIETY OPEN SCIENCE 2019"
  N bag "DEEPEST PLASTIC EVER RECORDED" "10,898 M" "ONE PLASTIC BAG · 1998" "~40 YRS" "AFTER THE FIRST PEOPLE" "CHIBA ET AL. · MARINE POLICY 2018"
  N mapped "SEAFLOOR MAPPED IN DETAIL" "~25%" "WITH MODERN SONAR" "~75%" "STILL BLANK" "SEABED 2030 PROJECT"
fi
if [ "${1:-rm}" = rm ] || [ -z "$1" ]; then
  cd "$M/remotion"
  r() { [ -d "$O/$2" ] && [ -z "$FORCE" ] && return; rm -rf "$O/$2"; npx remotion render src/index.ts $1 "$O/$2" --sequence --image-format=png \
          --public-dir="$PWD/public" --browser-executable="$CH" --props="$3" --log=error; echo "$2"; }
  r TitleSlam title '{"top":"THE BOTTOM","bottom":"OF THE OCEAN"}'
  r TitleSlam ending '{"top":"WHAT WOULD","bottom":"YOU SEND DOWN?"}'
  r Callout trieste '{"title":"TRIESTE · 23 JANUARY 1960","sub":"PICCARD & WALSH · CHALLENGER DEEP"}'
  r Callout cameron '{"title":"DEEPSEA CHALLENGER · 2012","sub":"JAMES CAMERON · SOLO DIVE"}'
  r Callout alvin '{"title":"ALVIN · GALÁPAGOS RIFT · 1977","sub":"FIRST HYDROTHERMAL VENTS SEEN"}'
  r Callout mbari '{"title":"MONTEREY CANYON · 2002","sub":"OSEDAX · THE BONE DEVOURER"}'
  r Callout jamieson '{"title":"ALAN JAMIESON · 2022","sub":"DEEPEST FISH EVER FILMED"}'
  r Callout chiba '{"title":"CHIBA ET AL. · 2018","sub":"DEEP-SEA DEBRIS DATABASE"}'
fi
