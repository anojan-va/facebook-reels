"""Record a whole script as ONE Gemini TTS take (one call = one consistent voice).

Usage: python tts.py <script.txt> <out.wav> [voice] [style]
Keys: $GEMINI_API_KEYS (several, tried in turn), else $GEMINI_API_KEY, else ~/.flow-mcp/gemini-key; in a Claude cloud session neither exists and the network-secret
proxy adds x-goog-api-key to requests for generativelanguage.googleapis.com. Free tier: 3 requests/minute, 10/day.
Channel defaults (match reel 1's opening voice): Charon, CHANNEL_STYLE below, then speed 1.15 in reel.json.
"""
import base64
import json
import os
import subprocess
import sys
import urllib.error
import urllib.request
from pathlib import Path

MODEL = "gemini-2.5-flash-preview-tts"
CHANNEL_VOICE = "Charon"
POLLI_MODEL = "google/gemini-3.8-flash-tts"   # fallback when the free Gemini quota is used up
CHANNEL_STYLE = "calm, confident, conversational, slightly slow, like a friendly psychology explainer"


def gemini_keys():
    """API keys to try in order: $GEMINI_API_KEYS (several, comma/space separated: each has its own free quota),
    then $GEMINI_API_KEY, then ~/.flow-mcp/gemini-key; [""] means 'let the cloud proxy add the key'."""
    import re
    keys = [k for k in re.split(r"[,;\s]+", os.environ.get("GEMINI_API_KEYS", "")) if k]
    kf = Path.home() / ".flow-mcp" / "gemini-key"
    one = os.environ.get("GEMINI_API_KEY") or (kf.read_text().strip() if kf.exists() else "")
    return keys + ([one] if one and one not in keys else []) or [""]


def speak(text: str, out: Path, voice=CHANNEL_VOICE, style=CHANNEL_STYLE):
    body = {"contents": [{"parts": [{"text": f"Say {style}: {text}"}]}],
            "generationConfig": {"responseModalities": ["AUDIO"],
                                 "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}}}
    keys = gemini_keys()
    start = int(os.environ.get("GEMINI_KEY_START", "0")) % len(keys)
    msg = ""
    for i in range(len(keys)):
        n = (start + i) % len(keys)
        key = keys[n]
        req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent",
                                     data=json.dumps(body).encode(), method="POST",
                                     headers={"content-type": "application/json", **({"x-goog-api-key": key} if key else {})})
        try:
            with urllib.request.urlopen(req, timeout=300) as r:
                data = json.loads(r.read())
            print(f"(gemini key #{n + 1} of {len(keys)})", file=sys.stderr)
            break
        except urllib.error.HTTPError as e:
            msg = f"Gemini TTS HTTP {e.code}: {e.read().decode('utf-8', 'replace')[:200]}"
            if e.code in (403, 429) and i < len(keys) - 1:   # this key is out of quota / not allowed: try the next one
                print(f"key #{n + 1}: HTTP {e.code}, trying the next key", file=sys.stderr)
                continue
            if e.code not in (429, 500, 502, 503, 504):
                sys.exit(msg)
            # Free tier used up (10/day; failed 5xx calls count too) or upstream down: same voice through Pollinations.
            print(msg.splitlines()[0], "-> Pollinations Gemini TTS fallback", file=sys.stderr)
            return speak_polli(text, out, voice, style)
    part = next(p for p in data["candidates"][0]["content"]["parts"] if "inlineData" in p)["inlineData"]
    rate = part.get("mimeType", "").split("rate=")[-1] if "rate=" in part.get("mimeType", "") else "24000"
    pcm = base64.b64decode(part["data"])
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", rate, "-ac", "1", "-i", "-",
                    "-af", "highpass=f=80,loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "48000", "-ac", "2", str(out)],
                   input=pcm, check=True)
    print(out)


def speak_polli(text: str, out: Path, voice=CHANNEL_VOICE, style=CHANNEL_STYLE):
    """Gemini Flash TTS through Pollinations (paid, ~$0.02 per minute of speech). Key: $POLLINATIONS_KEY,
    ~/.pollinations-key, or the cloud proxy. Same Charon voice, newer model: score it with voice_profile.py."""
    kf = Path.home() / ".pollinations-key"
    key = os.environ.get("POLLINATIONS_KEY") or (kf.read_text().strip() if kf.exists() else "")
    body = {"model": POLLI_MODEL, "voice": voice, "input": text, "instructions": f"Say {style}", "response_format": "wav"}
    req = urllib.request.Request("https://gen.pollinations.ai/v1/audio/speech", data=json.dumps(body).encode(), method="POST",
                                 headers={"content-type": "application/json", **({"authorization": f"Bearer {key}"} if key else {})})
    try:
        with urllib.request.urlopen(req, timeout=600) as r:
            wav = r.read()
    except urllib.error.HTTPError as e:
        sys.exit(f"Pollinations TTS HTTP {e.code}: {e.read().decode('utf-8', 'replace')[:400]}")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "-", "-af", "highpass=f=80,loudnorm=I=-16:TP=-1.5:LRA=11",
                    "-ar", "48000", "-ac", "2", str(out)], input=wav, check=True)
    print(out)


if __name__ == "__main__":
    args = sys.argv[1:]
    if args and args[0] == "--polli":   # go straight to the Pollinations fallback
        speak_polli(Path(args[1]).read_text(encoding="utf-8").strip(), Path(args[2]), *args[3:5])
    else:
        speak(Path(args[0]).read_text(encoding="utf-8").strip(), Path(args[1]), *args[2:4])
