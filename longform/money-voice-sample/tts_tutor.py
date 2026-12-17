"""Tutorial-host tone tests (user: tone A sounded like news reading). Usage: python3 tts_tutor.py script.txt out.wav C|D"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "reels"))
import tts  # noqa: E402

STYLES = {
    "C": "like an excited YouTube tutorial creator talking to his viewers, expressive and lively, big smile, varied intonation",
    "D": "like a friendly YouTube mentor sharing a secret with his viewers, animated, curious and upbeat, natural and casual",
}
tts.speak_polli = lambda *a, **k: sys.exit("gemini failed (no fallback)")
tts.speak(Path(sys.argv[1]).read_text().strip(), Path(sys.argv[2]), "Algenib", STYLES[sys.argv[3]])
