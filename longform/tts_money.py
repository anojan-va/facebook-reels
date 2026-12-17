"""Narration for the online-money / creator-economy channel (approved tone A, 2026-12-17).
Same voice as the science videos (Gemini TTS "Algenib"), Gemini only, no fallback.
Usage: python3 longform/tts_money.py take.txt take.wav
Takes: no digits or symbols (see monetization-safe skill). Always transcribe the result: Gemini sometimes reads
the style text aloud at the start; re-record if so. Check pitch with reels/audio/voice_profile.py (~104 Hz)."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "reels"))
import tts  # noqa: E402

STYLE = ("as a confident, trustworthy YouTube creator-economy expert explaining something important to a friend who "
         "wants to make money online: clear and conversational, calm authority, warm but direct, medium pace, "
         "slight emphasis on key numbers and words, a short pause before each reveal, never hypey or salesy")
if __name__ == "__main__":
    tts.speak_polli = lambda *a, **k: sys.exit("gemini failed (no fallback)")
    tts.speak(Path(sys.argv[1]).read_text().strip(), Path(sys.argv[2]), "Algenib", STYLE)
