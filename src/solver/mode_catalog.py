"""Package public solver configuration for a memory-limited Python Worker."""
from base64 import b64decode, b64encode
import json
from pathlib import Path
import zlib


def visible_modes(modes):
    for mode in modes:
        if not mode["name"].startswith("MTTGeneral_ICM"):
            continue
        if any(not game.get("info", {}).get("hidden") for game in mode["game_modes"]):
            yield {"name": mode["name"], "players": mode.get("players"), "info": mode.get("info", {})}


def _encode(value):
    raw = json.dumps(value, separators=(",", ":"), allow_nan=False).encode()
    return b64encode(zlib.compress(raw, level=9))


def decode(payload):
    return json.loads(zlib.decompress(b64decode(payload)))


def build_catalog(path: Path) -> bytes:
    """Return the source for src/solver/_catalog.py. No per-user records are included."""
    modes = json.loads(path.read_bytes())
    rows = {mode["name"]: _encode(mode) for mode in modes}
    if not rows or len(rows) != len(modes):
        raise ValueError("Expected a nonempty solver catalog with unique mode names")
    index = _encode(list(visible_modes(modes)))
    return f"INDEX = {index!r}\nROWS = {rows!r}\n".encode()
