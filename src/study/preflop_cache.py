"""Exact offline preflop replays for the public study export queues."""

import json

from src.gtow.cache import _cache_key


def cached_preflop(folders, params, skipped):
    filename = _cache_key("spot_solution", params) + ".json"
    for folder in folders:
        path = folder / filename
        try:
            entry = json.loads(path.read_text())
        except FileNotFoundError:
            continue
        except (OSError, ValueError):
            skipped["unreadable local file"] += 1
            continue
        if not isinstance(entry, dict) or not isinstance(entry.get("is_null"), bool):
            skipped["unreadable local file"] += 1
            continue
        raw = entry.get("response")
        if entry["is_null"] or raw is None:
            skipped["cached null (still pending)"] += 1
            continue
        if not isinstance(raw, dict) or not isinstance(raw.get("game"), dict):
            skipped["unreadable local file"] += 1
            continue
        if raw["game"].get("is_hand_spot_substitute") is not False or (
            raw.get("warning") and raw["warning"] != "ZERO_RANGE"
        ):
            skipped["cached warning or substitute"] += 1
            continue
        return raw
    return None
