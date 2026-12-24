#!/bin/bash
# Rebuild this video's motion layers into motion/: HyperFrames cards (MP4), Remotion alpha overlays (PNG sequences).
# Lightning video: stopwatch chapter cards (one bolt, slowed down), oscilloscope stat cards, flash-to-bang card. FORCE=1 re-renders.
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
M=$HERE/../motion
O=$HERE/motion
mkdir -p "$O"
CH=$(ls -d /root/.cache/hyperframes/chrome/chrome-headless-shell/*/chrome-headless-shell-linux64/chrome-headless-shell | head -1)
if [ "${1:-hf}" = hf ] || [ -z "$1" ]; then
  cd "$M/hyperframes"
  R() { [ -f "$O/$2.mp4" ] && [ -z "$FORCE" ] && return; npx hyperframes render . -c $1.html -o "$O/$2.mp4" -q delivery --quiet ${3:+--variables "$3"} >/dev/null 2>&1; echo "$2"; }
  T() { R stopwatch $1 "{\"kicker\":\"THE CLOCK\",\"title\":\"$2\",\"t\":\"$3\",\"from\":\"$4\",\"to\":\"$5\"}"; }
  N() { R scope $1 "{\"cap\":\"$2\",\"big\":\"$3\",\"sub\":\"$4\",\"note\":\"$5\",\"wave\":\"$6\"}"; }
  T c_battery "BUILDING THE BATTERY" "T − 20 MIN" "" ""
  T c_leader "THE LEADER" "" "0.000" "0.000"
  T c_ground "THE GROUND REACHES UP" "" "0.000" "0.020"
  T c_stroke "THE RETURN STROKE" "" "0.020" "0.021"
  T c_again "AGAIN. AND AGAIN." "" "0.021" "0.060"
  T c_sound "THE SOUND" "" "0.060" "0.300"
  T c_after "WHAT IT LEAVES BEHIND" "AFTER THE FLASH" "" ""
  T c_above "ABOVE THE STORM" "50–90 KM UP" "" ""
  T c_ball "THE ONE NOBODY COULD CATCH" "BALL LIGHTNING" "" ""
  T c_back "BACK ON THE FIELD" "" "0.300" "0.333"
  N flashes "AROUND THE WORLD" "~45" "LIGHTNING FLASHES EVERY SECOND" "NASA LIGHTNING IMAGING SENSOR DATA" "pulses"
  N cloudv "INSIDE THE STORM CLOUD" "100,000,000+ V" "HUNDREDS OF MILLIONS OF VOLTS, TOP TO BOTTOM" "" "heat"
  N volts "TO PUSH A SPARK THROUGH ONE METRE OF DRY AIR" "~3,000,000 V" "AND THE CLOUD IS 3 KM UP" "" "spike"
  N leader "THE STEPPED LEADER" "~50 M" "JUMP · PAUSE (~50 MILLIONTHS OF A SECOND) · JUMP" "RAKOV & UMAN · LIGHTNING: PHYSICS AND EFFECTS" "steps"
  N speed "THE RETURN STROKE" "~100,000 KM/S" "UP TO A THIRD OF THE SPEED OF LIGHT" "" "spike"
  N amps "A TYPICAL STROKE" "~30,000 A" "SOME CARRY TEN TIMES THAT" "" "spike"
  N temp "THE CHANNEL · AS WIDE AS YOUR THUMB" "~30,000 °C" "ABOUT 5× HOTTER THAN THE SURFACE OF THE SUN" "" "heat"
  N strokes "AN AVERAGE BOLT" "3–4 STROKES" "A FEW HUNDREDTHS OF A SECOND APART" "THE WHOLE FLASH: UNDER HALF A SECOND" "strokes"
  N survive "PEOPLE STRUCK BY LIGHTNING" "9 IN 10" "SURVIVE" "NOAA NATIONAL WEATHER SERVICE" "heart"
  N sullivan "ROY SULLIVAN · PARK RANGER, VIRGINIA" "7 STRIKES" "1942 – 1977 · SURVIVED ALL SEVEN" "GUINNESS WORLD RECORDS" "pulses"
  N sprite "RED SPRITES" "50–90 KM" "ABOVE THE STORM · GONE IN THOUSANDTHS OF A SECOND" "FIRST FILMED IN 1989" "spike"
  N ball "BALL LIGHTNING · TIBETAN PLATEAU, 2012" "~1.6 S" "SILICON · IRON · CALCIUM" "CEN, YUAN & XUE · PHYSICAL REVIEW LETTERS 2014" "heat"
  R flashbang flashbang '{"secs":"6","title":"FLASH TO BANG"}'
fi
if [ "${1:-rm}" = rm ] || [ -z "$1" ]; then
  cd "$M/remotion"
  r() { [ -d "$O/$2" ] && [ -z "$FORCE" ] && return; rm -rf "$O/$2"; npx remotion render src/index.ts $1 "$O/$2" --sequence --image-format=png \
          --public-dir="$PWD/public" --browser-executable="$CH" --props="$3" --log=error; echo "$2"; }
  r TitleSlam title '{"top":"ONE BOLT","bottom":"SLOWED DOWN"}'
  r TitleSlam ending '{"top":"HOW CLOSE","bottom":"HAVE YOU BEEN?"}'
  r Callout minnesota '{"title":"UNIVERSITY OF MINNESOTA · 1989","sub":"FIRST SPRITE CAUGHT ON CAMERA"}'
  r Callout compton '{"title":"COMPTON GAMMA RAY OBSERVATORY · 1994","sub":"GAMMA-RAY FLASHES FROM THUNDERSTORMS"}'
  r Callout fermi '{"title":"NASA FERMI · 2011","sub":"ANTIMATTER BEAMS FROM THUNDERSTORMS"}'
  r Callout nws '{"title":"NOAA · NATIONAL WEATHER SERVICE","sub":"WHEN THUNDER ROARS, GO INDOORS"}'
fi
