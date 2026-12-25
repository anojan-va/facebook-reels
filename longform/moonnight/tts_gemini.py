"""Record one take with Gemini TTS only (no Pollinations fallback: its Algenib sounds like another narrator).
Moon-night video: a warm, playful guide talking a friend through a survival challenge (deep, low, steady voice;
an 'excited' brief raised the pitch on the lightning video); the host take (take8) is personal and conversational.
Usage: python3 tts_gemini.py take.txt take.wav"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "reels"))
import tts  # noqa: E402

STYLE = ("as a warm, playful guide talking a friend through a tense survival challenge, with a deep, low, steady voice, "
         "relaxed unhurried pace, full voice, never whispering, never shouting, a little dry humour, "
         "a short pause after each 'pause and pick', calm and serious on the dangerous parts")
HOST = ("as yourself, the channel host, speaking honestly and personally to one viewer, relaxed and warm, "
        "deep steady voice, conversational, a little smile in the voice")
stem = Path(sys.argv[1]).stem
style = HOST if stem.startswith("take8") else STYLE
tts.speak_polli = lambda *a, **k: sys.exit("gemini failed (no fallback)")
tts.speak(Path(sys.argv[1]).read_text().strip(), Path(sys.argv[2]), "Algenib", style)
