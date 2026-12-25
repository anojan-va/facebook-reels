#!/bin/bash
# Rebuild this video's motion layers into motion/: HyperFrames cards (MP4), Remotion alpha overlays (PNG sequences).
# Dark-sky video (blackboard look): chalk-written clue cards, chalk diagrams (forest lines of sight, star shells,
# horizon bubble, stretched light), the suspects list that gets crossed out, the who-noticed timeline. FORCE=1 re-renders.
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
M=$HERE/../motion
O=$HERE/motion
mkdir -p "$O"
CH=$(ls -d /root/.cache/hyperframes/chrome/chrome-headless-shell/*/chrome-headless-shell-linux64/chrome-headless-shell | head -1)
if [ "${1:-hf}" = hf ] || [ -z "$1" ]; then
  cd "$M/hyperframes"
  R() { [ -f "$O/$2.mp4" ] && [ -z "$FORCE" ] && return; npx hyperframes render . -c $1.html -o "$O/$2.mp4" -q delivery --quiet ${3:+--variables "$3"} >/dev/null 2>&1; echo "$2"; }
  C() { R chalk $1 "{\"kicker\":\"$2\",\"big\":\"$3\",\"sub\":\"$4\",\"src\":\"$5\"}"; }
  C k_dad    "WHAT MY DAD SAID" "Because the Sun goes down." "" ""
  C k_olbers "THE PUZZLE" "Olbers' paradox" "Heinrich Olbers · Bremen · 1823" ""
  C k_dust   "SUSPECT 1 · DUST" "it would glow too" "light it soaks up heats it until it shines" ""
  C k_sun    "OUR SUN" "4.6 billion years old" "and roughly that long left to burn" ""
  C k_age    "AGE OF THE UNIVERSE" "13.8 billion years" "light has had that long to travel, and no longer" "Planck Collaboration · 2018"
  C k_answer "THE ANSWER" "the universe had a beginning" "" ""
  C k_fog    "WHEN THE GLOWING FOG CLEARED" "380,000 years" "after the Big Bang" ""
  C k_hiss   "HOLMDEL, NEW JERSEY · 1964" "a hiss from every direction" "the afterglow of the Big Bang" "Penzias & Wilson · Nobel Prize in Physics 1978"
  C k_third  "CAN'T SEE THE MILKY WAY FROM HOME" "about 1 in 3 people" "light pollution" "Falchi et al. · Science Advances 2016"
  R forest f_small '{"mode":"small","label":"a small forest: gaps everywhere"}'
  R forest f_big   '{"mode":"big","label":"a big enough forest: every line of sight ends on a tree"}'
  R forest f_clump '{"mode":"clumps","label":"clumps of trees: still no gaps, just further away"}'
  R shells shells '{"title":"Why distance doesn\u2019t help"}'
  R suspects q_list '{"show":4,"cross":0,"reveal":""}'
  R suspects q_x1   '{"show":4,"cross":1,"reveal":""}'
  R suspects q_x2   '{"show":4,"cross":2,"reveal":""}'
  R suspects q_x3   '{"show":4,"cross":3,"reveal":""}'
  R suspects q_win  '{"show":4,"cross":3,"reveal":"The universe had a beginning"}'
  R thinkers t_olbers '{"upto":4,"hi":4,"title":"Who noticed the dark?"}'
  R thinkers t_poe    '{"upto":5,"hi":5,"title":"Who solved it?"}'
  R thinkers t_hubble '{"upto":6,"hi":6,"title":"The evidence"}'
  R thinkers t_pw     '{"upto":7,"hi":7,"title":"The last twist"}'
  R horizon horizon '{"label":"light has had time to get here","out":"light still on its way"}'
  R stretch stretch '{"left":"left: about as hot as a star","right":"arrives: faint microwaves","mid":"stretched about 1,000×"}'
  R quote q_poe '{"q":"…the only mode, therefore, in which … we could comprehend the voids which our telescopes find in innumerable directions, would be by supposing the distance of the invisible background so immense that no ray from it has yet been able to reach us at all.","who":"Edgar Allan Poe, Eureka (1848)"}'
fi
if [ "${1:-rm}" = rm ] || [ -z "$1" ]; then
  cd "$M/remotion"
  r() { [ -d "$O/$2" ] && [ -z "$FORCE" ] && return; rm -rf "$O/$2"; npx remotion render src/index.ts $1 "$O/$2" --sequence --image-format=png \
          --public-dir="$PWD/public" --browser-executable="$CH" --props="$3" --log=error; echo "$2"; }
  PK='"color":"#ffa8c8"'
  r TitleSlam title "{\"top\":\"WHY IS THE NIGHT\",\"bottom\":\"SKY DARK?\",$PK}"
  r TitleSlam ending "{\"top\":\"WHEN DID YOU LAST\",\"bottom\":\"SEE A DARK SKY?\",$PK}"
  r Callout c_olbers "{\"title\":\"HEINRICH OLBERS · BREMEN\",\"sub\":\"DOCTOR BY DAY · ASTRONOMER BY NIGHT\",$PK}"
  r Callout c_kepler "{\"title\":\"JOHANNES KEPLER · 1610\",\"sub\":\"THE DARK SKY MEANS A FINITE UNIVERSE\",$PK}"
  r Callout c_poe "{\"title\":\"EDGAR ALLAN POE\",\"sub\":\"EUREKA · 1848\",$PK}"
  r Callout c_hubble "{\"title\":\"EDWIN HUBBLE · 1929\",\"sub\":\"DISTANT GALAXIES ARE MOVING AWAY\",$PK}"
  r Callout c_pw "{\"title\":\"ARNO PENZIAS & ROBERT WILSON\",\"sub\":\"BELL LABS · 1964\",$PK}"
  r Stamp s_solved '{"text":"SOLVED","sub":"POE, 1848","color":"#ffa8c8"}'
fi
