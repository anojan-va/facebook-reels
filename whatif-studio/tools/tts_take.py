#!/usr/bin/env python3
"""tools/tts_take.py — narrate the whole script in ONE continuous take (natural flow, no glued sentences).

Google Chirp 3 HD voices return no word timings, so the take is aligned by its pauses: each sentence boundary is
matched to a real silence in the audio (dynamic programming against the expected position), then words are spread
over the voiced part of their sentence. Writes input/voiceover.wav, timeline/{words,sentences,lines}.json like tts.py.

  GOOGLE_TTS_API_KEY=... python3 tools/tts_take.py --project projects/X [--voice en-US-Chirp3-HD-Charon] [--rate 1.0]
"""
import argparse, base64, json, os, re, subprocess, sys, urllib.request
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tts import SR, decode, spread_words, write_timeline, sentences_from_words, save_json, load_json


TAG = re.compile(r"\s*\[pause[^\]]*\]\s*")
clean = lambda t: re.sub(r"\s+", " ", TAG.sub(" ", t)).strip()


def synth(text, voice, rate, key):
    body = {"input": {"markup" if TAG.search(text) else "text": text}, "voice": {"languageCode": "-".join(voice.split("-")[:2]), "name": voice},
            "audioConfig": {"audioEncoding": "LINEAR16", "sampleRateHertz": SR, "speakingRate": rate}}
    req = urllib.request.Request("https://texttospeech.googleapis.com/v1/text:synthesize", data=json.dumps(body).encode(),
                                 headers={"X-Goog-Api-Key": key, "Content-Type": "application/json"})
    return decode(base64.b64decode(json.load(urllib.request.urlopen(req, timeout=120))["audioContent"]), ".wav")


