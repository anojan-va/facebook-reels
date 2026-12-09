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
  F() { R casefile $1 "$2"; }
  F exA '{"exhibit":"EXHIBIT A","title":"THE GROUND IS BREATHING","note":"GPS STATIONS · 2004 → TODAY"}'
  F exB '{"exhibit":"EXHIBIT B","title":"THE EARTHQUAKES","note":"1,500–2,500 PER YEAR"}'
  F exC '{"exhibit":"EXHIBIT C","title":"WHAT IS DOWN THERE","note":"SEISMIC IMAGING · 2022–2025"}'
  F verdict '{"exhibit":"THE VERDICT","title":"WHAT AN ERUPTION REALLY MEANS","note":"USGS · YELLOWSTONE VOLCANO OBSERVATORY"}'
  F host '{"exhibit":"HOST TAKE","title":"WOULD I LIVE NEAR YELLOWSTONE?","note":"MY HONEST ANSWER"}'
  R uplift uplift
  R seismo seismo '{"count":2000,"label":"EVERY YEAR · 1,500–2,500 QUAKES"}'
  R seismo seismo1 '{"count":2500,"label":"RECORDED EVERY YEAR (UP TO)"}'
  R seismo seismo2 '{"count":2400,"label":"2017 SWARM · ~3 MONTHS"}'
  R mush mush; R hotspot hotspot; R eruptions eruptions; R ashmap ashmap; R odds odds
fi
if [ "${1:-rm}" = rm ] || [ -z "$1" ]; then
  cd "$M/remotion"
  r() { [ -d "$O/$2" ] && [ -z "$FORCE" ] && return; rm -rf "$O/$2"; npx remotion render src/index.ts $1 "$O/$2" --sequence --image-format=png \
          --public-dir="$PWD/public" --browser-executable="$CH" --props="$3" --log=error; }
  r TitleSlam title '{"top":"YELLOWSTONE","bottom":"IS MOVING"}'
  r TitleSlam ending '{"top":"WOULD YOU","bottom":"LIVE HERE?"}'
  r Callout hebgen '{"title":"HEBGEN LAKE · AUGUST 17, 1959","sub":"MAGNITUDE 7.3 · 28 PEOPLE KILLED"}'
  r BigNumber x2500 '{"to":2500,"unit":"× MOUNT ST HELENS","sub":"HUCKLEBERRY RIDGE ERUPTION · 2.1 MILLION YEARS AGO","y":0.42,"decimals":0,"dial":false}'
  r Stamp notoverdue '{"text":"NOT OVERDUE","sub":"VOLCANOES DON'"'"'T RUN ON TIMETABLES"}'
fi
