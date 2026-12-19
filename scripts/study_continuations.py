"""Read only local cached solutions. Set GTO_CACHE_DIR to select a library."""

import json
from pathlib import Path

from src.gtow.cache import SENTINEL, get
from src.study.continuations import expand


def cached(params):
    result = get("spot_solution", params)
    return None if result is SENTINEL else result


def main():
    folder = Path("cloudflare/study")
    base = {}
    for name in ("nodes", "duels", "blinds", "squeeze", "depths"):
        base.update(json.loads((folder / f"{name}.json").read_text()))
    rows = dict(expand(base, cached))
    print("additional exact branches", len(rows))
    (folder / "continuations.json").write_text(
        json.dumps(rows, allow_nan=False, separators=(",", ":")) + "\n"
    )


if __name__ == "__main__":
    main()
