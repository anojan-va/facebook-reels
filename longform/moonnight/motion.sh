#!/bin/bash
# Rebuild this video's motion layers into motion/: HyperFrames cards (MP4), Remotion alpha overlays (PNG sequences).
# Moon-night video: mission "decision" cards (lunar look, NASA orange), pause-and-pick countdown cards, telemetry readouts. FORCE=1 re-renders.
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
M=$HERE/../motion
O=$HERE/motion
mkdir -p "$O"
CH=$(ls -d /root/.cache/hyperframes/chrome/chrome-headless-shell/*/chrome-headless-shell-linux64/chrome-headless-shell | head -1)
if [ "${1:-hf}" = hf ] || [ -z "$1" ]; then
  cd "$M/hyperframes"
  R() { [ -f "$O/$2.mp4" ] && [ -z "$FORCE" ] && return; npx hyperframes render . -c $1.html -o "$O/$2.mp4" -q delivery --quiet ${3:+--variables "$3"} >/dev/null 2>&1; echo "$2"; }
  D() { R decision $1 "{\"n\":\"$2\",\"title\":\"$3\",\"day\":\"$4\",\"kicker\":\"${5:-DECISION}\",\"num\":\"$6\"}"; }
  P() { R pick $1 "{\"n\":\"$2\",\"a\":\"$3\",\"b\":\"$4\",\"c\":\"$5\"}"; }
  T() { R readout $1 "{\"cap\":\"$2\",\"big\":\"$3\",\"sub\":\"$4\",\"note\":\"$5\",\"lo\":\"$6\",\"hi\":\"$7\",\"val\":\"$8\",\"marks\":\"$9\",\"unit\":\"°C\"}"; }
  D d1 1 "THE DASH" "DAY 0 · SUNSET · T+00:04"
  D d2 2 "WHERE TO SPEND THE NIGHT" "DAY 0 · LAST LIGHT"
  D d3 3 "THE DUST" "DAY 2 · AT THE PIT"
  D d4 4 "THE STORM YOU CAN'T SEE" "DAY 6 · DEEP NIGHT"
  D d5 5 "MIDNIGHT" "DAY 7 · EARTHLIGHT"
  D d6 6 "SUNRISE" "DAY 14 · FIRST LIGHT"
  D d7 6 "MY TAKE" "DAY 14 · MISSION COMPLETE" "DAYS SURVIVED" "14"
  P p1 1 "AIRLOCK · NEW SUIT · 20 MIN" "HOLD YOUR BREATH AND RUN · 15 S" ""
  P p2 2 "STAY IN THE OPEN" "SOUTH POLE ICE CRATER" "THE LAVA-TUBE PIT"
  P p3 3 "BRUSH OFF · CLIMB IN" "SUIT STAYS OUTSIDE" ""
  P p4 4 "STAY IN THE ROVER" "DOWN INTO THE CAVE" ""
  P p5 5 "WALK BY EARTHLIGHT" "STAY PUT · SAVE BATTERY" ""
  P p6 6 "GO OUT NOW" "WAIT A FEW HOURS" ""
  T r_day "ONE DAY ON THE MOON" "≈ 29.5 EARTH DAYS" "ABOUT 14 DAYS OF LIGHT · 14 DAYS OF DARK" "NASA" "" "" "" ""
  T r_apollo "LONGEST TIME ANYONE HAS SPENT ON THE MOON" "≈ 75 HOURS" "APOLLO 17 · DECEMBER 1972 · ALL OF IT IN DAYLIGHT" "NASA APOLLO 17 MISSION REPORT" "" "" "" ""
  T r_vacuum "USEFUL CONSCIOUSNESS IN A VACUUM" "≈ 15 S" "JIM LEBLANC, HOUSTON 1966: ABOUT 14 SECONDS" "NASA JOHNSON SPACE CENTER" "" "" "" ""
  T r_night "THE GROUND AT NIGHT" "≈ −173 °C" "NO AIR TO HOLD THE HEAT" "NASA LRO DIVINER" "-250" "130" "-173" "-240:POLAR CRATER;-173:NIGHT;17:PIT SHADE;120:NOON"
  T r_pole "PERMANENTLY SHADOWED POLAR CRATERS" "≈ −240 °C" "COLDER THAN THE SURFACE OF PLUTO" "NASA LRO DIVINER" "-250" "130" "-240" "-240:POLAR CRATER;-173:NIGHT;17:PIT SHADE;120:NOON"
  T r_pit "SHADE INSIDE A LUNAR PIT" "≈ 17 °C" "ALL DAY · ALL NIGHT" "HORVATH ET AL. · GEOPHYSICAL RESEARCH LETTERS 2022" "-250" "130" "17" "-240:POLAR CRATER;-173:NIGHT;17:PIT SHADE;120:NOON"
  T r_dose "RADIATION ON THE SURFACE · A QUIET DAY" "≈ 200×" "THE DOSE WE GET ON THE GROUND ON EARTH" "CHANG'E 4 · ZHANG ET AL. · SCIENCE ADVANCES 2020" "" "" "" ""
  T r_noon "BY LUNAR NOON" "> 100 °C" "FROM −173 °C AT NIGHT" "NASA LRO DIVINER" "-250" "130" "120" "-240:POLAR CRATER;-173:NIGHT;17:PIT SHADE;120:NOON"
fi
if [ "${1:-rm}" = rm ] || [ -z "$1" ]; then
  cd "$M/remotion"
  r() { [ -d "$O/$2" ] && [ -z "$FORCE" ] && return; rm -rf "$O/$2"; npx remotion render src/index.ts $1 "$O/$2" --sequence --image-format=png \
          --public-dir="$PWD/public" --browser-executable="$CH" --props="$3" --log=error; echo "$2"; }
  OR='"color":"#ff8c28"'
  r TitleSlam title "{\"top\":\"ONE NIGHT\",\"bottom\":\"ALONE ON THE MOON\",$OR}"
  r TitleSlam ending "{\"top\":\"HOW MANY\",\"bottom\":\"DID YOU GET RIGHT?\",$OR}"
  r Stamp dead "{\"text\":\"DIDN'T MAKE IT\",\"sub\":\"OPTION B\"}"
  r Stamp alive1 '{"text":"ALIVE","sub":"OPTION A","color":"#3ddc84"}'
  r Stamp alive2 '{"text":"ALIVE","sub":"OPTION C","color":"#3ddc84"}'
  r Stamp alive3 '{"text":"ALIVE","sub":"OPTION B","color":"#3ddc84"}'
  r Stamp alive4 '{"text":"ALIVE","sub":"OPTION B","color":"#3ddc84"}'
  r Stamp alive6 '{"text":"ALIVE","sub":"OPTION A","color":"#3ddc84"}'
  r Stamp free5 '{"text":"FREE PASS","sub":"NO WRONG ANSWER","color":"#3ddc84"}'
  r Callout leblanc "{\"title\":\"NASA · HOUSTON · 1966\",\"sub\":\"SUIT TEST IN A VACUUM CHAMBER\",$OR}"
  r Callout lro "{\"title\":\"NASA LUNAR RECONNAISSANCE ORBITER\",\"sub\":\"DIVINER THERMAL MAPS\",$OR}"
  r Callout horvath "{\"title\":\"GEOPHYSICAL RESEARCH LETTERS · 2022\",\"sub\":\"MARE TRANQUILLITATIS PIT\",$OR}"
  r Callout carrer "{\"title\":\"NATURE ASTRONOMY · 2024\",\"sub\":\"RADAR: A CAVE OPENS FROM THE PIT\",$OR}"
  r Callout schmitt "{\"title\":\"APOLLO 17 · HARRISON SCHMITT\",\"sub\":\"LUNAR HAY FEVER\",$OR}"
  r Callout aug72 "{\"title\":\"AUGUST 1972\",\"sub\":\"ONE OF THE BIGGEST SOLAR STORMS OF THE SPACE AGE\",$OR}"
  r Callout seismo "{\"title\":\"APOLLO PASSIVE SEISMIC EXPERIMENT\",\"sub\":\"SHALLOW MOONQUAKES\",$OR}"
  r Callout surveyor "{\"title\":\"NASA SURVEYOR LANDERS · 1960s\",\"sub\":\"A GLOW ON THE HORIZON\",$OR}"
  r Callout suitport "{\"title\":\"NASA SPACE EXPLORATION VEHICLE\",\"sub\":\"SUITPORT: ENTER THROUGH THE BACK\",$OR}"
fi
