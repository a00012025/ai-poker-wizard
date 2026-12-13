"""Recorded GTOW rows and synthetic game points for replay."""

import json

from tests.regression.harness import FIXTURES_DIR


def _load_fix(name):
    return json.loads((FIXTURES_DIR / "gtow" / name).read_text())


def _archive(prefix):
    rows = _load_fix("list_rows.json")
    row, = (r for key, r in rows.items() if key.startswith(prefix))
    return row, _load_fix(f"detail_{prefix}.json")


def _point(street, pos, code, size=0):
    return {"gametype": "MTTGeneral", "real_game": {
                "current_street": {"type": street}, "board": "Kc6c2d"},
            "real_game_action": {"position": pos, "code": code, "betsize": str(size)}}
