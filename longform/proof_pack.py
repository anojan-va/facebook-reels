#!/usr/bin/env python3
"""Edit-evidence pack for a long-form video (monetization appeals: "reused / inauthentic content").

This pipeline has no NLE, so the "editing timeline screenshot" is rebuilt from the project itself:

  python3 longform/proof_pack.py longform/<project>/video.json

writes longform/<project>/proof/:
  timeline.png   multi-track edit timeline (shots by source type, overlays, captions, transitions, SFX, music cues),
                 one row of 2-minute strips per page so every shot is visible
  manifest.md    what was made for this video: script/chapters, voice takes, AI stills, stock clips (with licence
                 file), custom motion cards and maps, look settings, shot/cue counts, render date
  stills_*.jpg   copies of the renderer's per-shot stills sheets (if a --stills or full render ran)
Keep the proof folder with the project (it is committed); also keep the raw-source folders (img/, stock/,
motion/) locally until the video is safely monetized.
"""
import json
import shutil
import sys
import time
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
COL = {"img": (120, 170, 255), "video": (110, 210, 140), "card": (255, 170, 70), "mg": (240, 110, 120),
       "overlay": (200, 140, 255), "caption": (210, 210, 210), "sfx": (255, 220, 90), "music": (90, 200, 220),
       "drop": (255, 60, 60), "trans": (255, 255, 255)}


def kind(shot):
    v = shot["v"]
    if "img" in v:
        return "img"
    if "mg" in v:
        return "mg"
    src = str(v.get("video", ""))
    return "card" if src.startswith("motion/") or "/motion/" in src else "video"


