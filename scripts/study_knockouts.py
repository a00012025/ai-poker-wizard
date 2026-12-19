"""Build the matched knockout study nodes with python -m scripts.study_knockouts."""

import argparse
import json
from pathlib import Path

from src.study.access import preflop_client
from src.study.knockouts import configurations, knockout_spots


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--check", action="store_true", help="Replay only saved nodes offline"
    )
    parser.add_argument("--catalog-only", action="store_true")
    args = parser.parse_args()
    folder = Path("cloudflare/study")
    path = folder / "knockouts.json"
    regular = json.loads((folder / "icm.json").read_text())
    tables = configurations(
        json.loads(Path(".game_modes_cache.json").read_text()), regular
    )
    if not tables:
        raise RuntimeError("No matching PKO tables")
    print(len(tables), "matched tables", flush=True)
    if args.catalog_only:
        for t in tables:
            print(
                t["id"],
                t["mode"],
                t["field"],
                t["stage"],
                t["remaining"],
                t["track"],
                t["stacks"][0],
            )
        return

    base = {}
    for name in ("nodes", "blinds", "squeeze", "continuations"):
        existing = json.loads((folder / f"{name}.json").read_text())
        base.update({k: n for k, n in existing.items() if n["mode"] == "PKO"})
    output = json.loads(path.read_text()) if path.exists() else {}
    if base.keys() & output.keys():
        raise ValueError("PKO checkpoint shadows a published decision")
    base.update(output)
    client = None

    def fetch(**params):
        nonlocal client
        if args.check:
            raise ValueError(f"Missing PKO decision: {params}")
        if client is None:
            client = preflop_client()
        return client(params)

    for key, node in knockout_spots(tables, base, fetch):
        output[key] = node
        tmp = path.with_suffix(".tmp")
        tmp.write_text(
            json.dumps(output, allow_nan=False, separators=(",", ":")) + "\n"
        )
        tmp.replace(path)
        print(len(output), key, flush=True)
    print(
        len(output),
        "new PKO study nodes including ICM controls,",
        len(base),
        "including prior study data",
        flush=True,
    )


if __name__ == "__main__":
    main()
