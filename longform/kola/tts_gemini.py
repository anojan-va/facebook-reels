"""Record one take with Gemini TTS only (no Pollinations fallback: its Algenib sounds like another narrator).
Kola video: a curious investigator laying out evidence to a friend (deep, low, steady voice; an 'excited' brief
raised the pitch on the lightning video); the host take (take10) is personal and conversational.
Usage: python3 tts_gemini.py take.txt take.wav"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "reels"))
import tts  # noqa: E402

STYLE = ("as a curious, warm investigator laying out evidence to a friend over coffee, with a deep, low, steady voice, "
         "relaxed unhurried pace, full voice, never whispering, never shouting, quietly fascinated, "
         "a little dry humour, slowing down slightly on the big numbers")
HOST = ("as yourself, the channel host, speaking honestly and personally to one viewer, relaxed and warm, "
        "deep steady voice, conversational, a little smile in the voice")
stem = Path(sys.argv[1]).stem
style = HOST if stem.startswith("take10") else STYLE
tts.speak_polli = lambda *a, **k: sys.exit("gemini failed (no fallback)")
tts.speak(Path(sys.argv[1]).read_text().strip(), Path(sys.argv[2]), "Algenib", style)
