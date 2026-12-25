"""Record one take with Gemini TTS only (no Pollinations fallback: its Algenib sounds like another narrator).
Animals video: a fun, slightly over-invested sports commentator calling a knockout tournament for a friend (deep, low,
steady voice; an 'excited' brief raised the pitch on the lightning video); the host take (take8) is personal.
Usage: python3 tts_gemini.py take.txt take.wav"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "reels"))
import tts  # noqa: E402

STYLE = ("as a fun, warm sports commentator calling a knockout tournament for a friend, with a deep, low, steady voice, "
         "relaxed confident pace, full voice, never shouting, a smile in the voice, dry humour, "
         "a little drama on the round results but never high-pitched")
HOST = ("as yourself, the channel host, speaking honestly and personally to one viewer, relaxed and warm, "
        "deep steady voice, conversational, a little smile in the voice")
stem = Path(sys.argv[1]).stem
style = HOST if stem.startswith("take8") else STYLE
tts.speak_polli = lambda *a, **k: sys.exit("gemini failed (no fallback)")
tts.speak(Path(sys.argv[1]).read_text().strip(), Path(sys.argv[2]), "Algenib", style)
