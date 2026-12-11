"""Record one take with Gemini TTS only (no Pollinations fallback: its Algenib sounds like another narrator).
Planets video: an enthusiastic space tour guide; the host take (take12) uses a personal, conversational delivery.
Usage: python3 tts_gemini.py take.txt take.wav"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "reels"))
import tts  # noqa: E402

STYLE = ("as an enthusiastic space tour guide with a deep warm voice, full of wonder and a playful sense of humour, "
         "lively pace, a smile in the voice, a short dramatic pause before each surprising fact")
HOST = ("as yourself, the channel host, speaking honestly and personally to one viewer, relaxed and warm, "
        "conversational, natural pace, a little smile in the voice")
stem = Path(sys.argv[1]).stem
style = HOST if stem.startswith("take12") else STYLE
tts.speak_polli = lambda *a, **k: sys.exit("gemini failed (no fallback)")
tts.speak(Path(sys.argv[1]).read_text().strip(), Path(sys.argv[2]), "Algenib", style)
