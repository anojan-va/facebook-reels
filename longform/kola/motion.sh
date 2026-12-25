#!/bin/bash
# Rebuild this video's motion layers into motion/: HyperFrames cards (MP4), Remotion alpha overlays (PNG sequences).
# Kola video: core-sample "exhibit" chapter cards, true-scale Earth cross-sections, rock stat cards, depth-by-year chart,
# myth fact-check card (ember look). FORCE=1 re-renders.
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
M=$HERE/../motion
O=$HERE/motion
mkdir -p "$O"
CH=$(ls -d /root/.cache/hyperframes/chrome/chrome-headless-shell/*/chrome-headless-shell-linux64/chrome-headless-shell | head -1)
if [ "${1:-hf}" = hf ] || [ -z "$1" ]; then
  cd "$M/hyperframes"
  R() { [ -f "$O/$2.mp4" ] && [ -z "$FORCE" ] && return; npx hyperframes render . -c $1.html -o "$O/$2.mp4" -q delivery --quiet ${3:+--variables "$3"} >/dev/null 2>&1; echo "$2"; }
  X() { R exhibit $1 "{\"n\":\"$2\",\"title\":\"$3\",\"depth\":\"$4\",\"kicker\":\"$5\",\"rock\":\"$6\"}"; }
  S() { R rockstat $1 "{\"cap\":\"$2\",\"big\":\"$3\",\"sub\":\"$4\",\"note\":\"$5\",\"a\":\"$6\",\"b\":\"$7\"}"; }
  X x_case  ""  "WHY DIG AT ALL?"            "0 KM"       "THE CASE"   "#9a8a7a"
  X x_hole  "1" "THE HOLE ITSELF"            "23 CM WIDE" "EXHIBIT"    "#8d8f93"
  X x_rock  "2" "THE ROCK THAT WASN'T THERE" "≈ 7 KM"     "EXHIBIT"    "#7d7068"
  X x_heat  "3" "THE HEAT"                   "≈ 180 °C"   "EXHIBIT"    "#8a5a44"
  X x_flow  "4" "ROCK THAT FLOWS"            "12 KM"      "EXHIBIT"    "#6e4a3c"
  X x_myth  ""  "THE WELL TO HELL"           "14.4 KM?"   "A DETOUR"   "#5a2a22"
  X x_scale ""  "HOW FAR DID THEY GET?"      "12.3 KM"    "THE SCALE"  "#8a7a6e"
  X x_still ""  "WHO'S STILL TRYING"         "10.9 KM"    "THE RACE"   "#a08060"
  X x_verdict "" "MY VERDICT"                "6,371 KM"   "CASE CLOSED" "#b0703c"
  X x_cores "" "KILOMETRES OF CORES"         "SG-3"       "THE EVIDENCE" "#8e8277"
  R earthcut e_layers '{"stage":"layers","title":"THE MAP · DRAWN FROM EARTHQUAKE ECHOES"}'
  R earthcut e_kola '{"stage":"kola","title":"THE TOP 50 KM OF CONTINENTAL CRUST · TRUE SCALE"}'
  R earthcut e_apple '{"stage":"apple","title":"IF THE EARTH WERE AN APPLE"}'
  R race race '{"title":"KOLA SG-3 · DEPTH BY YEAR"}'
  R factcheck myth '{"claim":"\"SCREAMS RECORDED IN A CAVERN UNDER KOLA\"","verdict":"MYTH","truth":"THE AUDIO: SOUND EFFECTS FROM A 1972 HORROR FILM"}'
  S s_coin   "DROP A COIN DOWN THE HOLE" "≈ 50 S" "OF FREE FALL BEFORE IT HITS THE BOTTOM" "12,262 M · IGNORING AIR AND THE WALLS" "" ""
  S s_mohole "PROJECT MOHOLE · 1961" "< 200 M" "INTO THE SEA-FLOOR ROCK OFF MEXICO · CANCELLED 1966" "US NATIONAL SCIENCE FOUNDATION" "" ""
  S s_target "SOVIET TARGET · MAY 1970" "15 KM" "KOLA PENINSULA · SG-3" "" "" ""
  S s_trip   "ONE ROUND TRIP TO CHANGE A WORN BIT" "MOST OF A DAY" "FROM THE DEEPEST PART OF THE HOLE" "" "" ""
  S s_heat   "ROCK TEMPERATURE AT THE BOTTOM" "≈ 180 °C" "" "KOZLOVSKY · THE SUPERDEEP WELL OF THE KOLA PENINSULA" "EXPECTED:≈ 100 °C:100" "MEASURED:≈ 180 °C:180"
  S s_deep   "KOLA SG-3 · 1989" "12,262 M" "STILL THE DEEPEST POINT EVER DRILLED" "" "" ""
  S s_radius "SURFACE TO CENTRE" "6,371 KM" "KOLA: ≈ 0.2 % OF THE WAY" "" "" ""
  S s_centre "THE INNER CORE" "≈ 5,200 °C" "≈ 3.6 MILLION × THE AIR PRESSURE AT SEA LEVEL" "" "" ""
  S s_tunnel "A TUNNEL THROUGH THE EARTH" "≈ 40 MIN" "TOP SPEED ≈ 8 KM/S AT THE CENTRE" "IGNORING HEAT AND AIR" "" ""
  S s_ktb    "KTB · BAVARIA · 1994" "9,101 M" "≈ 260 °C AT THE BOTTOM" "GERMAN CONTINENTAL DEEP DRILLING PROGRAM" "" ""
  S s_china  "SHENDITAKE 1 · 2025" "10,910 M" "" "CNPC · WELL MANAGER WANG CHUNSHENG" "FIRST 10,000 M:270 DAYS:270" "LAST 900 M:300+ DAYS:300"
fi
if [ "${1:-rm}" = rm ] || [ -z "$1" ]; then
  cd "$M/remotion"
  r() { [ -d "$O/$2" ] && [ -z "$FORCE" ] && return; rm -rf "$O/$2"; npx remotion render src/index.ts $1 "$O/$2" --sequence --image-format=png \
          --public-dir="$PWD/public" --browser-executable="$CH" --props="$3" --log=error; echo "$2"; }
  AM='"color":"#ffb23e"'
  r TitleSlam title "{\"top\":\"12 KM DOWN\",\"bottom\":\"WHAT STOPPED THEM?\",$AM}"
  r TitleSlam ending "{\"top\":\"KEEP DRILLING\",\"bottom\":\"OR WELD IT SHUT?\",$AM}"
  r Callout c_kola "{\"title\":\"KOLA PENINSULA · RUSSIA\",\"sub\":\"69° N · NEAR THE NORWEGIAN BORDER\",$AM}"
  r Callout c_tbn "{\"title\":\"1989 · RADIO AND TABLOIDS\",\"sub\":\"THE 'WELL TO HELL' STORY SPREADS\",$AM}"
  r Callout c_cnpc "{\"title\":\"CNPC · FEBRUARY 2025\",\"sub\":\"SHENDITAKE 1 · TAKLIMAKAN DESERT\",$AM}"
  r Callout c_chikyu "{\"title\":\"JAMSTEC · CHIKYU\",\"sub\":\"DRILLING SHIP · LONG-TERM GOAL: THE MANTLE\",$AM}"
fi
