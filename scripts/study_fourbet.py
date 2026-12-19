"""Rebuild the 80bb MTT lessons with python -m scripts.study_fourbet."""

import json
from pathlib import Path

from src.gtow.api import get_spot_solution
from src.gtow.owner_token import bootstrap_owner_db_token
from src.study.fourbet import build_fourbet


def main():
    if not bootstrap_owner_db_token():
        raise RuntimeError("Local GTOW identity unavailable")
    duels = json.loads(Path("cloudflare/study/duels.json").read_text())
    nodes = build_fourbet(get_spot_solution, duels)
    payload = json.dumps(nodes, allow_nan=False, separators=(",", ":"))
    Path("cloudflare/study/fourbet.json").write_text(payload + "\n")
    print(f"Exported {len(nodes)} four-bet teaching nodes")


if __name__ == "__main__":
    main()
