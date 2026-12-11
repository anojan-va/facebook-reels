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
  R() { [ -f "$O/$2.mp4" ] && [ -z "$FORCE" ] && return; npx hyperframes render . -c $1.html -o "$O/$2.mp4" -q delivery --quiet ${3:+--variables "$3"} >/dev/null 2>&1; echo "$2"; }
  K() { R rankcard r$1 "{\"rank\":\"$1\",\"name\":\"$2\",\"nick\":\"$3\",\"dist\":\"$4\",\"c1\":\"$5\",\"c2\":\"$6\",\"lit\":\"$1\"}"; }
  D() { R dossier d$1 "{\"name\":\"$2\",\"stats\":\"$3\",\"c1\":\"$4\",\"c2\":\"$5\"}"; }
  K 10 "KEPLER-16b" "THE PLANET WITH TWO SUNS" "~245 LIGHT-YEARS AWAY" "#e8c48e" "#7a4a24"
  K 9 "TrES-2b" "BLACKER THAN COAL" "~750 LIGHT-YEARS AWAY" "#5a1c16" "#070404"
  K 8 "LTT 9779b" "THE MIRROR PLANET" "~260 LIGHT-YEARS AWAY" "#f4f6ff" "#7a8398"
  K 7 "WASP-193b" "THE COTTON CANDY PLANET" "~1,200 LIGHT-YEARS AWAY" "#ffe3f0" "#b98aa8"
  K 6 "WASP-12b" "BEING EATEN BY ITS STAR" "~1,400 LIGHT-YEARS AWAY" "#ffcf9a" "#c2541c"
  K 5 "GLIESE 436b" "THE PLANET WITH A COMET TAIL" "~30 LIGHT-YEARS AWAY" "#9ad8ff" "#2a5a9a"
  K 4 "HD 189733b" "THE BEAUTIFUL BLUE KILLER" "~64 LIGHT-YEARS AWAY" "#7ab4ff" "#0b2a8a"
  K 3 "WASP-76b" "IT RAINS IRON" "~640 LIGHT-YEARS AWAY" "#ffd27a" "#5a1a08"
  K 2 "PSR B1257+12" "THE ZOMBIE PLANETS" "~2,300 LIGHT-YEARS AWAY" "#b8c4d8" "#262b3a"
  K 1 "55 CANCRI e" "THE PLANET OF LAVA" "~41 LIGHT-YEARS AWAY" "#ffb347" "#8a1a04"
  R rankcard host '{"rank":"MY PICK","name":"HOST TAKE","nick":"WHICH ONE WOULD I VISIT?","dist":"MY HONEST ANSWER","c1":"#d6b8ff","c2":"#3a1a6a","lit":"0"}'
  D 10 "KEPLER-16b" "DISTANCE=~245 LIGHT-YEARS;ONE YEAR=229 DAYS;SIZE=ABOUT SATURN;DISCOVERED=2011 · KEPLER" "#e8c48e" "#7a4a24"
  D 9 "TrES-2b" "DISTANCE=~750 LIGHT-YEARS;SIZE=ABOUT JUPITER;REFLECTS=LESS THAN 1% OF LIGHT;TEMPERATURE=1,000+ °C" "#5a1c16" "#070404"
  D 8 "LTT 9779b" "SIZE=ABOUT NEPTUNE;ONE YEAR=19 HOURS;DAY SIDE=~2,000 °C;REFLECTS=ABOUT 75% OF LIGHT" "#f4f6ff" "#7a8398"
  D 7 "WASP-193b" "WIDTH=~1.5 × JUPITER;MASS=~0.14 × JUPITER;DENSITY=LIKE COTTON CANDY;PUBLISHED=2024" "#ffe3f0" "#b98aa8"
  D 6 "WASP-12b" "ONE YEAR=~26 HOURS;TEMPERATURE=2,000+ °C;SHAPE=STRETCHED LIKE AN EGG;FATE=SWALLOWED BY ITS STAR" "#ffcf9a" "#c2541c"
  D 5 "GLIESE 436b" "DISTANCE=~30 LIGHT-YEARS;SIZE=ABOUT NEPTUNE;ONE YEAR=2.6 DAYS;HYDROGEN TAIL=~50 × ITS STAR" "#9ad8ff" "#2a5a9a"
  D 4 "HD 189733b" "DISTANCE=~64 LIGHT-YEARS;COLOUR=COBALT BLUE;WINDS=~8,000 KM/H;SMELL=ROTTEN EGGS" "#7ab4ff" "#0b2a8a"
  D 3 "WASP-76b" "DISTANCE=~640 LIGHT-YEARS;DAY SIDE=2,400+ °C;ONE YEAR=~1.8 DAYS;FORECAST=IRON RAIN" "#ffd27a" "#5a1a08"
  D 2 "PSR B1257+12" "STAR=A DEAD PULSAR;SPIN=161 TIMES PER SECOND;PLANETS FOUND=1992 · ARECIBO;NAMES=DRAUGR · POLTERGEIST · PHOBETOR" "#b8c4d8" "#262b3a"
  D 1 "55 CANCRI e" "SIZE=~2 × EARTH;MASS=~8 × EARTH;ONE YEAR=UNDER 18 HOURS;SURFACE=OCEANS OF LAVA" "#ffb347" "#8a1a04"
  R ladder ladder0 '{"names":"?;?;?;?;?;?;?;?;?;?","title":"THE 10 STRANGEST PLANETS","hi":"0"}'
  R ladder ladder9 '{"names":"KEPLER-16b;TrES-2b;LTT 9779b;WASP-193b;WASP-12b;GLIESE 436b;HD 189733b;WASP-76b;PSR B1257+12;?","title":"AND NUMBER ONE IS…","hi":"1"}'
  R ladder ladder10 '{"names":"KEPLER-16b;TrES-2b;LTT 9779b;WASP-193b;WASP-12b;GLIESE 436b;HD 189733b;WASP-76b;PSR B1257+12;55 CANCRI e","title":"MY PICK","hi":"10"}'
  R meter reflect9 '{"title":"HOW MUCH LIGHT IT REFLECTS","items":"TRES-2B*|0.01|LESS THAN 1%;JUPITER|0.34|ABOUT A THIRD","note":"KIPPING & SPIEGEL · 2011"}'
  R meter reflect8 '{"title":"HOW MUCH LIGHT IT REFLECTS","items":"TRES-2B|0.01|LESS THAN 1%;JUPITER|0.34|ABOUT A THIRD;LTT 9779B*|0.75|ABOUT 75%","note":"ESA CHEOPS · 2023 / 2025"}'
  R meter density '{"title":"DENSITY · GRAMS PER CM³","items":"EARTH|1.0|5.5;JUPITER|0.236|1.3;WATER|0.18|1.0;WASP-193B*|0.011|0.06","note":"BARKAOUI ET AL. · NATURE ASTRONOMY · 2024"}'
  R meter temp76 '{"title":"HOW HOT IS 2,400 °C?","items":"KITCHEN OVEN|0.1|250 °C;LAVA|0.46|~1,100 °C;IRON MELTS|0.64|1,538 °C;WASP-76B DAY SIDE*|1.0|2,400+ °C","note":"EHRENREICH ET AL. · NATURE · 2020"}'
  R binary binary; R spiral spiral; R pulsar pulsar
