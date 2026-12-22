#!/usr/bin/env python3
"""tools/plan_shots.py — turn story/plan.json into story/shots.json (+ config hook/highlight) using the voice word timings.

plan.json:
{ "hook": {"line": "EARTH LOST ITS", "hi": "MAGNETIC FIELD?"}, "highlight": ["compass", ...], "style": "cosmic",
  "music": [{"at": 0, "mood": "mystery", "intensity": 0.5}, {"at": "storms", "mood": "tension", "intensity": 0.75}],
  "shots": [ { "line": 0, "from": "word"?, "scene": "...", "world": "space", "w": {...world opts},
               "cam": {"type": "push", ...}, "events": [{"e": "off", "at": "disappeared", "dur": 1}],
               "gfx": [{"t": "kin", "text": "NO MORE NORTH", "sync": true, "hi": ["NORTH"]}, {"t": "ct", "to": 3, "suffix": " BILLION", "at": "billion"}],
               "sfx": [{"at": "storms", "name": "impact", "gain": -4}], "amb": {"name": "wind", "gain": -22}, "in": {"type": "flash"} } ] }
Times: a number = seconds from the shot start; a string = a spoken word in this shot ("north", "north#2" = 2nd occurrence, "north+0.3" = offset).
"""
import argparse, json, re, sys, os

norm = lambda s: re.sub(r"[^\w']", "", s.lower()).replace("'", "")

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--project", required=True); a = ap.parse_args(); P = a.project
    plan = json.load(open(f"{P}/story/plan.json")); W = json.load(open(f"{P}/timeline/words.json")); W = W.get("words", W) if isinstance(W, dict) else W
    lines = json.load(open(f"{P}/timeline/lines.json")); cfg = json.load(open(f"{P}/config.json"))
    vend = max(w["end"] for w in W)

    def find(word, after, before=1e9, glob=False):
        m = re.match(r"^(.+?)(?:#(\d+))?([+-][\d.]+)?$", word); key, nth, off = norm(m.group(1)), int(m.group(2) or 1), float(m.group(3) or 0)
        hits = [w for w in W if w["start"] >= after - 0.05 and w["start"] < before and norm(w["word"]).startswith(key)]
        if len(hits) < nth: return None
        return hits[nth - 1]["start"] + off

    # shot starts
    starts = []
    for i, s in enumerate(plan["shots"]):
        L = lines[s["line"]]
        t = L["start"] if not s.get("from") else find(s["from"], L["start"], L["end"] + 0.05)
        if t is None: sys.exit(f"shot {i}: from-word {s['from']!r} not in line {s['line']}")
        starts.append(0.0 if i == 0 else round(t - 0.15, 3))
    dur = round(vend + float(plan.get("tail", 1.3)), 3)
    shots = []
    for i, s in enumerate(plan["shots"]):
        st, en = starts[i], (starts[i + 1] if i + 1 < len(starts) else dur)
        def T(x, default=0.0):
            if x is None: return default
            if isinstance(x, (int, float)): return float(x)
            t = find(x, st, en + 0.3)
            if t is None: t = find(x, st - 1.0, en + 2)
            if t is None: print(f"  ! shot {i+1}: word {x!r} not found, using 0", file=sys.stderr); return 0.0
            return round(max(0.0, t - st), 3)
        params = {"world": s.get("world", "space"), "w": s.get("w", {}), "cam": dict(s.get("cam", {}))}
        if "tOff" in s: params["tOff"] = s["tOff"]
        params["events"] = [{"e": e["e"], "at": T(e.get("at")), "dur": e.get("dur", 0.8)} for e in s.get("events", [])]
        cam = params["cam"]
        if cam.get("shake"): cam["shake"] = [{**k, "at": T(k.get("at"))} for k in cam["shake"]]
        if cam.get("keys"): pass
        gl = []
        for g in s.get("gfx", []):
            g = dict(g); g["at"] = T(g.get("at"), 0.15 if i else 0.0)
            if g.get("out") is not None: g["out"] = T(g["out"])
            if g.get("t") == "kin" and g.get("sync"):
                toks = [w for w in g["text"].split(" ") if not re.match(r"^[•+=&→✗·|]+$", w)]; wt = []; after = st - 0.05
                for tk in toks:
                    k = norm(tk); hit = next((w for w in W if w["start"] >= after and w["start"] < en + 0.3 and k and (norm(w["word"]).startswith(k) or k.startswith(norm(w["word"])) and len(norm(w["word"])) > 2)), None)
                    if hit: wt.append(round(hit["start"] - st, 3)); after = hit["start"] + 0.01
                    else: wt.append(round((wt[-1] + 0.12) if wt else g["at"], 3))
                g["wt"] = wt
            gl.append(g)
        params["gfx"] = gl
        shot = {"id": f"s{i+1:02d}", "start": st, "end": round(en, 3), "line": lines[s["line"]]["text"], "scene": s.get("scene", ""), "params": params,
                "sfx": [{**x, "at": T(x.get("at"))} for x in s.get("sfx", [])]}
        if s.get("in"): shot["in"] = s["in"]
        elif i: shot["in"] = {"type": "cut"}
        if s.get("amb"): shot["amb"] = s["amb"]
        shots.append(shot)
    # music
    mus = []; mp = plan.get("music") or [{"at": 0, "mood": "mystery", "intensity": 0.5}]
    for j, m in enumerate(mp):
        at = m["at"]; t0 = 0.0 if j == 0 else (lines[at]["start"] - 0.15 if isinstance(at, int) else find(at, 0) - 0.15)
        mus.append({"start": round(t0, 3), "mood": m["mood"], "intensity": m.get("intensity", 0.6)})
    for j in range(len(mus)): mus[j]["end"] = mus[j + 1]["start"] if j + 1 < len(mus) else dur
    story = {"title": cfg["title"], "duration": dur, "shots": shots, "music": mus}
    json.dump(story, open(f"{P}/story/shots.json", "w"), indent=1)
    cfg["duration"] = dur
    if plan.get("style"): cfg["style"] = plan["style"]
    cfg.setdefault("compose", {})["hook"] = {"top": plan["hook"].get("top", "WHAT IF"), "line": plan["hook"]["line"], "hi": plan["hook"]["hi"]} if plan.get("hook") else False
    if "progress" in plan: cfg["compose"]["progress"] = plan["progress"]
    cfg["compose"]["highlight"] = plan.get("highlight", []); cfg["compose"]["wordsPerPage"] = 3
    json.dump(cfg, open(f"{P}/config.json", "w"), indent=1)
    os.makedirs(f"{P}/scenes/shots", exist_ok=True)
    for f in os.listdir(f"{P}/scenes/shots"):
        if f.endswith(".js") and f != "plan.js": os.rename(f"{P}/scenes/shots/{f}", f"{P}/scenes/shots/_{f}")
    open(f"{P}/scenes/shots/plan.js", "w").write("import { registerPlan } from '/library/whatif.js';\nconst story = await (await fetch('/project/story/shots.json')).json();\nregisterPlan(story.shots);\n")
    print(f"{len(shots)} shots, {dur:.1f}s -> story/shots.json")
    for s in shots: print(f"  {s['id']} {s['start']:6.2f}-{s['end']:6.2f}  {s['line'][:60]}")

if __name__ == "__main__": main()
