#!/bin/bash
# Rebuild every flood map in ../motion (needs the GMT 02m tiles in $DEM_DIR and floodlevel.npy from floodlevel.py).
set -e
cd "$(dirname "$0")"
M() { python3 floodmap.py "$@" >/dev/null; echo "$1"; }
M europe 50 12 26 70 "Europe" "London;51.51;-0.13|Amsterdam;52.37;4.90|Copenhagen;55.68;12.57|Berlin;52.52;13.40|Venice;45.44;12.33|Paris;48.86;2.35"
M usa 34 -84 22 70 "United States" "New York;40.71;-74.0|Washington;38.90;-77.04|Miami;25.76;-80.19|Orlando;28.54;-81.38|New Orleans;29.95;-90.07|Houston;29.76;-95.37"
M asia 27 108 30 70 "Asia" "Dhaka;23.81;90.41|Kolkata;22.57;88.36|Bangkok;13.76;100.50|Shanghai;31.23;121.47|Beijing;39.90;116.40"
M mideast 31 38 14 70 "Middle East" "Cairo;30.04;31.24|Alexandria;31.2;29.92|Baghdad;33.31;44.36|Basra;30.5;47.8"
M samerica -12 -58 46 70 "South America" "Manaus;-3.12;-60.02|Buenos Aires;-34.6;-58.38"
M world 15 10 150 70 "The world" ""
M nl7 52.2 5.3 3.6 7 "The Netherlands" "Amsterdam;52.37;4.90|Rotterdam;51.92;4.48"
M fl7 27.5 -81.5 7 7 "Florida" "Miami;25.76;-80.19|Tampa;27.95;-82.46"
M bd7 22.8 89.8 5 7 "Bangladesh" "Dhaka;23.81;90.41|Kolkata;22.57;88.36"
