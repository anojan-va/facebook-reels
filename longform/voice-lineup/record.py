"""Tutorial-tone (tone D) lineup of every Gemini TTS male voice in Google AI Studio.
Usage: python3 record.py [voice ...]   -> <voice>.wav"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "reels"))
import tts  # noqa: E402
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from tts_money import STYLE  # noqa: E402

MALE = {"Puck": "upbeat", "Charon": "informative", "Fenrir": "excitable", "Orus": "firm", "Enceladus": "breathy",
        "Iapetus": "clear", "Umbriel": "easy-going", "Algieba": "smooth", "Algenib": "gravelly",
        "Rasalgethi": "informative", "Alnilam": "firm", "Schedar": "even", "Achird": "friendly",
        "Zubenelgenubi": "casual", "Sadachbia": "lively", "Sadaltager": "knowledgeable"}
TEXT = ("This is {v}. What if you could edit a whole video just by telling your computer what you want? "
        "No timeline, no keyframes. Step one, installation. Go to antigravity dot google, hit download, "
        "and grab the installer for your system. Now here's where it gets fun.")
tts.speak_polli = lambda *a, **k: sys.exit("gemini failed (no fallback)")
for v in sys.argv[1:] or MALE:
    if not Path(f"{v}.wav").exists():
        tts.speak(TEXT.format(v=v), Path(f"{v}.wav"), v, STYLE)
        print(v, flush=True)
