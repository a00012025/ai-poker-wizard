"""Replay private files offline to verify and export exact HU deal weights."""

import argparse
import json
from functools import partial
from pathlib import Path

from scripts.study_equity import SOURCES, cached_solution
from src.study.deals import READER_TABLES, build_deals


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cache-dir", type=Path, required=True)
    parser.add_argument("--study-dir", type=Path, default=Path("cloudflare/study"))
    parser.add_argument(
        "--output", type=Path, default=Path("cloudflare/study/deals.json")
    )
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args(argv)

    def source(name):
        return json.loads((args.study_dir / f"{name}.json").read_text())

    sources = {name: source(name) for name in SOURCES}
    published = {name: source(name) for name in READER_TABLES}
    deals = build_deals(sources, published, partial(cached_solution, args.cache_dir))
    data = json.dumps(deals, allow_nan=False, separators=(",", ":")) + "\n"
    prior = args.output.read_text() if args.output.exists() else ""
    if prior != data:
        if args.check:
            raise ValueError("Published deals differ from the exact replay")
        if prior and json.loads(prior).keys() - deals.keys():
            raise ValueError("Refusing to remove an existing deal")
        args.output.write_text(data)
    print(f"{'Verified' if args.check else 'Exported'} {len(deals)} heads-up deals")


if __name__ == "__main__":
    main()
