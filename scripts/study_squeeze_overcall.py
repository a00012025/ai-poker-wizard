"""Replay Chip EV openers calling a 20bb or 25bb squeeze without network access.

uv run python -m scripts.study_squeeze_overcall
uv run python -m scripts.study_squeeze_overcall --verify
uv run python -m scripts.study_squeeze_overcall --quarter --verify
"""

import argparse
import json
from pathlib import Path

from src.study import squeeze_overcall, squeeze_quarter
from src.study.lesson_actions import include_rare_responses

ROOT = Path("cloudflare/study")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--verify", action="store_true", help="Compare without writing")
    parser.add_argument(
        "--quarter", action="store_true", help="25bb opener vs CO, SB, BB"
    )
    args = parser.parse_args()
    module = squeeze_quarter if args.quarter else squeeze_overcall
    name = "squeeze-quarter" if args.quarter else "squeeze-overcall"
    output = ROOT / "content/preflop" / f"{name}.json"
    nodes = {}
    for name in (
        "nodes",
        "duels",
        "depths",
        "squeeze",
        "continuations",
        "lesson-actions",
    ):
        source = json.loads((ROOT / f"{name}.json").read_bytes())
        for key in module.KEYS:
            if key not in source:
                continue
            if key in nodes:
                raise ValueError(f"Duplicate node {key}")
            nodes[key] = source[key]
    if args.quarter:
        excerpts = (ROOT / "content/preflop/rare-responses.json").read_bytes()
        nodes = include_rare_responses(nodes, json.loads(excerpts))
    data = module.study(nodes)
    text = (
        json.dumps(data, ensure_ascii=False, allow_nan=False, separators=(",", ":"))
        + "\n"
    )
    if args.verify:
        if output.read_text() != text:
            raise SystemExit(f"{output} differs from the fresh run")
    else:
        output.write_text(text)
    print(
        f"{output} with {data['samples']:,} accepted deals per hand, reply and fold mode"
    )
    if args.quarter:
        for seat, table in data["tables"].items():
            print(f"Opener vs {seat} jam, reconstructed call values in bb")
            for hand, ev in table["prices"].items():
                print(f"{hand} {ev['known']:.4f} [{ev['low']:.4f}, {ev['high']:.4f}]")
        return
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
