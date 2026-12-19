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


def split_catalog(path: Path):
    modes = json.loads(path.read_bytes())
    rows = {mode["name"]: _encode(mode).decode("ascii") for mode in modes}
    if not rows or len(rows) != len(modes):
        raise ValueError("Expected a nonempty solver catalog with unique mode names")
    return _encode(list(visible_modes(modes))), rows


def build_catalog(path: Path) -> bytes:
    """Standalone catalog for the range worker and offline solver replays."""
    index, rows = split_catalog(path)
    return f"INDEX = {index!r}\nROWS = {rows!r}\n".encode()
