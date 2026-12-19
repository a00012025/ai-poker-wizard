"""Extend the course one decision at a time with python -m scripts.study_depths."""

import argparse
import json
from pathlib import Path

from src.gtow.api import get_spot_solution
from src.gtow.owner_token import bootstrap_owner_db_token
from src.solver.icm_modes import _load_game_modes
from src.study.depths import extend, schedule
from src.study.report_pacing import paced


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--roots-only", action="store_true")
    parser.add_argument("--limit", type=int)
    args = parser.parse_args()
    if not bootstrap_owner_db_token():
        raise RuntimeError("Local GTOW identity unavailable")
    target = Path("cloudflare/study/depths.json")
    output = json.loads(target.read_text()) if target.exists() else {}
    nodes = dict(output)
    for file in ("nodes.json", "duels.json"):
        nodes.update(json.loads(target.with_name(file).read_text()))

    fetch = paced(
        get_spot_solution,
        notify=lambda delay: print(f"429 · waiting {delay:g}s", flush=True),
    )

    for i, (key, node) in enumerate(
        extend(nodes, schedule(_load_game_modes()), fetch, args.roots_only), 1
    ):
        if node is not None:
            output[key] = node
            tmp = target.with_suffix(".tmp")
            tmp.write_text(
                json.dumps(output, allow_nan=False, separators=(",", ":")) + "\n"
            )
            tmp.replace(target)
        print(i, key, "saved" if node else "unavailable", flush=True)
        if args.limit and i >= args.limit:
            break


if __name__ == "__main__":
    main()
