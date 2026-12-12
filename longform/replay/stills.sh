#!/bin/bash
cd "$(dirname "$0")/parts"
for i in 1 2 3 4 5 6 7 8 9 10; do python3 ../../make_long.py part$i.json --stills > ../stills$i.log 2>&1; done
