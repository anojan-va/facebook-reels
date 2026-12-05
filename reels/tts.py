"""Record a whole script as ONE Gemini TTS take (one call = one consistent voice).

Usage: python tts.py <script.txt> <out.wav> [voice] [style]
Keys: see gemini_keys.py (one key, or GEMINI_API_KEYS="k1,k2,k3,k4" to rotate when a key hits its daily limit);
with no key set, a Claude cloud network secret for generativelanguage.googleapis.com adds the saved key. Free tier: 3 requests/minute, 10/day.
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

sys.path.insert(0, str(Path(__file__).parent))
import gemini_keys  # noqa: E402

MODEL = "gemini-2.5-flash-preview-tts"
CHANNEL_VOICE = "Charon"
POLLI_MODEL = "google/gemini-3.8-flash-tts"   # fallback when the free Gemini quota is used up
CHANNEL_STYLE = "calm, confident, conversational, slightly slow, like a friendly psychology explainer"


def speak(text: str, out: Path, voice=CHANNEL_VOICE, style=CHANNEL_STYLE):
    body = {"contents": [{"parts": [{"text": f"Say {style}: {text}"}]}],
            "generationConfig": {"responseModalities": ["AUDIO"],
                                 "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}}}
    data, msg = None, ""
    for key in gemini_keys.usable_keys():   # several keys: move on to the next when one hits its daily limit
        req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent",
                                     data=json.dumps(body).encode(), method="POST",
                                     headers={"content-type": "application/json", **({"x-goog-api-key": key} if key else {})})
        try:
            with urllib.request.urlopen(req, timeout=300) as r:
                data = json.loads(r.read())
            break
        except urllib.error.HTTPError as e:
            msg = f"Gemini TTS HTTP {e.code}: {e.read().decode('utf-8', 'replace')[:200]}"
            if e.code == 429:
                print(f"{gemini_keys.label(key)}: {msg.splitlines()[0]} -> next key", file=sys.stderr)
                gemini_keys.mark_used_up(key)
                continue
            if e.code not in (500, 502, 503, 504):
                sys.exit(msg)
            break
    if data is None:
        # All keys used up (10/day each; failed 5xx calls count too) or upstream down: same voice through Pollinations.
        print((msg or "Gemini TTS: every key used up today").splitlines()[0], "-> Pollinations Gemini TTS fallback", file=sys.stderr)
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
