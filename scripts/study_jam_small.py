"""Rebuild the short-stack BB evidence locally with a C++20 compiler.

uv run --offline python -m scripts.study_jam_small --verify
uv run --offline python -m scripts.study_jam_small --depth 2 --verify
uv run --offline python -m scripts.study_jam_small --depth 3 --verify
uv run --offline python -m scripts.study_jam_small --depth 6 --verify
uv run --offline python -m scripts.study_jam_small --depth 9 --verify
"""

import argparse
import json
from pathlib import Path

from src.study.jam_small import GAMES, study

FOLDER = Path("cloudflare/study")
FILES = {
    2: "tiny-blinds-two.json",
    3: "tiny-blinds-three.json",
    4: "jam-small-bunching.json",
    6: "tiny-blinds-folds.json",
    9: "tiny-blinds-nine.json",
}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path)
    parser.add_argument(
        "--depth", type=int, choices=GAMES, default=4, help="Chips in bb (default 4)"
    )
    parser.add_argument(
        "--verify",
        action="store_true",
        help="Cross-check with independently seeded deals",
    )
    args = parser.parse_args()
    nodes = json.loads((FOLDER / "depths.json").read_bytes())
    data = study(nodes, depth=args.depth, verify=args.verify)
    target = args.output or FOLDER / "content/preflop" / FILES[args.depth]
    target.write_text(json.dumps(data, separators=(",", ":"), allow_nan=False) + "\n")


if __name__ == "__main__":
    main()
