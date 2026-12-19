"""Rebuild public MTT tree parameters offline with python -m scripts.study_catalogue."""

import argparse
import json
from pathlib import Path

from src.study.catalogue import build_catalogue


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Check the export without writing")
    args = parser.parse_args()
    path = Path("cloudflare/study/solutions.json")
    trees = build_catalogue(json.loads(Path(".game_modes_cache.json").read_bytes()))
    if not trees:
        raise SystemExit("No subscribed eight-seat MTT solutions in the local catalogue")
    payload = json.dumps(trees, allow_nan=False, separators=(",", ":")) + "\n"
    if args.check:
        if not path.is_file() or path.read_text() != payload:
            raise SystemExit(f"Stale or missing {path}")
    else:
        path.write_text(payload)
    count = sum(len(t["solutions"]) for t in trees)
    print(f"{len(trees)} game types, {count} MTT solutions")


if __name__ == "__main__":
    main()
