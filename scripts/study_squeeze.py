"""Rebuild three-way preflop lesson data after study_nodes and the HU duels."""

import argparse
import json
from pathlib import Path

from src.gtow.api import get_spot_solution
from src.gtow.owner_token import bootstrap_owner_db_token
from src.study.squeeze import build_squeeze

STUDY = Path("cloudflare/study")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--duels", type=Path, default=STUDY / "duels.json")
    args = parser.parse_args()
    if not bootstrap_owner_db_token():
        raise RuntimeError("Local GTOW identity unavailable")
    nodes = build_squeeze(
        get_spot_solution,
        json.loads((STUDY / "nodes.json").read_text()),
        json.loads(args.duels.read_text()),
    )
    payload = json.dumps(nodes, allow_nan=False, separators=(",", ":"))
    (STUDY / "squeeze.json").write_text(payload + "\n")
    print(f"Exported {len(nodes)} squeeze nodes")


if __name__ == "__main__":
    main()
