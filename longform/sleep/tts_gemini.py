"""Record one take with Gemini TTS only (no Pollinations fallback: its Algenib sounds like another narrator).
Sleep video: a calm storyteller reading through an old case file with a friend, late at night (deep, low, steady
voice); the host take (take10) is personal and conversational.
Usage: python3 tts_gemini.py take.txt take.wav"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "reels"))
import tts  # noqa: E402

STYLE = ("as a calm, warm storyteller reading through an old case file with a friend late at night, with a deep, low, "
         "steady voice, relaxed unhurried pace, full voice, never whispering, never shouting, quietly gripped by the story, "
         "a touch of dry humour, more serious on the medical parts")
HOST = ("as yourself, the channel host, speaking honestly and personally to one viewer, relaxed and warm, "
        "deep steady voice, conversational, a little smile in the voice")
stem = Path(sys.argv[1]).stem
style = HOST if stem.startswith("take10") else STYLE
tts.speak_polli = lambda *a, **k: sys.exit("gemini failed (no fallback)")
tts.speak(Path(sys.argv[1]).read_text().strip(), Path(sys.argv[2]), "Algenib", style)
