"""Rebuild selected teaching summaries with python -m scripts.study_nodes."""

import json
from pathlib import Path

from src.gtow.api import get_spot_solution
from src.gtow.owner_token import bootstrap_owner_db_token
from src.study.course import build_course


def main():
    if not bootstrap_owner_db_token():
        raise RuntimeError("Local GTOW identity unavailable")
    nodes = build_course(get_spot_solution)
    payload = json.dumps(nodes, allow_nan=False, separators=(",", ":"))
    Path("cloudflare/study/nodes.json").write_text(payload + "\n")
    print(f"Exported {len(nodes)} teaching nodes")


if __name__ == "__main__":
    main()
