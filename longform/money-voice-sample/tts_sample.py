"""Voice samples for the online-money / creator-economy channel: same Gemini voice (Algenib), tutorial-insider tone.
Usage: python3 tts_sample.py script.txt out.wav A|B
Always transcribe the result: Gemini sometimes reads the style text aloud at the start (seen with B) - re-record then."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "reels"))
import tts  # noqa: E402

STYLES = {
    "A": ("as a confident, trustworthy YouTube creator-economy expert explaining something important to a friend who "
          "wants to make money online: clear and conversational, calm authority, warm but direct, medium pace, "
          "slight emphasis on key numbers and words, a short pause before each reveal, never hypey or salesy"),
    "B": ("as an energetic, sharp YouTube creator-economy insider breaking news to fellow creators: urgent but "
          "controlled, conversational, slightly faster pace, punchy emphasis on numbers and twists, a knowing tone "
          "on the reveals, like a mentor who has seen it all, never shouting"),
}
tts.speak_polli = lambda *a, **k: sys.exit("gemini failed (no fallback)")
tts.speak(Path(sys.argv[1]).read_text().strip(), Path(sys.argv[2]), "Algenib", STYLES[sys.argv[3]])
