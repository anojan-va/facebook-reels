"""Per-pixel 'first flooded at' sea level (0..80 m, 1 m steps) for the global 2' mosaic -> floodlevel.npy (uint8, 255 = never)."""
import numpy as np, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from dem import mosaic, flooded, DEM_DIR
Z = np.array(mosaic())
L = np.full(Z.shape, 255, np.uint8)
for lv in range(0, 81):
    m = flooded(Z, lv) & (L == 255)
    L[m] = lv
    print(lv, int(m.sum()), flush=True)
np.save(os.path.join(DEM_DIR, "floodlevel.npy"), L)