def main():
    spec_path = Path(sys.argv[1]).resolve()
    proj = spec_path.parent
    spec = json.loads(spec_path.read_text())
    shots = spec["shots"]
    out_mp4 = (proj / spec["out"]).resolve()
    work = out_mp4.parent / (out_mp4.stem + "_work")
    tl_path = work / "timeline.json"
    if not tl_path.exists():
        sys.exit(f"no {tl_path}: render the video (or --stills) first")
    tl = json.loads(tl_path.read_text())
    if len(tl) != len(shots):
        sys.exit(f"timeline has {len(tl)} shots, video.json has {len(shots)}: re-render first")
    total = tl[-1]["start"] + tl[-1]["dur"]
    pdir = proj / "proof"
    pdir.mkdir(exist_ok=True)

    # ---- timeline.png: 120 s per strip, 7 tracks per strip
    tracks = ["V1 picture", "V2 overlays", "T captions", "FX transitions", "A1 voice", "A2 sfx", "A3 music"]
    SPAN, PXS, TH, LW = 120.0, 14, 26, 150
    strips = int(total // SPAN) + 1
    SH = TH * len(tracks) + 40
    W, H = LW + int(SPAN * PXS) + 20, SH * strips + 90
    im = Image.new("RGB", (W, H), (22, 22, 26))
    d = ImageDraw.Draw(im)
    f, fs = ImageFont.truetype(FONT, 13), ImageFont.truetype(FONT, 10)
    d.text((10, 10), f"{proj.name} — edit timeline · {len(shots)} shots · {total / 60:.1f} min · "
                     f"{len(spec.get('music_cues', []))} music cues · built {time.strftime('%Y-%m-%d')}",
           font=ImageFont.truetype(FONT, 18), fill=(240, 240, 240))
    x0 = 10
    for k in ["img", "video", "card", "mg", "overlay", "caption", "sfx", "music", "drop"]:
        d.rectangle([x0, 40, x0 + 14, 54], fill=COL[k])
        lab = {"img": "AI still", "video": "stock/NASA", "card": "motion card", "mg": "kinetic text",
               "drop": "music drop"}.get(k, k)
        d.text((x0 + 18, 40), lab, font=f, fill=(220, 220, 220))
        x0 += 30 + int(d.textlength(lab, font=f))

    def X(t, s):
        return LW + int((t - s * SPAN) * PXS)

    for s in range(strips):
        y0 = 70 + s * SH
        d.text((10, y0), f"{int(s * SPAN // 60)}:{int(s * SPAN % 60):02d}", font=f, fill=(160, 160, 160))
        for i, name in enumerate(tracks):
            y = y0 + 18 + i * TH
            d.text((10, y + 6), name, font=f, fill=(170, 170, 170))
            d.rectangle([LW, y, W - 20, y + TH - 4], fill=(34, 34, 40))
        for sec in range(0, int(SPAN) + 1, 10):
            x = LW + sec * PXS
            d.line([x, y0 + 14, x, y0 + 18 + len(tracks) * TH], fill=(60, 60, 66))
    cues = {c["shot"] for c in spec.get("music_cues", [])}
    for i, (sh, t) in enumerate(zip(shots, tl)):
        a, b = t["start"], t["start"] + t["dur"]
        for s in range(int(a // SPAN), int(b // SPAN) + 1):
            if s >= strips:
                continue
            y0 = 70 + s * SH + 18
            xa, xb = max(X(a, s), LW), min(X(b, s), LW + int(SPAN * PXS))
            if xb - xa < 3:
                continue
            k = kind(sh)
            d.rectangle([xa, y0, xb - 1, y0 + TH - 4], fill=COL[k], outline=(15, 15, 15))
            if xb - xa > 24:
                d.text((xa + 2, y0 + 7), str(i + 1), font=fs, fill=(10, 10, 10))
            if sh.get("overlays"):
                d.rectangle([xa, y0 + TH, xb - 1, y0 + 2 * TH - 4], fill=COL["overlay"])
            if sh.get("captions", True) is not False:
                d.rectangle([xa + 1, y0 + 2 * TH + 6, xb - 2, y0 + 3 * TH - 10], fill=COL["caption"])
            if X(a, s) >= LW:
                tr = sh.get("in", "cut")
                d.text((xa + 1, y0 + 3 * TH + 6), tr[:4], font=fs, fill=COL["trans"])
            d.rectangle([xa, y0 + 4 * TH + 4, xb - 1, y0 + 5 * TH - 8], fill=(150, 150, 160))
            for sx in sh.get("sfx", []):
                d.ellipse([xa + 2, y0 + 5 * TH + 6, xa + 12, y0 + 5 * TH + 16], fill=COL["sfx"])
            mcol = COL["drop"] if sh.get("music_fx") == "drop" else COL["music"]
            d.rectangle([xa, y0 + 6 * TH + 4, xb - 1, y0 + 7 * TH - 8], fill=mcol)
            if i in cues and X(a, s) >= LW:
                d.rectangle([xa, y0 + 6 * TH, xa + 3, y0 + 7 * TH - 4], fill=(255, 255, 255))
    im.save(pdir / "timeline.png", optimize=True)

    # ---- stills sheets
    for p in sorted(work.glob("stills_*.jpg")):
        shutil.copy(p, pdir / p.name)

    # ---- manifest.md
    def ls(pattern):
        return sorted(p.relative_to(proj).as_posix() for p in proj.glob(pattern))

    kinds = {}
    for sh in shots:
        kinds[kind(sh)] = kinds.get(kind(sh), 0) + 1
    cards = sorted({sh["v"]["video"] for sh in shots if kind(sh) == "card"})
    m = [f"# Edit evidence — {proj.name}", "",
         f"Built {time.strftime('%Y-%m-%d %H:%M')} from `{spec_path.name}` and the render's timeline.", "",
         f"- Runtime {total / 60:.1f} min, {len(shots)} shots: {kinds.get('img', 0)} original AI stills, "
         f"{kinds.get('video', 0)} stock/public-domain clips, {kinds.get('card', 0)} custom motion-card shots, "
         f"{kinds.get('mg', 0)} kinetic-text shots, {sum(1 for s in shots if s.get('overlays'))} shots with animated overlays",
         f"- {sum(len(s.get('sfx', [])) for s in shots)} placed sound effects, {len(spec.get('music_cues', []))} music cues, "
         f"{sum(1 for s in shots if s.get('music_fx') == 'drop')} music drops, word-timed captions (`{spec.get('look', {}).get('captions', 'classic')}` style)",
         f"- Look: `{json.dumps(spec.get('look', {}))}`", "",
         "## Original script and voice", *[f"- `{p}`" for p in ls("chapters/*.txt")], "",
         "## Custom motion graphics and maps (made for this video)", *[f"- `{c}`" for c in cards],
         *[f"- `{p}`" for p in ls("maps/*.py")], *[f"- `{p}`" for p in ls("motion.sh")], "",
         "## Stock and public-domain footage", "- licences: `stock/credits.json`" if (proj / "stock/credits.json").exists()
         else "- (no stock/credits.json yet — add one)",
         *[f"- `{p}`" for p in ls("stock/*.mp4")], "",
         f"## AI stills ({len(ls('img/*.jpg')) + len(ls('img/*.png'))} files, prompts in `gen-*.json`)",
         *[f"- `{p}`" for p in ls("gen-*.json")], "",
         "## Files in this folder", "- `timeline.png` — multi-track edit timeline",
         *[f"- `{p.name}` — per-shot stills sheet" for p in sorted(pdir.glob('stills_*.jpg'))], "",
         "If YouTube flags the video, attach `timeline.png`, a stills sheet and a short screen recording of the "
         "motion cards rendering, and explain the original script, narration and custom graphics."]
    (pdir / "manifest.md").write_text("\n".join(m) + "\n")
    print(f"{pdir}/: timeline.png ({strips} strips), manifest.md, {len(list(pdir.glob('stills_*.jpg')))} stills sheets")


if __name__ == "__main__":
    main()
