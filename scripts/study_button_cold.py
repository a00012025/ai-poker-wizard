"""Rebuild the offline BB cold four-bet fold estimates with a C++20 compiler.

uv run python -m scripts.study_button_cold
uv run python -m scripts.study_button_cold --verify
uv run python -m scripts.study_button_cold --twenty --verify
"""

import argparse
import json
from pathlib import Path

from src.study import cold_bb
from src.study.button_cold import study

ROOT = Path("cloudflare/study")
OUTPUT = ROOT / "content/icm/button-cold-folds.json"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--verify", action="store_true", help="Compare without writing")
    parser.add_argument(
        "--twenty", action="store_true", help="20bb UTG open and SB 3bet"
    )
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()
    default = ROOT / "content/preflop/cold-bb.json" if args.twenty else OUTPUT
    target = args.output or default
    sources = (
        ("nodes", "duels", "continuations", "lesson-actions")
        if args.twenty
        else (
            "tournament",
            "lesson-actions",
        )
    )
    nodes = {}
    for f in sources:
        for key, node in json.loads((ROOT / f"{f}.json").read_bytes()).items():
            wanted = (
                key in cold_bb.KEYS
                if args.twenty
                else key.startswith(("t11618-", "br-t11618-BTN-R2"))
            )
            if not wanted:
                continue
            if key in nodes:
                raise ValueError(f"Duplicate node {key}")
            nodes[key] = node
    result = cold_bb.study(nodes) if args.twenty else study(nodes)
    text = json.dumps(result, separators=(",", ":"), allow_nan=False) + "\n"
    if args.verify:
        if target.read_text() != text:
            raise SystemExit("Replayed BB fold estimates differ from published data")
    else:
        target.write_text(text)
    print(
        f"{len(result['hands'])} holdings, {result['batches'] * result['perBatch']:,} legal fold draws each"
    )


if __name__ == "__main__":
    main()
