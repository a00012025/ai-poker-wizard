"""Replay 20bb or 25bb Chip EV calls after a squeeze without network access.

uv run python -m scripts.study_squeeze_overcall
uv run python -m scripts.study_squeeze_overcall --verify
uv run python -m scripts.study_squeeze_overcall --quarter --verify
uv run python -m scripts.study_squeeze_overcall --backjam
"""

import argparse
import json
from pathlib import Path

from src.study import squeeze_overcall, squeeze_quarter
from src.study.lesson_actions import include_rare_responses

ROOT = Path("cloudflare/study")


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--verify", action="store_true", help="Compare without writing")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument(
        "--quarter", action="store_true", help="25bb opener vs CO, SB, BB"
    )
    mode.add_argument(
        "--backjam",
        nargs="?",
        type=int,
        const=squeeze_quarter.SAMPLES,
        metavar="SAMPLES",
        help="Print 25bb BB 88/99 vs HJ by UTG reply without writing",
    )
    args = parser.parse_args(argv)
    if args.backjam is not None and args.verify:
        parser.error("--backjam is read-only and has no saved breakdown to verify")
    quarter = args.quarter or args.backjam is not None
    module = squeeze_quarter if quarter else squeeze_overcall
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
    if quarter:
        excerpts = (ROOT / "content/preflop/rare-responses.json").read_bytes()
        nodes = include_rare_responses(nodes, json.loads(excerpts))
    if args.backjam is not None:
        result = squeeze_quarter.replay_backjam(nodes, samples=args.backjam)
        print(json.dumps(result, indent=2, allow_nan=False))
        return
    name = "squeeze-quarter" if args.quarter else "squeeze-overcall"
    output = ROOT / "content/preflop" / f"{name}.json"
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