fi
if [ "${1:-rm}" = rm ] || [ -z "$1" ]; then
  cd "$M/remotion"
  r() { [ -d "$O/$2" ] && [ -z "$FORCE" ] && return; rm -rf "$O/$2"; npx remotion render src/index.ts $1 "$O/$2" --sequence --image-format=png \
          --public-dir="$PWD/public" --browser-executable="$CH" --props="$3" --log=error; echo "$2"; }
  r TitleSlam title '{"top":"10 STRANGEST","bottom":"PLANETS"}'
  r TitleSlam ending '{"top":"WHICH WOULD","bottom":"YOU VISIT?"}'
  r BigNumber n6000 '{"to":6000,"unit":"+ PLANETS FOUND","sub":"AROUND OTHER STARS · NASA EXOPLANET ARCHIVE","y":0.42,"decimals":0,"dial":false}'
  r Stamp first '{"text":"FIRST EVER","sub":"CONFIRMED PLANETS OUTSIDE OUR SOLAR SYSTEM"}'
  r Stamp unexplained '{"text":"UNEXPLAINED","sub":"FITS NONE OF OUR FORMATION THEORIES"}'
  r Callout hubble15 '{"title":"HUBBLE · 2015","sub":"A HYDROGEN TAIL ~50× THE SIZE OF ITS STAR"}'
  r Callout jwst24 '{"title":"JAMES WEBB · 2024","sub":"HYDROGEN SULFIDE: THE ROTTEN-EGG GAS"}'
  r Callout jwst55 '{"title":"JAMES WEBB · 2024","sub":"SIGNS OF A REAL ATMOSPHERE"}'
  r Callout vlt20 '{"title":"VERY LARGE TELESCOPE · 2020","sub":"IRON AT DUSK, NONE AT DAWN"}'
fi
