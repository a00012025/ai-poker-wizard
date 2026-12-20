"""Replay HU 9c turns offline. Only an explicitly limited --fill may request them."""

import argparse
import json
import time
from collections import Counter

from scripts.study_equity import cached_solution
from scripts.study_family_points import (
    _Batch,
    _batch_options,
    _BudgetReached,
    _provider,
    _reader_sources,
    _write,
)
from src.study.course import postflop_params
from src.study.turn_followups import FLOPS, KINGS, TIERS, scan


def _options(argv):
    parser = argparse.ArgumentParser(description=__doc__, allow_abbrev=False)
    parser.add_argument(
        "--tier",
        choices=TIERS,
        action="append",
        default=[],
        help="First wave with existing flop parents, core A62/765 comparisons, "
        "or paired K72 textures at BTN 20/30/50bb. Repeatable.",
    )
    parser.add_argument("--line", action="append", default=[], help="e.g. c30-BTN")
    parser.add_argument("--board", choices=FLOPS + KINGS, action="append", default=[])
    parser.add_argument("--branch", choices=("xx", "call"))
    args = _batch_options(parser, argv, minimum_interval=20)
    if args.fill and not args.tier:
        parser.error("--fill requires a --tier")
    if not args.stage_dir:
        args.stage_dir = args.cache_dir / ".turn-followups"
    return args


def _sources(folder):
    base = _reader_sources(folder, include_families=True)
    prices = folder / "priced-replies.json"
    if prices.exists():
        replies = json.loads(prices.read_text())
        if base.keys() & replies.keys():
            raise ValueError("Duplicate price IDs")
        base.update(replies)
    target = folder / "turn-followups.json"
    prior = json.loads(target.read_text()) if target.exists() else {}
    return base, prior


def _summary(states, details):
    if details:
        for s in states:
            stage = "flop-bet" if s.status == "needs-price" else "flop-complete"
            print(s.status, s.key, s.actor, f"{stage}={s.flop_weight:.6%}", s.boundary)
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
    }

    def read(node):
        return cached_solution(args.cache_dir, **postflop_params(node))

    states, nodes = scan(base, read, published=prior, **filters)
    _summary(states, args.details)
    if args.output:
        saved = json.loads(args.output.read_text()) if args.output.exists() else {}
        for old in (prior, saved):
            if old.keys() - nodes.keys() or any(nodes[k] != v for k, v in old.items()):
                raise ValueError("Refusing to remove or change a published turn")
        _write(args.output, nodes)
        print(f"Exported {len(nodes)} additional turn decisions")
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
