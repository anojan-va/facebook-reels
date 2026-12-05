"""Google Cloud Text-to-Speech, Chirp 3: HD voice (free allowance: 1M characters/month).

Usage: python3 reels/chirp_tts.py in.txt out.wav [--rate 0.9] [--voice en-US-Chirp3-HD-Charon] [--pause short|long|none]
  --rate   speaking rate (0.25–2.0); the Gemini channel voice is calm and slightly slow, so try 0.85–0.95
  --pause  adds a [pause short]/[pause long] marker after each sentence (Chirp 3 HD pause markup)
Key: $GOOGLE_TTS_API_KEY, or a network secret for texttospeech.googleapis.com (header x-goog-api-key).
Chirp 3 HD takes no style instruction. Score every take with reels/audio/voice_profile.py like the Gemini takes.
Requests are limited to ~5,000 bytes of text, so long parts are sent paragraph by paragraph and joined.
"""
import argparse
import base64
import json
import os
import re
import subprocess
import tempfile
import urllib.error
import urllib.request
from pathlib import Path

ap = argparse.ArgumentParser()
ap.add_argument("src")
ap.add_argument("out")
ap.add_argument("--voice", default="en-US-Chirp3-HD-Charon")
ap.add_argument("--rate", type=float, default=0.9)
ap.add_argument("--pause", default="none", choices=["none", "short", "long"])
a = ap.parse_args()

key = os.environ.get("GOOGLE_TTS_API_KEY", "")
paras = [p.strip() for p in Path(a.src).read_text().split("\n\n") if p.strip()]
if a.pause != "none":
    paras = [re.sub(r"([.?!][\"”]?)\s+", rf"\1 [pause {a.pause}] ", p) for p in paras]


def say(text, out):
    inp = {"markup": text} if a.pause != "none" else {"text": text}
    body = {"input": inp, "voice": {"languageCode": a.voice[:5], "name": a.voice},
            "audioConfig": {"audioEncoding": "LINEAR16", "sampleRateHertz": 24000, "speakingRate": a.rate}}
    req = urllib.request.Request("https://texttospeech.googleapis.com/v1/text:synthesize", data=json.dumps(body).encode(),
                                 method="POST", headers={"content-type": "application/json", **({"x-goog-api-key": key} if key else {})})
    try:
        d = json.loads(urllib.request.urlopen(req, timeout=120).read())
    except urllib.error.HTTPError as e:
        raise SystemExit(f"HTTP {e.code}: {e.read()[:300]!r}")
    Path(out).write_bytes(base64.b64decode(d["audioContent"]))


with tempfile.TemporaryDirectory() as td:
    files = []
    for i, p in enumerate(paras):
        f = Path(td) / f"{i:03d}.wav"
        say(p, f)
        files.append(f)
    lst = Path(td) / "list.txt"
    lst.write_text("".join(f"file '{f}'\n" for f in files))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-af",
                    "highpass=f=80,loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "48000", "-ac", "2", a.out], check=True)
print("ok", a.out)
