"""Build the offline CO, BTN and blind fold-conditioning lessons.

From the repository root, with a C++20 compiler on PATH:
  uv run python -m scripts.study_bunching --verify
  uv run python -m scripts.study_bunching --checks --verify
  uv run python -m scripts.study_bunching --button --verify
  uv run python -m scripts.study_bunching --blind --verify
Use --output to compare another deterministic run without replacing the lesson.
"""

import argparse
import json
from pathlib import Path

from src.study.bunching import CHECKS, blind_study, button_study, study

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
    variant = parser.add_mutually_exclusive_group()
    variant.add_argument("--blind", action="store_true", help="Study the last 3bb after six folds")
    variant.add_argument(
        "--button",
        action="store_true",
        help="Export the BTN open and BB shove to button-folds.json",
    )
    variant.add_argument(
        "--checks", action="store_true", help="Export additional blocker checks to fold-checks.json"
    )
    parser.add_argument(
        "--verify",
        action="store_true",
        help="Cross-check with uniform hidden pairs and actual fold likelihoods",
    )
    args = parser.parse_args(argv)
    nodes = {}
    names = ("approach-actions", "cold-actions") if args.button else ("nodes", "duels", "branches")
    if args.blind:
        names = ("foundations", "branches")
    for path in [FOLDER / f"{k}.json" for k in names] + args.extra:
        for key, node in json.loads(path.read_bytes()).items():
            if key in nodes:
                raise ValueError(f"Duplicate node ID {key} in {path}")
            nodes[key] = node
    if args.button or args.blind:
        data = (blind_study if args.blind else button_study)(nodes, verify=args.verify)
        name = "blind-folds.json" if args.blind else "button-folds.json"
        for key in ("hands", "eights") if args.button else ("hands",):
            for hero, case in data[key].items():
                last = case["steps"][-1]
                print(
                    f"{hero} vs {key}: {case['base']:.5%} -> {last['equity']:.5%} +/- {last['margin']:.5%}"
                )
    else:
        data = _cutoff(nodes, args)
        name = "fold-checks.json" if args.checks else "bunching.json"
    output = args.output or FOLDER / name
    output.write_text(json.dumps(data, separators=(",", ":"), allow_nan=False) + "\n")


def _cutoff(nodes, args):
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
    return results if args.checks else results["AJo"]


if __name__ == "__main__":
    main()
