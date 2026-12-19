"""GTO API cache backed by process memory and persistent local files.

The cache is deliberately independent of Supabase: solver responses are large,
immutable by cache key, and are part of the owner's portable personal solve
library. Worker operations use an isolated memory cache discarded after each request.
"""
from contextlib import contextmanager
from contextvars import ContextVar
import hashlib
import json
import logging
import math
import os
import tempfile
import time
from pathlib import Path


def _sanitize_json(obj):
    """Recursively replace NaN/Inf floats so persisted JSON stays portable."""
    if isinstance(obj, float) and not math.isfinite(obj):
        return None
    if isinstance(obj, dict):
        return {k: _sanitize_json(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [_sanitize_json(v) for v in obj]
    return obj


logger = logging.getLogger("poker_bot")

SENTINEL = object()  # distinguishes "not in cache" from "cached None"

# L1: hot entries for this Python process.
# Both tiers use the same timestamp so a process restart never renews a miss.
_mem: dict[str, dict] = {}
_NEGATIVE_TTL_SECONDS = float(os.getenv("GTO_NEGATIVE_CACHE_TTL_SECONDS", "3600"))

# L2: durable host storage.  An override is useful for tests and maintenance
# tools; production uses the local CLI cache directory.
_CACHE_DIR = Path(
    os.getenv("GTO_CACHE_DIR", Path(__file__).resolve().parents[2] / ".gto_cache")
)

_FIXTURE_DIR: Path | None = None
_operation = ContextVar("operation_cache", default=None)


@contextmanager
def operation_cache():
    """Isolate one browser request, including asyncio.to_thread solver work."""
    marker = _operation.set({})
    try:
        yield
    finally:
        _operation.reset(marker)


@contextmanager
def snapshot_replay(fixtures: Path):
    """CLI only. Solver threads share frozen fixtures and a separate local cache."""
    global _CACHE_DIR, _FIXTURE_DIR, _mem
    original = _CACHE_DIR, _FIXTURE_DIR, _mem
    home = Path(os.environ.get("XDG_CACHE_HOME") or Path.home() / ".cache")
    _CACHE_DIR, _FIXTURE_DIR, _mem = home / "ai-poker-wizard" / "snapshots", fixtures, {}
    try:
        yield
    finally:
        _CACHE_DIR, _FIXTURE_DIR, _mem = original


_PARAM_KEYS = [
    "gametype", "depth", "stacks", "preflop_actions",
    "board", "flop_actions", "turn_actions", "river_actions",
]


def _cache_key(function: str, params: dict) -> str:
    canonical = function + "|" + "|".join(
        str(params.get(k, "")) for k in _PARAM_KEYS
    )
    return hashlib.sha256(canonical.encode()).hexdigest()


def _write_local(key: str, data: dict) -> None:
    """Atomically persist one sanitized response beside its destination."""
    temp_path: Path | None = None
    try:
        _CACHE_DIR.mkdir(parents=True, exist_ok=True)
        cache_file = _CACHE_DIR / f"{key}.json"
        with tempfile.NamedTemporaryFile(
            mode="w", encoding="utf-8", dir=_CACHE_DIR,
            prefix=f".{key}.", suffix=".tmp", delete=False,
        ) as f:
            temp_path = Path(f.name)
            json.dump(data, f, allow_nan=False, separators=(",", ":"))
            f.flush()
            os.fsync(f.fileno())
        os.replace(temp_path, cache_file)
    except Exception as e:
        logger.warning(f"gto_cache: local write failed: {e}")
        if temp_path is not None:
            try:
                temp_path.unlink(missing_ok=True)
            except OSError:
                pass


def get(function: str, params: dict, bypass_cache: bool = False):
    """Return the cached response, None for a recent negative, or SENTINEL on miss."""
    # Forced retries may refresh live responses, never immutable replay fixtures.
    if bypass_cache and _FIXTURE_DIR is None:
        return SENTINEL
    key = _cache_key(function, params)
    if (local := _operation.get()) is not None:
        return local.get(key, SENTINEL)
    entry = _mem.get(key)
    try:
        if entry is None:
            path = _CACHE_DIR / f"{key}.json"
            if _FIXTURE_DIR is not None and (fixture := _FIXTURE_DIR / path.name).is_file():
                path = fixture
            entry = json.loads(path.read_text())
        if entry["is_null"]:
            cached_at = entry.get("cached_at")
            if _FIXTURE_DIR is None and (
                cached_at is None or time.time() - float(cached_at) >= _NEGATIVE_TTL_SECONDS
            ):
                _mem.pop(key, None)
                return SENTINEL
            response = None
        else:
            response = entry["response"]
    except FileNotFoundError:
        return SENTINEL
    except (OSError, ValueError, TypeError, KeyError) as exc:
        logger.warning("gto_cache: local read failed: %s", exc)
        return SENTINEL
    _mem[key] = entry
    return response


def put(function: str, params: dict, response: dict | None):
    """Store the same sanitized entry in memory and durable local storage."""
    key = _cache_key(function, params)
    if (local := _operation.get()) is not None:
        local[key] = _sanitize_json(response)
        return
    entry = ({"is_null": True, "cached_at": time.time()} if response is None else
             {"is_null": False, "response": _sanitize_json(response)})
    _mem[key] = entry
    _write_local(key, entry)


def entry_count() -> int:
    """Count complete cache entries without opening their large JSON payloads."""
    try:
        return sum(
            1 for entry in os.scandir(_CACHE_DIR)
            if entry.is_file() and len(entry.name) == 69
            and entry.name.endswith(".json")
        )
    except FileNotFoundError:
        return 0
    except OSError as e:
        logger.warning(f"gto_cache: count failed: {e}")
        return 0
