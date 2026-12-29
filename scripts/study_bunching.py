"""Build the offline CO, BTN and blind fold-conditioning lessons.

From the repository root, with a C++20 compiler on PATH:
  uv run python -m scripts.study_bunching --verify
  uv run python -m scripts.study_bunching --checks --verify
  uv run python -m scripts.study_bunching --last-call --verify
  uv run python -m scripts.study_bunching --button --verify
  uv run python -m scripts.study_bunching --blind --verify
  uv run python -m scripts.study_bunching --blind-thirty --verify
  uv run python -m scripts.study_bunching --blind-sixty --verify
  uv run python -m scripts.study_bunching --bubble --verify
  uv run python -m scripts.study_bunching --button-return --verify
  uv run python -m scripts.study_bunching --symmetric-return --verify
  uv run python -m scripts.study_bunching --button-reshove --verify
  uv run python -m scripts.study_bunching --blind-reraise --verify
  uv run python -m scripts.study_bunching --five-jam --verify
  uv run python -m scripts.study_bunching --big-seventeen --verify
  uv run python -m scripts.study_bunching --early-shove --verify
  uv run python -m scripts.study_bunching --blind-minraise --verify
  uv run python -m scripts.study_bunching --short-return --verify
  uv run python -m scripts.study_bunching --short-queen --verify
  uv run python -m scripts.study_bunching --equal-return --verify
  uv run python -m scripts.study_bunching --covering-blind --verify
Use --output to compare another deterministic run without replacing the lesson.
"""

import argparse
import json
from pathlib import Path

