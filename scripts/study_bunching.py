"""Build the offline CO fold-conditioning lessons.

From the repository root, with a C++20 compiler on PATH:
  uv run python -m scripts.study_bunching --verify
  uv run python -m scripts.study_bunching --checks --verify
Use --output to compare another deterministic run without replacing the lesson.
"""

import argparse
import json
from pathlib import Path

from src.study.bunching import CHECKS, study

FOLDER = Path("cloudflare/study")


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--extra",
        type=Path,
        action="append",
        default=[],
        help="Further exported nodes keyed by ID, e.g. the cold folds",
    )
    parser.add_argument("--output", type=Path)
    parser.add_argument(
        "--checks", action="store_true", help="Export additional blocker checks to fold-checks.json"
    )
    parser.add_argument(
        "--verify",
        action="store_true",
        help="Cross-check with uniform hidden pairs and actual fold likelihoods",
    )
    args = parser.parse_args(argv)
    nodes = {}
    for path in [FOLDER / f"{k}.json" for k in ("nodes", "duels", "branches")] + args.extra:
        for key, node in json.loads(path.read_bytes()).items():
            if key in nodes:
                raise ValueError(f"Duplicate node ID {key} in {path}")
            nodes[key] = node
    output = args.output or FOLDER / ("fold-checks.json" if args.checks else "bunching.json")
    results = {}
    for hero in CHECKS if args.checks else ("AJo",):
        result = results[hero] = study(nodes, hero=hero, verify=args.verify)
        for seat, spot in result["spots"].items():
            end = spot["steps"][-1]
            print(
                *([hero] if args.checks else []),
                f"{seat} {spot['base']:.5%} -> {end['equity']:.5%} +/- {end['margin']:.5%}",
                "unknown:",
                ", ".join(spot["missing"]) or "none",
                flush=True,
            )
    data = results if args.checks else results["AJo"]
    output.write_text(json.dumps(data, separators=(",", ":"), allow_nan=False) + "\n")


if __name__ == "__main__":
    main()
