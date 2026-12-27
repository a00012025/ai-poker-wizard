"""Regenerate 20bb BTN back-jam showdowns offline.

uv run python -m scripts.study_squeeze_backjam
uv run python -m scripts.study_squeeze_backjam --verify
"""

import argparse
import json
from pathlib import Path

from src.study.squeeze_backjam import KEYS, study

ROOT = Path("cloudflare/study")
OUTPUT = ROOT / "content/preflop/squeeze-backjam.json"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--verify", action="store_true", help="Compare without writing")
    args = parser.parse_args()
    nodes = {}
    for name in ("nodes", "duels", "squeeze", "lesson-actions"):
        source = json.loads((ROOT / f"{name}.json").read_bytes())
        for key in source.keys() & set(KEYS):
            if key in nodes:
                raise ValueError(f"Duplicate decision {key}")
            nodes[key] = source[key]
    data = study(nodes)
    text = (
        json.dumps(data, ensure_ascii=False, allow_nan=False, separators=(",", ":"))
        + "\n"
    )
    if args.verify:
        if OUTPUT.read_text() != text:
            raise SystemExit(f"{OUTPUT} differs from the fresh replay")
    else:
        OUTPUT.write_text(text)
    print(
        f"{OUTPUT} with {data['samples']:,} accepted deals per hand, scenario and fold mode"
    )


if __name__ == "__main__":
    main()
