"""Gemini direct TTS only, no Pollinations fallback (free tier: about 10 requests a day, failed calls count too).

Usage: python3 reels/gtts.py in.txt out.wav [--deep]
  --deep  adds "in a deep low relaxed voice" (use for a retake when a take scores high on voice_profile.py)
Keys: see gemini_keys.py (GEMINI_API_KEYS="k1,k2,k3,k4" rotates to the next key when one hits its daily limit).
Run calls ONE AT A TIME. Keep each text under ~210 words (split a part into halves p1x1/p1x2 and join them).
"""
import base64
import json
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import gemini_keys  # noqa: E402
import tts  # noqa: E402

src, out = sys.argv[1], sys.argv[2]
style = ("in a deep low relaxed voice, " if "--deep" in sys.argv else "") + tts.CHANNEL_STYLE
text = Path(src).read_text().strip()
body = {"contents": [{"parts": [{"text": f"Say {style}: {text}"}]}],
        "generationConfig": {"responseModalities": ["AUDIO"],
                             "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": "Charon"}}}}}
d = None
for key in gemini_keys.usable_keys():
    req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{tts.MODEL}:generateContent",
                                 data=json.dumps(body).encode(), method="POST",
                                 headers={"content-type": "application/json", **({"x-goog-api-key": key} if key else {})})
    try:
        try:
            d = json.loads(urllib.request.urlopen(req, timeout=300).read())
        except urllib.error.HTTPError as e:
            if e.code != 429:
                raise
            time.sleep(25)   # maybe only the per-minute limit: wait and retry this key once before giving it up
            d = json.loads(urllib.request.urlopen(req, timeout=300).read())
        break
    except urllib.error.HTTPError as e:
        if e.code == 429:   # this key's daily quota is used up: try the next key
            print(f"{gemini_keys.label(key)}: HTTP 429, trying the next key", file=sys.stderr)
            gemini_keys.mark_used_up(key)
            continue
        sys.exit(f"HTTP {e.code}")   # 502 = retry later (it still counts against the quota)
if d is None:
    sys.exit("HTTP 429: every Gemini key is used up for today (resets at midnight Pacific time)")
part = next(p for p in d["candidates"][0]["content"]["parts"] if "inlineData" in p)["inlineData"]
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", "24000", "-ac", "1", "-i", "-", "-af",
                "highpass=f=80,loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "48000", "-ac", "2", out],
               input=base64.b64decode(part["data"]), check=True)
print("ok", out)
