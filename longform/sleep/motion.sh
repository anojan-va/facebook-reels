#!/bin/bash
# Rebuild this video's motion layers into motion/: HyperFrames cards (MP4), Remotion alpha overlays (PNG sequences).
# Sleep video (case-file look): typed log-entry chapter cards, "what we know now" lab-note cards, index-card stats,
# hours-awake vs blood-alcohol meter, serial-sevens card. FORCE=1 re-renders.
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
M=$HERE/../motion
O=$HERE/motion
mkdir -p "$O"
CH=$(ls -d /root/.cache/hyperframes/chrome/chrome-headless-shell/*/chrome-headless-shell-linux64/chrome-headless-shell | head -1)
if [ "${1:-hf}" = hf ] || [ -z "$1" ]; then
  cd "$M/hyperframes"
  R() { [ -f "$O/$2.mp4" ] && [ -z "$FORCE" ] && return; npx hyperframes render . -c $1.html -o "$O/$2.mp4" -q delivery --quiet ${3:+--variables "$3"} >/dev/null 2>&1; echo "$2"; }
  L() { R logentry $1 "{\"entry\":\"$2\",\"title\":\"$3\",\"day\":\"$4\",\"hours\":\"$5\",\"note\":\"$6\"}"; }
  N() { R labnote $1 "{\"title\":\"$2\",\"kicker\":\"WHAT WE KNOW NOW\"}"; }
  I() { R indexcard $1 "{\"cap\":\"$2\",\"big\":\"$3\",\"sub\":\"$4\",\"note\":\"$5\"}"; }
  L l_file  "CASE FILE"     "SUBJECT: R.G., 17"   "DEC 1963 – JAN 1964" "0"   "SCIENCE FAIR PROJECT.\nGOAL: STAY AWAKE LONGER THAN 260 HOURS."
  L l_easy  "ENTRY 1"       "THE EASY PART"       "DAY 1–2"             "48"  "TIRED. GIDDY. EYES WON'T FOCUS.\nKEEP HIM MOVING."
  L l_crack "ENTRY 2"       "THE CRACKS"          "DAY 3–4"             "96"  "MOODY. NAUSEA. CAN'T CONCENTRATE.\nMEMORY SLIPPING."
  L l_sci   "ENTRY 3"       "THE SCIENTIST"       "STANFORD → SAN DIEGO" "—"  "DEMENT ARRIVES.\nNAVY DOCTOR MONITORING."
  L l_day11 "ENTRY 4"       "DAY ELEVEN"          "DAY 11"              "264" "SLOW, FLAT SPEECH.\nCAN'T FINISH SENTENCES."
  L l_open  "OPEN QUESTION" "HOW LONG?"           "STILL UNANSWERED"    "?"   "NO ONE IS ALLOWED\nTO FIND OUT."
  L l_close "CLOSING NOTE"  "MY TAKE"             "CASE CLOSED"         "264" ""
  N n_press "THE PRESSURE"
  N n_micro "SLEEPING WHILE AWAKE"
  N n_why   "WHY SLEEP MATTERS"
  I i_record "THE RECORD TO BEAT · 1963" "260 HOURS" "SET BY A RADIO DJ IN HONOLULU" ""
  I i_final  "FINAL TIME · JANUARY 1964" "264.4 HOURS" "11 DAYS AND ABOUT 25 MINUTES" "ROSS 1965 · GULEVICH ET AL. 1966"
  I i_recov  "RECOVERY SLEEP" "14 H 46 MIN" "THEN HE WOKE UP ON HIS OWN" "GULEVICH ET AL. 1966"
  I i_amyg   "AFTER ~35 HOURS AWAKE" "+60 %" "AMYGDALA REACTION TO UPSETTING IMAGES" "YOO, WALKER ET AL. · CURRENT BIOLOGY 2007"
  I i_micro  "A 4-SECOND MICROSLEEP AT MOTORWAY SPEED" "≈ 120 M" "WITH NOBODY IN CONTROL" "≈ 110 KM/H"
  I i_immune "ONE SHORT NIGHT" "−25 %" "VIRUS- AND TUMOUR-HUNTING IMMUNE CELL ACTIVITY" "IRWIN ET AL. · FASEB JOURNAL 1996"
  I i_rats   "RATS KEPT AWAKE" "2–3 WEEKS" "ALL OF THEM DIED" "RECHTSCHAFFEN ET AL. 1983 · 1989"
  I i_ffi    "FATAL FAMILIAL INSOMNIA" "ALWAYS FATAL" "A FAULTY PROTEIN DESTROYS SLEEP" "PRION DISEASE · VERY RARE"
  I i_weston "MAUREEN WESTON · 1977" "449 HOURS" "ROCKING-CHAIR MARATHON · ABOUT 18.7 DAYS" "GUINNESS WORLD RECORDS"
  I i_guin   "GUINNESS WORLD RECORDS · 1997" "NO MORE ATTEMPTS" "TOO RISKY FOR THE PEOPLE TRYING" ""
  R bac bac '{"title":"HOURS AWAKE vs. BLOOD ALCOHOL"}'
  R sevens sevens '{"title":"DAY 11 · START AT 100, KEEP SUBTRACTING 7"}'
fi
if [ "${1:-rm}" = rm ] || [ -z "$1" ]; then
  cd "$M/remotion"
  r() { [ -d "$O/$2" ] && [ -z "$FORCE" ] && return; rm -rf "$O/$2"; npx remotion render src/index.ts $1 "$O/$2" --sequence --image-format=png \
          --public-dir="$PWD/public" --browser-executable="$CH" --props="$3" --log=error; echo "$2"; }
  YE='"color":"#ffe25a"'
  r TitleSlam title "{\"top\":\"11 DAYS\",\"bottom\":\"WITHOUT SLEEP\",$YE}"
  r TitleSlam ending "{\"top\":\"LONGEST YOU'VE\",\"bottom\":\"STAYED AWAKE?\",$YE}"
  r Callout c_dement "{\"title\":\"WILLIAM DEMENT · STANFORD\",\"sub\":\"SLEEP RESEARCHER\",$YE}"
  r Callout c_ross "{\"title\":\"LT. CMDR. JOHN J. ROSS\",\"sub\":\"US NAVY · MONITORED HIS HEALTH\",$YE}"
  r Callout c_glymph "{\"title\":\"XIE ET AL. · SCIENCE 2013\",\"sub\":\"THE BRAIN CLEANS ITSELF DURING SLEEP\",$YE}"
  r Callout c_harvard "{\"title\":\"HARVARD MEDICAL SCHOOL · 2020\",\"sub\":\"VACCARO ET AL. · CELL\",$YE}"
  r Stamp s_record '{"text":"NEW RECORD","sub":"264 HOURS","color":"#ffe25a"}'
fi
