"""Rotate several Gemini API keys: when one key's free daily quota is used up (HTTP 429), move on to the next.

Keys, in order of preference (first that is set wins):
  GEMINI_API_KEYS="key1,key2,key3,key4"      comma-separated list
  GEMINI_API_KEY_1 ... GEMINI_API_KEY_9      numbered variables
  GEMINI_API_KEY                             a single key
  ~/.flow-mcp/gemini-key                     a single key in a file
No key at all = send no key header (a Claude cloud network secret then adds its saved key).

Only keys from DIFFERENT Google Cloud projects have separate quotas. Note: in a Claude cloud environment that has a
network secret for generativelanguage.googleapis.com, the proxy replaces any key a script sends, so rotation only
works there after that secret is removed and the keys are set as environment variables instead.

Used-up keys are remembered until the quota resets (midnight Pacific time) in ~/.cache/gemini-key-state.json,
so a later run skips them straight away. Keys are stored there only as short fingerprints, never in full.
"""
import datetime
import hashlib
import json
import os
from pathlib import Path

STATE = Path.home() / ".cache" / "gemini-key-state.json"


def all_keys():
    if os.environ.get("GEMINI_API_KEYS"):
        return [k.strip() for k in os.environ["GEMINI_API_KEYS"].split(",") if k.strip()]
    numbered = [os.environ[f"GEMINI_API_KEY_{i}"] for i in range(1, 10) if os.environ.get(f"GEMINI_API_KEY_{i}")]
    if numbered:
        return numbered
    if os.environ.get("GEMINI_API_KEY"):
        return [os.environ["GEMINI_API_KEY"]]
    kf = Path.home() / ".flow-mcp" / "gemini-key"
    return [kf.read_text().strip()] if kf.exists() else [""]


def _fp(key):
    return hashlib.sha256(key.encode()).hexdigest()[:12] if key else "proxy"


def _today():
    # The free quota resets at midnight Pacific time (UTC-8; UTC-7 in summer, close enough for skipping keys).
    return (datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(hours=8)).date().isoformat()


def _load():
    try:
        st = json.loads(STATE.read_text())
    except (OSError, ValueError):
        st = {}
    return st if st.get("day") == _today() else {"day": _today(), "used_up": []}


def usable_keys():
    """Keys not yet used up today, in order."""
    used = set(_load()["used_up"])
    return [k for k in all_keys() if _fp(k) not in used]


def mark_used_up(key):
    st = _load()
    if _fp(key) not in st["used_up"]:
        st["used_up"].append(_fp(key))
    STATE.parent.mkdir(parents=True, exist_ok=True)
    STATE.write_text(json.dumps(st))


def label(key):
    keys = all_keys()
    return f"key {keys.index(key) + 1}/{len(keys)}" if key in keys and len(keys) > 1 else "key"
