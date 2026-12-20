"""Build the offline CO AJo fold-conditioning lesson.

From the repository root, with a C++20 compiler on PATH:
  uv run python -m scripts.study_bunching --verify
Use --output to compare another deterministic run without replacing the lesson.
"""

import argparse
import json
from pathlib import Path

from src.study.bunching import study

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
    parser.add_argument("--output", type=Path, default=FOLDER / "bunching.json")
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
    result = study(nodes, verify=args.verify)
    args.output.write_text(json.dumps(result, separators=(",", ":"), allow_nan=False) + "\n")
    for seat, spot in result["spots"].items():
        end = spot["steps"][-1]
        print(
            f"{seat} {spot['base']:.5%} -> {end['equity']:.5%} +/- {end['margin']:.5%}",
            "unknown:",
            ", ".join(spot["missing"]) or "none",
        )


if __name__ == "__main__":
    main()
