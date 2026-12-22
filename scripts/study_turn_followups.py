"""Replay HU turn cards offline. Only an explicitly limited --fill may request them."""

import argparse
import json
import time
from collections import Counter

from scripts.study_equity import PRICE_INPUTS, cached_solution, read_sources
from scripts.study_family_points import (
    _Batch,
    _batch_options,
    _BudgetReached,
    _provider,
    _write,
)
from src.study.course import postflop_params
from src.study.turn_followups import scan
from src.study.turn_routes import TIERS


def _options(argv):
    parser = argparse.ArgumentParser(description=__doc__, allow_abbrev=False)
    parser.add_argument(
        "--tier",
        choices=TIERS,
        action="append",
        default=[],
        help="Default: first/core/kings. Opt in to families (9c across all flops) "
        "or compare (contrasting turn cards at c30-BTN) or check-raise "
        "(Ks7d2h9c after a called check-raise on six lines). Repeatable. "
        "Use selected alone for named lines, one board and explicit flop actions.",
    )
    parser.add_argument("--line", action="append", default=[], help="e.g. c30-BTN")
    parser.add_argument(
        "--board",
        action="append",
        default=[],
        help="A representative flop, or a single public flop for --tier selected.",
    )
    parser.add_argument("--branch", choices=("xx", "call"))
    parser.add_argument(
        "--turn",
        action="append",
        default=[],
        help="Choose turn cards outside the legacy waves, e.g. 6c. Repeatable.",
    )
    parser.add_argument(
        "--flop-actions",
        action="append",
        default=[],
        help="For selected or to override families/compare, give e.g. X-X, R1.9-C, "
        "X-R1.9-C or X-R1.9-R7.1-C. Otherwise select the largest joint called "
        "opening bet. Repeatable.",
    )
    args = _batch_options(parser, argv, minimum_interval=20)
    if args.fill and not args.tier:
        parser.error("--fill requires a --tier")
    if not args.stage_dir:
        args.stage_dir = args.cache_dir / ".turn-followups"
    return args


def _sources(folder):
    inputs = (*PRICE_INPUTS, "duels", "blinds")
    if (folder / "priced-replies.json").exists():
        inputs += ("priced-replies",)
    _, base = read_sources(folder, inputs)
    target = folder / "turn-followups.json"
    prior = json.loads(target.read_text()) if target.exists() else {}
    return base, prior


def _summary(states, details):
    if details:
        for s in states:
            stage = "flop-wager" if s.status == "needs-price" else "flop-complete"
            route = s.route
            print(
                s.status,
                s.key,
                s.actor,
                f"{stage}={s.flop_weight:.6%}",
                f"{route.label}/{route.board}/{route.flop}/{route.turn}",
                s.boundary,
            )
    for s in states:
        if s.status == "thin":
            print(f"{s.key}: {s.actor} has no compatible holding >= 0.005")
    print("Total", len(states), dict(Counter(s.status for s in states)), flush=True)


def main(argv=None, *, provider=_provider, wait=time.sleep):
    args = _options(argv)
    base, prior = _sources(args.study_dir)
    filters = {
        "tiers": args.tier,
        "lines": args.line,
        "boards": args.board,
        "branch": args.branch,
        "turns": args.turn,
        "flop_actions": args.flop_actions,
    }

    def read(node):
        return cached_solution(args.cache_dir, **postflop_params(node))

    if args.output and args.output.exists():
        saved = json.loads(args.output.read_text())
        if any(prior[key] != saved[key] for key in prior.keys() & saved.keys()):
            raise ValueError("Conflicting published turns")
        prior.update(saved)
    states, nodes = scan(
        base, read, published=prior, replay_published=bool(args.output), **filters
    )
    _summary(states, args.details)
    if args.output:
        if not prior.items() <= nodes.items():
            raise ValueError("Refusing to remove or change a published turn")
        _write(args.output, prior | nodes)
        print(f"Exported {len(nodes) - len(prior)} additional turn decisions")
    if not args.fill or not any(s.status == "missing" for s in states):
        return
    batch = _Batch(args, provider, wait)
    try:
        scan(
            base,
            read,
            published=prior,
            **filters,
            fetch=batch.fetch,
            persist=batch.persist,
            reject=batch.reject,
        )
    except _BudgetReached:
        print("Request limit reached. Resume with the same filters.")
    print(f"Requests this run: {batch.count}", flush=True)


if __name__ == "__main__":
    main()
