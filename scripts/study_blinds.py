"""Rebuild the blind continuation summaries with python -m scripts.study_blinds."""

import argparse
import json
import time
from pathlib import Path

from src.gtow.api import get_spot_solution
from src.gtow.owner_token import bootstrap_owner_db_token
from src.study.blinds import build_blinds


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--rebuild", action="store_true")
    args = parser.parse_args()
    if not bootstrap_owner_db_token():
        raise RuntimeError("Local GTOW identity unavailable")
    folder = Path("cloudflare/study")
    base = json.loads((folder / "nodes.json").read_text())
    base.update(json.loads((folder / "duels.json").read_text()))
    target = folder / "blinds.json"
    cache = (
        {} if args.rebuild or not target.exists() else json.loads(target.read_text())
    )
    nodes = {}
    for key, node in build_blinds(base, get_spot_solution, cache):
        nodes[key] = node
        if key not in cache:
            print(key, flush=True)
            cache[key] = node
            write(target, cache)
            time.sleep(0.65)
    write(target, nodes)


def write(target, nodes):
    temp = target.with_suffix(".tmp")
    temp.write_text(json.dumps(nodes, allow_nan=False, separators=(",", ":")) + "\n")
    temp.replace(target)


if __name__ == "__main__":
    main()