def pauses(audio, min_len=0.09):
    hop = SR // 100; env = np.abs(audio)
    fr = np.array([env[i:i + hop].mean() for i in range(0, len(env), hop)])
    fr = np.convolve(fr, np.ones(3) / 3, "same"); quiet = fr < max(1e-4, fr.max() * 0.045)
    out, i = [], 0
    while i < len(quiet):
        if quiet[i]:
            j = i
            while j < len(quiet) and quiet[j]: j += 1
            if (j - i) / 100 >= min_len and i > 0 and j < len(quiet): out.append(((i + j) / 200, (j - i) / 100))
            i = j
        else: i += 1
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--project", required=True); ap.add_argument("--voice", default=None); ap.add_argument("--rate", type=float, default=None)
    ap.add_argument("--gap", type=float, default=0.45); ap.add_argument("--lead", type=float, default=0.3); ap.add_argument("--tail", type=float, default=1.2)
    a = ap.parse_args(); P = a.project; key = os.environ.get("GOOGLE_TTS_API_KEY") or sys.exit("set GOOGLE_TTS_API_KEY")
    cfg = load_json(os.path.join(P, "config.json")); vpath = os.path.join(P, "input", "voices_google.json")
    vs = load_json(vpath) if os.path.exists(vpath) else {}; nar = vs.get("NARRATOR", {})
    voice = a.voice or nar.get("voice", "en-US-Chirp3-HD-Charon"); rate = a.rate or nar.get("rate", 0.9)
    vs["NARRATOR"] = {"voice": voice, "rate": rate, "take": "lines"}; save_json(vpath, vs)
    raw = [l.strip() for l in open(os.path.join(P, "input", "script.txt"), encoding="utf-8") if l.strip() and not l.startswith("#")]
    lines = [clean(l) for l in raw]                 # captions/timeline text; the take itself is read from the markup (pause tags)
    units, gaps = [], []                         # sentences: (line index, text) + expected pause after each (tags, line ends)
    PZ = {"short": 0.35, "": 0.7, "long": 1.1}
    for i, l in enumerate(raw):
        for piece in re.split(r"(\[pause[^\]]*\])", l):
            m = re.match(r"\[pause\s*([a-z]*)\]", piece)
            if m:
                if gaps: gaps[-1] += PZ.get(m.group(1), 0.7)
                continue
            for s_ in re.findall(r"[^.!?]+[.!?]+[\"')\]]*|[^.!?]+$", piece):
                if s_.strip(): units.append((i, s_.strip())); gaps.append(0.22)
        if gaps: gaps[-1] += 0.12
    def trim(x):
        e = np.abs(x); f = np.array([e[i:i + hop].mean() for i in range(0, len(e), hop)]); o = np.where(f > f.max() * 0.05)[0]
        return x[max(0, o[0] * hop - SR // 25): (o[-1] + 1) * hop + SR // 12] if len(o) else x
    def align(x, us, gs):                         # sentence boundaries inside one line: DP over the line's own pauses
        Tl = len(x) / SR
        if len(us) == 1: return [0.0, Tl]
        dur = [len(trim(synth(u, voice, rate, key))) / SR for u in us]
        e_, t_ = [], 0.0
        for k in range(len(us)): t_ += dur[k]; e_.append(t_ + gs[k] / 2); t_ += gs[k]
        tot = t_ - gs[-1]; ex = [v * Tl / tot for v in e_[:-1]]; cand = pauses(x)
        K, C = len(ex), len(cand)
        if C < K: return [0.0] + ex + [Tl]
        INF = 1e9; D = np.full((K, C), INF); B = np.zeros((K, C), int); cost = lambda k, c: abs(ex[k] - cand[c][0]) - 1.5 * cand[c][1]
        for c in range(C): D[0, c] = cost(0, c)
        for k in range(1, K):
            best, arg = INF, -1
            for c in range(C):
                if c >= 1 and D[k - 1, c - 1] < best: best, arg = D[k - 1, c - 1], c - 1
                if arg >= 0: D[k, c] = best + cost(k, c); B[k, c] = arg
        c = int(np.argmin(D[K - 1])); sel = [c]
        for k in range(K - 1, 0, -1): c = B[k, c]; sel.append(c)
        return [0.0] + [cand[c][0] for c in reversed(sel)] + [Tl]
    hop = SR // 100; clips, bounds, t = [], [], 0.0
    for i, l in enumerate(raw):                  # each line = one natural take (pause tags inside), lines joined by a breath
        x = trim(synth(l, voice, rate, key)); idx = [k for k, (li, _) in enumerate(units) if li == i]
        b = align(x, [units[k][1] for k in idx], [gaps[k] for k in idx]); bounds += [t + v for v in b[:-1]]
        clips.append(x); t += len(x) / SR
        if i < len(raw) - 1: g = np.zeros(int(a.gap * SR), np.float32); clips.append(g); t += a.gap
    audio = np.concatenate(clips); T = len(audio) / SR; bounds.append(T); C = len(pauses(audio))
    words, out_lines = [], {}
    for (li, s), t0, t1 in zip(units, bounds[:-1], bounds[1:]):
        seg = audio[int(t0 * SR): int(t1 * SR)]
        for x in spread_words(s, seg):
            words.append({"word": x["word"], "start": round(a.lead + t0 + x["start"], 3), "end": round(a.lead + t0 + x["end"], 3), "speaker": "NARRATOR", "line": li})
    for x in words:
        L = out_lines.setdefault(x["line"], {"i": x["line"], "speaker": "NARRATOR", "emotion": "", "text": lines[x["line"]], "start": x["start"], "end": x["end"]}); L["end"] = x["end"]
    voice_audio = np.concatenate([np.zeros(int(a.lead * SR), np.float32), audio.astype(np.float32), np.zeros(int(a.tail * SR), np.float32)])
    wav = os.path.join(P, "input", "voiceover.wav"); pcm = (np.clip(voice_audio, -1, 1) * 32767).astype("<i2").tobytes()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", wav], input=pcm, check=True)
    tl = os.path.join(P, "timeline"); write_timeline(tl, words, sentences_from_words(words), f"tts:google-take:{voice}")
    save_json(os.path.join(tl, "lines.json"), [out_lines[k] for k in sorted(out_lines)])
    cfg["voiceover"] = "input/voiceover.wav"; cfg["duration"] = round(len(voice_audio) / SR, 3); save_json(os.path.join(P, "config.json"), cfg)
    print(f"voiceover (single take, {voice} @ {rate}): {cfg['duration']:.1f}s, {len(units)} sentences aligned to {C} pauses -> {wav}")
    for (li, s), t0 in zip(units, bounds): print(f"  {a.lead + t0:6.2f}  {s[:60]}")


if __name__ == "__main__":
    main()
