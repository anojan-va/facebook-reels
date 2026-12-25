"""Record one take with Gemini TTS only (no Pollinations fallback: its Algenib sounds like another narrator).
Dark-sky video: a thoughtful friend walking someone through a puzzle under the night sky (deep, low, steady voice);
the host take (take10) is personal and conversational.
Usage: python3 tts_gemini.py take.txt take.wav"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "reels"))
import tts  # noqa: E402

STYLE = ("as a thoughtful, warm friend walking someone through a fascinating puzzle under the night sky, with a deep, low, "
         "steady voice, relaxed unhurried pace, full voice, never whispering, never shouting, quietly amazed, "
         "a little dry humour, slowing down on the big reveals")
HOST = ("as yourself, the channel host, speaking honestly and personally to one viewer, relaxed and warm, "
        "deep steady voice, conversational, a little smile in the voice")
stem = Path(sys.argv[1]).stem
style = HOST if stem.startswith("take10") else STYLE
tts.speak_polli = lambda *a, **k: sys.exit("gemini failed (no fallback)")
tts.speak(Path(sys.argv[1]).read_text().strip(), Path(sys.argv[2]), "Algenib", style)
