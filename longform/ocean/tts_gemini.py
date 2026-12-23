"""Record one take with Gemini TTS only (no Pollinations fallback: its Algenib sounds like another narrator).
Ocean video: warm, curious documentary storyteller (a 'hushed' brief made Gemini whisper); the host take (take10) is personal and conversational.
Usage: python3 tts_gemini.py take.txt take.wav"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "reels"))
import tts  # noqa: E402

STYLE = ("as a warm, curious documentary storyteller with a deep voice, telling a friend an amazing true story, "
         "full voice, never whispering, lively natural pace, short pauses before each surprise")
HOST = ("as yourself, the channel host, speaking honestly and personally to one viewer, relaxed and warm, "
        "conversational, a little smile in the voice")
stem = Path(sys.argv[1]).stem
style = HOST if stem.startswith("take10") else STYLE
tts.speak_polli = lambda *a, **k: sys.exit("gemini failed (no fallback)")
tts.speak(Path(sys.argv[1]).read_text().strip(), Path(sys.argv[2]), "Algenib", style)
