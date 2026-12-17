"""Narration for the online-money / creator-economy channel (approved tone D, 2026-12-17; replaced tone A, which sounded like news reading).
Same voice as the science videos (Gemini TTS "Algenib"), Gemini only, no fallback.
Usage: python3 longform/tts_money.py take.txt take.wav
Takes: no digits or symbols (see monetization-safe skill). Always transcribe the result: Gemini sometimes reads
the style text aloud at the start; re-record if so. Check pitch with reels/audio/voice_profile.py (~111 Hz)."""
import subprocess
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "reels"))
import tts  # noqa: E402

STYLE = "like a friendly YouTube mentor sharing a secret with his viewers, animated, curious and upbeat, natural and casual"
SPEED = 1.0    # tone D already runs ~2.85 words/s (faster than the approved sped-up tone A at 2.7); raise via atempo if it drags

if __name__ == "__main__":
    tts.speak_polli = lambda *a, **k: sys.exit("gemini failed (no fallback)")
    out = Path(sys.argv[2])
    raw = out.with_name(out.stem + "-raw" + out.suffix)
    tts.speak(Path(sys.argv[1]).read_text().strip(), raw, "Algenib", STYLE)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-af", f"atempo={SPEED}", str(out)], check=True)
    raw.unlink()
