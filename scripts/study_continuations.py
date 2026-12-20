"""Read only local cached solutions. Set GTO_CACHE_DIR to select a library."""

import json
from pathlib import Path

from src.gtow.cache import SENTINEL, get
from src.study.continuations import expand
from src.study.squeeze import expanded_multi


def cached(params):
    result = get("spot_solution", params)
    return None if result is SENTINEL else result


def main():
    folder = Path("cloudflare/study")
    base = {}
    for name in ("nodes", "duels", "blinds", "squeeze", "depths"):
        base.update(json.loads((folder / f"{name}.json").read_text()))
    # Existing full grids are verified by study_squeeze --verify. Keep them
    # as parents, and reserve other collectors' paths without crawling them.
    target = folder / "continuations.json"
    rows = expanded_multi(json.loads(target.read_bytes()) if target.exists() else {})
    branches = json.loads((folder / "branches.json").read_bytes())
    base.update(rows)
    base.update(branches)
    rows.update(expand(base, cached, reserved=branches))
    print("additional exact branches", len(rows))
    target.write_text(
        json.dumps(rows, allow_nan=False, separators=(",", ":")) + "\n"
    )


if __name__ == "__main__":
    main()
