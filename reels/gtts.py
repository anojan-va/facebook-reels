"""Gemini direct TTS only, no Pollinations fallback (free tier: about 10 requests a day, failed calls count too).

Usage: python3 reels/gtts.py in.txt out.wav [--deep]
  --deep  adds "in a deep low relaxed voice" (use for a retake when a take scores high on voice_profile.py)
Key: $GEMINI_API_KEY (or ~/.flow-mcp/gemini-key); in a Claude cloud session the network-secret proxy adds it.
Run calls ONE AT A TIME. Keep each text under ~210 words (split a part into halves p1x1/p1x2 and join them).
"""
import base64
import json
import os
import subprocess
import sys
import urllib.error
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import tts  # noqa: E402

src, out = sys.argv[1], sys.argv[2]
style = ("in a deep low relaxed voice, " if "--deep" in sys.argv else "") + tts.CHANNEL_STYLE
text = Path(src).read_text().strip()
kf = Path.home() / ".flow-mcp" / "gemini-key"
key = os.environ.get("GEMINI_API_KEY") or (kf.read_text().strip() if kf.exists() else "")
body = {"contents": [{"parts": [{"text": f"Say {style}: {text}"}]}],
        "generationConfig": {"responseModalities": ["AUDIO"],
                             "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": "Charon"}}}}}
req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{tts.MODEL}:generateContent",
                             data=json.dumps(body).encode(), method="POST",
                             headers={"content-type": "application/json", **({"x-goog-api-key": key} if key else {})})
try:
    d = json.loads(urllib.request.urlopen(req, timeout=300).read())
except urllib.error.HTTPError as e:
    sys.exit(f"HTTP {e.code}")   # 429 = daily/minute quota used up, 502 = retry later (it still counts)
part = next(p for p in d["candidates"][0]["content"]["parts"] if "inlineData" in p)["inlineData"]
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", "24000", "-ac", "1", "-i", "-", "-af",
                "highpass=f=80,loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "48000", "-ac", "2", out],
               input=base64.b64decode(part["data"]), check=True)
print("ok", out)