from src.study.blind_reraise import study as blind_reraise_study
from src.study.blind_sixty import study as blind_sixty_study
from src.study.blind_thirty import study as blind_thirty_study
from src.study.bubble_showdown import (
    bubble_study,
    button_return_study,
    short_blind_study,
    symmetric_return_study,
)
from src.study.bunching import CHECKS, blind_study, button_study, study
from src.study.button_reshove import study as reshove_study
from src.study.five_jam import study as five_jam_study
from src.study.moved_big_seventeen import study as big_seventeen_study
from src.study.short_return import study as short_return_study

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
    variant.add_argument(
        "--last-call", action="store_true", help="Print 50bb HJ AQs vs SB jam without updating the site"
    )
    variant.add_argument("--early-shove", action="store_true", help="Six folds to UTG+1 at 2–9bb")
    variant.add_argument("--blind-minraise", action="store_true", help="6bb SB opens to 2bb and calls")
    variant.add_argument("--five-jam", action="store_true", help="Track the 26bb UTG+1 shove with 55")
    variant.add_argument("--big-seventeen", action="store_true", help="CO or BTN faces a 17bb BB")
    variant.add_argument("--short-return", action="store_true", help="UTG through HJ call the 17bb BB")
    variant.add_argument("--short-queen", action="store_true", help="KQs vs the 25bb HJ three-bet")
    variant.add_argument("--symmetric-return", action="store_true", help="20bb CO and BTN vs BB shove in ICM")
    variant.add_argument("--equal-return", action="store_true", help="20bb BB vs BTN 4bet jam in ICM and PKO")
    variant.add_argument("--covering-blind", action="store_true", help="34bb BB faces a 36bb SB at 180 left in PKO")
    variant.add_argument("--blind", action="store_true", help="Study the last 3bb after six folds")
    variant.add_argument("--blind-thirty", action="store_true", help="Compare 30bb SB open jams")
    variant.add_argument("--blind-sixty", action="store_true", help="BB calls 49bb after a SB 4bet shove")
    variant.add_argument("--blind-reraise", action="store_true", help="Study blind reraises with 152 left")
    variant.add_argument("--button-return", action="store_true", help="Compare calls of the BB shove at 12bb")
    variant.add_argument("--button-reshove", action="store_true", help="Who folds to a 12bb BTN shove?")
    variant.add_argument("--bubble", action="store_true", help="BTN, SB and BB vs CO at 152 left, including splits")
    variant.add_argument("--short-blind", action="store_true", help="15bb BB calls the 20bb button at 152 left")
    variant.add_argument("--short-bounty", action="store_true", help="15bb BB vs the 40bb cutoff in PKO at 152 left")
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
    if args.last_call:
        names += ("lesson-actions",)
    if args.early_shove:
        names = ("depths",)
    if args.blind_minraise:
        names = ("depths", "blinds", "branches")
    if args.five_jam:
        names = ("benchmarks", "open-defences", "further-actions", "lesson-actions")
    if args.big_seventeen:
        names = ("benchmarks", "final-actions", "lesson-actions", "tournament")
    if args.short_return:
        names = ("depths", "branches")
    if args.short_queen:
        names = ("depths", "branches", "continuations", "lesson-actions")
    if args.equal_return or args.covering_blind:
        names = ("knockouts", "lesson-actions")
    if args.blind:
        names = ("foundations", "branches")
    if args.blind_thirty:
        names = ("nodes", "blinds", "cold-actions", "approach-actions")
    if args.blind_sixty:
        names = ("depths", "blinds", "branches")
    if args.blind_reraise:
        names = ("lesson-actions", "tournament")
    if args.bubble:
        names = ("foundations", "branches", "lesson-actions", "tournament")
    if args.short_blind:
        names = ("tournament", "further-actions")
    if args.short_bounty:
        names = ("knockouts", "lesson-actions")
    if args.button_return or args.button_reshove:
        names = ("field-tables", "final-actions", "tournament", "lesson-actions")
    if args.symmetric_return:
        names = ("approach-depths",)
    for path in [FOLDER / f"{k}.json" for k in names] + args.extra:
        for key, node in json.loads(path.read_bytes()).items():
            if key in nodes:
                raise ValueError(f"Duplicate node ID {key} in {path}")
            nodes[key] = node
    if args.last_call:
        from src.study.squeeze_last_call import study as last_call_study

        data = last_call_study(nodes, verify=args.verify)
        name = None
    elif args.early_shove:
        from src.study.open_folds import opening_study

        data = opening_study(nodes, cross_check=args.verify)
        name = "content/preflop/short-open-folds.json"
    elif args.blind_minraise:
        from src.study.blind_minraise import study

        data = study(nodes, verify=args.verify)
        name = "content/preflop/blind-two-folds.json"
    elif args.blind_thirty:
        data = blind_thirty_study(nodes, verify=args.verify)
        name = "content/preflop/blind-thirty-folds.json"
    elif args.big_seventeen:
        data = big_seventeen_study(nodes, verify=args.verify)
        name = "content/preflop/moved-big-seventeen-folds.json"
    elif args.short_return:
        data = short_return_study(nodes, verify=args.verify)
        name = "content/preflop/short-return-folds.json"
    elif args.short_queen:
        from src.study.short_queen import study as queen_study

        data = queen_study(nodes, verify=args.verify)
        name = "content/preflop/short-return-queen.json"
    elif args.covering_blind:
        from src.study.covering_blind import study as covering_study

        data = covering_study(nodes, verify=args.verify)
        name = "content/pko/covering-blind-folds.json"
    elif args.symmetric_return:
        data = symmetric_return_study(nodes, verify=args.verify)
        name = "course/icm/symmetric-returns.json"
    elif args.equal_return:
        from src.study.equal_return import study as equal_study

        data = equal_study(nodes, verify=args.verify)
        name = "content/pko/equal-return-folds.json"
    elif args.five_jam:
        data = five_jam_study(nodes, verify=args.verify)
        name = "content/pko/five-jam-folds.json"
    elif args.blind_reraise:
        data = blind_reraise_study(nodes, verify=args.verify)
        name = "content/icm/blind-reraise-folds.json"
    elif args.button_reshove:
        data = reshove_study(nodes, verify=args.verify)
        name = "content/icm/button-reshove-folds.json"
    elif args.button_return:
        data = button_return_study(nodes, verify=args.verify)
        name = "content/icm/button-return-folds.json"
    elif args.short_blind or args.short_bounty:
        data = short_blind_study(nodes, pko=args.short_bounty, verify=args.verify)
        name = "content/pko/short-bounty-folds.json" if args.short_bounty else "content/icm/short-blind-folds.json"
    elif args.button or args.blind or args.blind_sixty or args.bubble:
        if args.bubble:
            study_seat, name = bubble_study, "bubble-folds.json"
        elif args.blind:
            study_seat, name = blind_study, "blind-folds.json"
        elif args.blind_sixty:
            study_seat, name = blind_sixty_study, "content/preflop/blind-sixty-folds.json"
        else:
            study_seat, name = button_study, "button-folds.json"
        data = study_seat(nodes, verify=args.verify)
        for key in ("hands", "eights", "duel"):
            if key not in data:
                continue
            for hero, case in data[key].items():
                last = case["steps"][-1]
                print(
                    f"{hero} vs {key}: {case['base']:.5%} -> {last['equity']:.5%} +/- {last['margin']:.5%}"
                )
    else:
        data = _cutoff(nodes, args)
        name = "fold-checks.json" if args.checks else "bunching.json"
    output = args.output or (FOLDER / name if name else None)
    if output is None:
        print(json.dumps(data, indent=2, allow_nan=False))
        return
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
