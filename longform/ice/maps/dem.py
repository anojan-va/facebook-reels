"""Global 2-arc-minute elevation mosaic from GMT earth_relief_02m_g JPEG2000 tiles (z = 0.5 * v - 16384 m, calibrated
against earth_relief_10m_g) and ocean-connected flooding at a given sea-level rise."""
import glob, os
import numpy as np
from PIL import Image
from scipy import ndimage
Image.MAX_IMAGE_PIXELS = None
DEM_DIR = os.environ.get("DEM_DIR", "/tmp/claude-0/s/237821146194/scratchpad/dem")
CACHE = os.path.join(DEM_DIR, "mosaic.npy")


def mosaic():
    if os.path.exists(CACHE):
        return np.load(CACHE, mmap_mode="r")
    Z = np.zeros((5400, 10800), np.int16)
    for f in glob.glob(os.path.join(DEM_DIR, "*.jp2")):
        n = os.path.basename(f).split(".")[0]          # e.g. N30E000
        lat0 = int(n[1:3]) * (1 if n[0] == "N" else -1)
        lon0 = int(n[4:7]) * (1 if n[3] == "E" else -1)
        a = np.array(Image.open(f)).astype(np.float32) * 0.5 - 16384
        r0 = (90 - (lat0 + 60)) * 30; c0 = (lon0 + 180) * 30
        Z[r0:r0 + 1800, c0:c0 + 1800] = np.round(a[:1800, :1800]).astype(np.int16)
    np.save(CACHE, Z)
    return Z


def flooded(Z, level):
    """Boolean mask of everything the sea reaches at +level metres (connected to the open ocean)."""
    wet = Z < level
    lab, _ = ndimage.label(wet)
    seeds = Z < -3000
    for la, lo in [(43.0, 34.0), (36.0, 18.0), (12.0, 58.0)]:      # Black Sea, Mediterranean, Arabian Sea (narrow straits blur at 2')
        r, c = rc(la, lo); seeds[r, c] = True
    ocean = np.unique(lab[seeds])
    ocean = ocean[ocean > 0]
    return np.isin(lab, ocean)


def rc(lat, lon):
    return int((90 - lat) * 30), int((lon + 180) * 30) % 10800
