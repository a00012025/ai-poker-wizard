"""Export rounded player equities for the selected heads-up boards."""

import json
from pathlib import Path

from src.gtow.api import get_spot_solution
from src.gtow.owner_token import bootstrap_owner_db_token
from src.study.equity import build_equity, build_suits


def main():
    if not bootstrap_owner_db_token():
        raise RuntimeError("Local GTOW identity unavailable")
    folder = Path("cloudflare/study")
    nodes = json.loads((folder / "nodes.json").read_text()) | json.loads(
        (folder / "fourbet.json").read_text()
    )
    entries = build_equity(nodes, get_spot_solution)
    (folder / "equity.json").write_text(
        json.dumps(entries, allow_nan=False, separators=(",", ":")) + "\n"
    )
    suits = build_suits(nodes, get_spot_solution)
    (folder / "suits.json").write_text(
        json.dumps(suits, allow_nan=False, separators=(",", ":")) + "\n"
    )
    print(f"Exported {len(entries)} equity comparisons")


if __name__ == "__main__":
    main()
