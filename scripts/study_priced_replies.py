"""Offline priced responses to HU flop and turn bets. Only an explicit --fill may fetch."""

import argparse
import json
import time
from collections import Counter, defaultdict

from scripts.study_equity import _cache_path, cached_solution
from scripts.study_family_points import (
    _Batch,
    _batch_options,
    _BudgetReached,
    _provider,
    _reader_sources,
    _write,
)
from src.study.course import postflop_params
from src.study.priced_replies import TIERS, reply_plan, verify_reply


def _options(argv):
    parser = argparse.ArgumentParser(description=__doc__, allow_abbrev=False)
    parser.add_argument(
        "--street",
        choices=("flop", "turn"),
        help="Filter by the current betting street.",
    )
    parser.add_argument(
        "--tier",
        action="append",
        choices=TIERS,
        default=[],
        help="Repeatable. Lessons first, then other primary prices by joint street "
        "weight (high >=5%%, mid 1–5%%, rare <1%%). Cross selects a different "
        "price when card removal reverses the ranking.",
    )
    parser.add_argument(
        "--price",
        action="append",
        default=[],
        metavar="PARENT=CODE",
        help="Exact bet at a published street opening, e.g. c30-BTN-7d6c5c-X=R3.15. "
        "Repeatable. Explicit prices take precedence.",
    )
    args = _batch_options(parser, argv, minimum_interval=20)
    if args.fill and not args.tier and not args.price:
        parser.error("--fill requires at least one --tier or --price")
    if not args.stage_dir:
        args.stage_dir = args.cache_dir / ".priced-replies"
    return args


def _preview(args, read):
    prior = args.study_dir / "priced-replies.json"
    published = json.loads(prior.read_text()) if prior.exists() else {}

    def cached(node):
        return _cache_path(args.cache_dir, postflop_params(node)).is_file()

    entries, closed = reply_plan(
        _reader_sources(args.study_dir, include_families=True),
        read,
        street=args.street,
        tiers=args.tier,
        prices=args.price,
        include_cached=cached if args.output else None,
    )
    pending, nodes = [], {}
    counts = defaultdict(Counter)
    for quote in entries:
        if quote.thin:
            status = "thin-" + quote.thin
        else:
            try:
                raw = read(quote.node)
            except FileNotFoundError:
                if quote.published or quote.key in published:
                    raise ValueError(
                        f"Missing published cache entry: {quote.key}"
                    ) from None
                pending.append(quote)
                status = "missing"
            else:
                verified = verify_reply(quote, raw, read(quote.parent))
                status = "published" if quote.published else "cached"
                if quote.key in published and published[quote.key] != verified:
                    raise ValueError(f"Published response changed at {quote.key}")
                if not quote.published:
                    nodes[quote.key] = verified
        counts[(quote.node["street"], quote.tier)][status] += 1
        if args.details:
            print(
                quote.node["street"],
                quote.tier,
                status,
                quote.node["parent"] + "=" + quote.code,
                quote.node["actor"],
                f"{quote.weight:.6%}",
                "primary" if quote.primary else "alternate",
                quote.key,
            )
    if args.details:
        for key in closed:
            print("no bet", key)
    for (street, tier), counter in sorted(counts.items()):
        print(street, tier, dict(counter))
    print(
        f"Total {len(entries)} prices, {len(pending)} missing, {len(closed)} check-only parents",
        flush=True,
    )
    return pending, nodes


def main(argv=None, *, provider=_provider, wait=time.sleep):
    args = _options(argv)

    def read(node):
        return cached_solution(args.cache_dir, **postflop_params(node))

    pending, nodes = _preview(args, read)
    if args.output:
        saved = json.loads(args.output.read_text()) if args.output.exists() else {}
        if saved.keys() - nodes.keys() or any(nodes[k] != v for k, v in saved.items()):
            raise ValueError(
                "Refusing to remove or change a previously exported response"
            )
        _write(args.output, nodes)
        print(f"Exported {len(nodes)} verified responses")
    if not args.fill or not pending:
        return
    batch = _Batch(args, provider, wait)
    for quote in pending:
        previous = read(quote.parent)
        try:
            raw = batch.fetch(quote)
        except _BudgetReached:
            print("Request limit reached. Resume with the same filters.")
            break
        try:
            verified = verify_reply(quote, raw, previous)
        except ValueError as exc:
            batch.reject(quote, exc)
            raise
        batch.persist(quote, raw, verified)
    print(f"Requests this run: {batch.count}", flush=True)


if __name__ == "__main__":
    main()
