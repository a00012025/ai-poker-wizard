"""Export the teaching examples missing from the baseline study library."""

import json
from pathlib import Path

from src.gtow.api import get_spot_solution
from src.gtow.owner_token import bootstrap_owner_db_token
from src.study.foundations import expand
from src.study.report_pacing import paced


def main():
    folder = Path("cloudflare/study")
    path = folder / "foundations.json"
    base = {}
    for name in ("nodes", "blinds", "duels", "tournament", "benchmarks"):
        base.update(json.loads((folder / (name + ".json")).read_text()))
    output = json.loads(path.read_text()) if path.exists() else {}
    conflicts = base.keys() & output.keys()
    if conflicts:
        raise ValueError(
            f"Foundation checkpoint shadows source nodes: {sorted(conflicts)}"
        )
    base.update(output)
    client = None

    def fetch(**params):
        nonlocal client
        if client is None:
            if not bootstrap_owner_db_token():
                raise RuntimeError("Local GTOW identity unavailable")
            client = paced(
                get_spot_solution,
                notify=lambda delay: print("429 waiting", delay, flush=True),
            )
        return client(**params)

    for key, node in expand(base, fetch):
        output[key] = node
        tmp = path.with_suffix(".tmp")
        tmp.write_text(
            json.dumps(output, allow_nan=False, separators=(",", ":")) + "\n"
        )
        tmp.replace(path)
        print(len(output), key, node["actor"], node["line"], flush=True)


if __name__ == "__main__":
    main()
