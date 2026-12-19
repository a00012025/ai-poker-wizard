"""Export heads-up equity charts. Supply --cache-dir for strictly offline replay."""

import argparse
import json
from functools import partial
from pathlib import Path

from src.gtow.cache import _cache_key
from src.study.equity import build_equity, build_suits


def cached_solution(directory, **params):
    """Read only this replay directory, even on a miss or expired negative."""
    path = directory / (_cache_key("spot_solution", params) + ".json")
    entry = json.loads(path.read_text())
    return None if entry["is_null"] else entry["response"]


def publish(folder, documents, *, check):
    """Validate both exports before touching either published file."""
    updates = {}
    for name, result in documents.items():
        path = folder / f"{name}.json"
        saved = json.loads(path.read_text()) if path.exists() else {}
        lost = saved.keys() - result.keys()
        if lost:
            raise ValueError(f"Would remove published {name}: {sorted(lost)}")
        if saved != result:
            if check:
                raise ValueError(f"{name} differs from the replayed solutions")
            updates[path] = (
                json.dumps(result, allow_nan=False, separators=(",", ":")) + "\n"
            )
    for path, text in updates.items():
        path.write_text(text)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--cache-dir", type=Path, help="Replay solver files without GTOW"
    )
    parser.add_argument(
        "--check", action="store_true", help="Verify offline, no writes"
    )
    args = parser.parse_args()
    if args.check and not args.cache_dir:
        parser.error("--check requires --cache-dir")
    missing = []
    if args.cache_dir:
        fetch = partial(cached_solution, args.cache_dir)
    else:
        from src.gtow.api import get_spot_solution
        from src.gtow.owner_token import bootstrap_owner_db_token
        from src.study.report_pacing import paced

        if not bootstrap_owner_db_token():
            raise RuntimeError("Local GTOW identity unavailable")
        fetch = paced(get_spot_solution)

    folder = Path("cloudflare/study")
    nodes = {}
    for name in ("nodes", "fourbet", "foundations"):
        nodes.update(json.loads((folder / f"{name}.json").read_text()))
    entries = build_equity(nodes, fetch, missing=missing if args.cache_dir else None)
    suits = build_suits(nodes, fetch)
    if missing:
        print(f"No cached solution for {len(missing)}: " + ", ".join(missing))
    publish(folder, {"equity": entries, "suits": suits}, check=args.check)
    print(
        f"{'Verified' if args.check else 'Exported'} {len(entries)} equity comparisons"
    )


if __name__ == "__main__":
    main()
