"""Rebuild BTN finish probabilities locally without fetching any solutions.

From the project root:
  uv run python -m scripts.study_button_prize
  uv run python -m scripts.study_button_prize --verify
"""

import argparse
import json
from pathlib import Path

from src.study.button_prize import study, symmetric_race

OUTPUT = Path("cloudflare/study/content/icm/button-prize-stages.json")
SYMMETRIC = Path("cloudflare/study/course/icm/reshove-finishes.json")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--modes", type=Path, default=Path(".game_modes_cache.json"))
    parser.add_argument("--output", type=Path)
    parser.add_argument("--symmetric", action="store_true", help="BTN opens 2bb, BB jams 20bb")
    parser.add_argument("--verify", action="store_true")
    args = parser.parse_args()
    output = args.output or (SYMMETRIC if args.symmetric else OUTPUT)
    if output.resolve() == args.modes.resolve():
        parser.error("Output must differ from the local catalogue")
    build = symmetric_race if args.symmetric else study
    data = build(json.loads(args.modes.read_bytes()))
    if args.verify:
        if json.loads(output.read_bytes()) != data:
            raise SystemExit("Published button finish probabilities differ")
    else:
        output.write_text(
            json.dumps(data, allow_nan=False, separators=(",", ":")) + "\n"
        )
    print(output)


if __name__ == "__main__":
    main()
