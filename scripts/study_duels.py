"""python -m scripts.study_duels --lines /tmp/study-duel-lines.json"""

import argparse
import json
from pathlib import Path

from src.gtow.api import get_spot_solution
from src.gtow.owner_token import bootstrap_owner_db_token
from src.study.lines import heads_up


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--lines", type=Path, help="Input for scripts.study_matchups")
    args = parser.parse_args()
    if not bootstrap_owner_db_token():
        raise RuntimeError("Local GTOW identity unavailable")
    study = Path("cloudflare/study")
    base = json.loads((study / "nodes.json").read_text())
    duels = {}
    lines = []
    for depth in (30, 50, 20, 80):
        lines.extend(heads_up(depth, base, get_spot_solution, duels))
        print(
            depth,
            "bb cumulative",
            len(duels),
            "nodes,",
            len(lines),
            "paths",
            flush=True,
        )
    (study / "duels.json").write_text(
        json.dumps(duels, allow_nan=False, separators=(",", ":")) + "\n"
    )
    if args.lines:
        args.lines.write_text(json.dumps(lines, allow_nan=False) + "\n")


if __name__ == "__main__":
    main()
