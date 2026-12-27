"""Rebuild the 20bb BTN vs blind squeeze evidence without network access.

uv run python -m scripts.study_squeeze_overcall
uv run python -m scripts.study_squeeze_overcall --verify
"""

import argparse
import json
from pathlib import Path

from src.study.squeeze_overcall import KEYS, study

ROOT = Path("cloudflare/study")
OUTPUT = ROOT / "content/preflop/squeeze-overcall.json"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--verify", action="store_true", help="Compare without writing")
    args = parser.parse_args()
    nodes = {}
    for name in ("nodes", "duels", "squeeze", "lesson-actions"):
        source = json.loads((ROOT / f"{name}.json").read_bytes())
        for key in KEYS:
            if key not in source:
                continue
            if key in nodes:
                raise ValueError(f"Duplicate node {key}")
            nodes[key] = source[key]
    data = study(nodes)
    text = (
        json.dumps(data, ensure_ascii=False, allow_nan=False, separators=(",", ":"))
        + "\n"
    )
    if args.verify:
        if OUTPUT.read_text() != text:
            raise SystemExit(f"{OUTPUT} differs from the fresh run")
    else:
        OUTPUT.write_text(text)
    print(
        f"{OUTPUT} with {data['samples']:,} accepted deals per hand, reply and fold mode"
    )
    folded = data["foldedBlockers"]
    print(
        f"SB overcall after five folds: {folded['batches']} batches of "
        f"{folded['perBatch']:,} hidden deals per hand, seed {folded['seed']}"
    )
    for hand, row in folded["hands"].items():
        base = data["blockers"][hand]["callKnown"]
        print(
            f"{hand} exact base {base:.5%}, conditioned {row['callKnown']:.5%} "
            f"± {100 * row['margin95']['callKnown']:.5f} pp (95%)"
        )


if __name__ == "__main__":
    main()
