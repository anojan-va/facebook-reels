"""Narration for the online-money / creator-economy channel (approved tone A, 2026-12-17).
Same voice as the science videos (Gemini TTS "Algenib"), Gemini only, no fallback.
Usage: python3 longform/tts_money.py take.txt take.wav
Takes: no digits or symbols (see monetization-safe skill). Always transcribe the result: Gemini sometimes reads
the style text aloud at the start; re-record if so. Check pitch with reels/audio/voice_profile.py (~104 Hz)."""
import subprocess
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "reels"))
import tts  # noqa: E402

STYLE = ("as a confident, trustworthy YouTube creator-economy expert explaining something important to a friend who "
         "wants to make money online: clear and conversational, calm authority, warm but direct, medium pace, "
         "slight emphasis on key numbers and words, a short pause before each reveal, never hypey or salesy")
SPEED = 1.12   # user: tone A "seems slow" -> 12% faster (pitch kept, ffmpeg atempo); ~2.7 words/s

if __name__ == "__main__":
    tts.speak_polli = lambda *a, **k: sys.exit("gemini failed (no fallback)")
    out = Path(sys.argv[2])
    raw = out.with_name(out.stem + "-raw" + out.suffix)
    tts.speak(Path(sys.argv[1]).read_text().strip(), raw, "Algenib", STYLE)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-af", f"atempo={SPEED}", str(out)], check=True)
    raw.unlink()
