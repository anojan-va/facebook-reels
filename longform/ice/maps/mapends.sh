#!/bin/bash
# Clean final frames (city labels, no title/readout) for slow zooms: ../img/mapend-<name>.jpg
cd "$(dirname "$0")"
grep '^M ' maps.sh | grep -E 'M (europe|usa|asia|mideast|samerica|world) ' | sed 's/^M /python3 floodmap.py /' | END_ONLY=1 bash
