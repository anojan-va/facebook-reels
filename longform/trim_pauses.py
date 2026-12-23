"""Tighten narration takes: pauses longer than MAX s become KEEP s, lead-in silence -> 0.15 s, tail -> 0.3 s.
Originals are copied to chapters/orig/ first (never overwritten), so re-running starts from the untouched take.
Usage: python3 trim_pauses.py <project dir> [take1.wav take2.wav ...]   (default: every chapters/take*.wav)
"""
import shutil
import subprocess
import sys
from pathlib import Path

import numpy as np

MAX, KEEP, SR = 0.9, 0.6, 48000


def load(p):
    raw = subprocess.check_output(["ffmpeg", "-nostdin", "-v", "error", "-i", str(p), "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"])
    return np.frombuffer(raw, np.int16).copy()


def trim(a):
    hop = int(0.02 * SR)
    n = len(a) // hop
    rms = np.sqrt((a[: n * hop].astype(float).reshape(n, hop) ** 2).mean(1))
    loud = rms > max(rms.max() * 0.012, 30)          # about -38 dB below the loudest frame
    idx = np.flatnonzero(loud)
    if not len(idx):
        return a, 0.0
    first, last = idx[0], idx[-1]
    keep = [a[max(0, first * hop - int(0.15 * SR)):first * hop]]
    run_start, cut = None, 0.0
    for f in range(first, last + 1):
        if not loud[f]:
            run_start = f if run_start is None else run_start
            continue
        if run_start is not None:
            gap = (f - run_start) * hop / SR
            seg = a[run_start * hop:f * hop]
            if gap > MAX:
                h = int(KEEP / 2 * SR)
                seg = np.concatenate([seg[:h], seg[-h:]])
                cut += gap - KEEP
            keep.append(seg)
            run_start = None
        keep.append(a[f * hop:(f + 1) * hop])
    keep.append(a[(last + 1) * hop:(last + 1) * hop + int(0.3 * SR)])
    out = np.concatenate(keep)
    return out, cut + (len(a) - len(out)) / SR - cut


def main():
    proj = Path(sys.argv[1])
    ch = proj / "chapters"
    orig = ch / "orig"
    orig.mkdir(exist_ok=True)
    files = [ch / f for f in sys.argv[2:]] or sorted(ch.glob("take*.wav"))
    total = 0.0
    for f in files:
        o = orig / f.name
        if not o.exists():
            shutil.copy2(f, o)
        a = load(o)
        out, _ = trim(a)
        removed = (len(a) - len(out)) / SR
        total += removed
        subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", str(f)],
                       input=out.tobytes(), check=True)
        print(f"{f.name}: {len(a) / SR:6.1f}s -> {len(out) / SR:6.1f}s  (-{removed:.1f}s)")
    print(f"total removed {total:.1f}s")


if __name__ == "__main__":
    main()
