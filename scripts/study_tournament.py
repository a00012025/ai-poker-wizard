"""Export regular MTT first-in ranges and their BB continuations, resumably."""

import argparse
import json
from pathlib import Path

from src.gtow.api import get_spot_solution
from src.gtow.owner_token import bootstrap_owner_db_token
from src.solver.icm_modes import _load_game_modes
from src.study.icm import benchmarks, tournament_spots
from src.study.report_pacing import paced


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--benchmarks", action="store_true")
    args = parser.parse_args()
    if not bootstrap_owner_db_token():
        raise RuntimeError("Local GTOW identity unavailable")
    folder = Path("cloudflare/study")
    path = folder / "tournament.json"
    tables = json.loads((folder / "icm.json").read_text())
    if args.benchmarks:
        tables = list(benchmarks(tables, _load_game_modes()))
        path = folder / "benchmarks.json"
    base = {}
    for name in ("nodes", "blinds", "squeeze", "continuations"):
        base.update(json.loads((folder / (name + ".json")).read_text()))
    output = json.loads(path.read_text()) if path.exists() else {}
    base.update(output)
    fetch = paced(
        get_spot_solution,
        notify=lambda delay: print("429 waiting", delay, flush=True),
        interval=5 if args.benchmarks else 2,
    )
    for key, node in tournament_spots(tables, base, fetch):
        output[key] = node
        tmp = path.with_suffix(".tmp")
        tmp.write_text(
            json.dumps(output, allow_nan=False, separators=(",", ":")) + "\n"
        )
        tmp.replace(path)
        print(len(output), key, node["line"][0], flush=True)


if __name__ == "__main__":
    main()
