"""Record one take with Gemini TTS only (no Pollinations fallback: its Algenib sounds like another narrator).
Lightning video: an excited, slightly nerdy friend who just found this out (full voice, never whispering);
the host take (take11) is personal and conversational.
Usage: python3 tts_gemini.py take.txt take.wav"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "reels"))
import tts  # noqa: E402

STYLE = ("as a curious, enthusiastic friend telling an amazing true story, with a deep, low, steady voice, "
         "relaxed unhurried pace, full voice, never whispering, never shouting, quiet excitement rather than hype, "
         "short pauses before each surprise, a smile on the funny lines")
HOST = ("as yourself, the channel host, speaking honestly and personally to one viewer, relaxed and warm, "
        "conversational, a little smile in the voice")
stem = Path(sys.argv[1]).stem
style = HOST if stem.startswith("take11") else STYLE
tts.speak_polli = lambda *a, **k: sys.exit("gemini failed (no fallback)")
tts.speak(Path(sys.argv[1]).read_text().strip(), Path(sys.argv[2]), "Algenib", style)
