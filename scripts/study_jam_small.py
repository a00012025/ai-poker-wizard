"""Rebuild the short-stack BB evidence locally with a C++20 compiler.

uv run --offline python -m scripts.study_jam_small --verify
uv run --offline python -m scripts.study_jam_small --depth 2 --verify
uv run --offline python -m scripts.study_jam_small --depth 3 --verify
uv run --offline python -m scripts.study_jam_small --depth 6 --verify
uv run --offline python -m scripts.study_jam_small --depth 9 --verify
uv run --offline python -m scripts.study_jam_small --button --verify
"""

import argparse
import json
from pathlib import Path

from src.study.jam_small import GAMES, button_study, study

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
    choice = parser.add_mutually_exclusive_group()
    choice.add_argument(
        "--depth", type=int, choices=GAMES, default=4, help="Chips in bb (default 4)"
    )
    choice.add_argument(
        "--button", action="store_true", help="BB against BTN after SB folds at 2–5bb"
    )
    parser.add_argument(
        "--verify",
        action="store_true",
        help="Cross-check with independently seeded deals",
    )
    args = parser.parse_args()
    nodes = json.loads((FOLDER / "depths.json").read_bytes())
    if args.button:
        data = button_study(nodes, verify=args.verify)
        name = "tiny-blinds-button.json"
    else:
        data = study(nodes, depth=args.depth, verify=args.verify)
        name = FILES[args.depth]
    target = args.output or FOLDER / "content/preflop" / name
    target.write_text(json.dumps(data, separators=(",", ":"), allow_nan=False) + "\n")


if __name__ == "__main__":
    main()
