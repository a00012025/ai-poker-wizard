"""Offline priced responses to HU flop and turn bets. Only an explicit --fill may fetch."""

import argparse
import json
import time
from collections import Counter, defaultdict

from scripts.study_equity import PRICE_INPUTS, _cache_path, cached_solution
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
        "price when card removal reverses the ranking. Alternate selects all "
        "non-primary bets. Use --street turn to include all follow-up turns.",
    )
    parser.add_argument(
        "--min-weight",
        type=float,
        default=0.0,
        help="Minimum joint street probability for new tier picks, e.g. 0.1 for "
        "10%%, including the prior check. Exact prices and replays are exempt.",
    )
    parser.add_argument(
        "--price",
        action="append",
        default=[],
        metavar="PARENT=CODE",
        help="Exact bet or raise at a published decision, e.g. c30-BTN-7d6c5c-X=R3.15 "
        "or f80-hj-co-Qh8d7h-vs-R11p5=RAI. Repeatable. New raises require "
        "an explicit price; tiers select only opening bets.",
    )
    args = _batch_options(parser, argv, minimum_interval=20)
    if not 0 <= args.min_weight <= 1:
        parser.error("--min-weight must be between 0 and 1")
    if args.fill and not args.tier and not args.price:
        parser.error("--fill requires at least one --tier or --price")
    if not args.stage_dir:
        args.stage_dir = args.cache_dir / ".priced-replies"
    return args


def _existing(path):
    return json.loads(path.read_text()) if path and path.exists() else {}


def _preview(args, read):
    published = _existing(args.study_dir / "priced-replies.json")
    saved = _existing(args.output)
    if any(published[k] != saved[k] for k in published.keys() & saved.keys()):
        raise ValueError("Previously exported response differs from published data")
    published.update(saved)
    base = _reader_sources(args.study_dir, PRICE_INPUTS)
    turns = _existing(args.study_dir / "turn-followups.json")

    def cached(node):
        return _cache_path(args.cache_dir, postflop_params(node)).is_file()

    entries, closed = reply_plan(
        base,
        read,
        street=args.street,
        tiers=args.tier,
        prices=args.price,
        include_cached=cached if args.output else None,
        min_weight=args.min_weight,
        turns=turns,
        published=published,
    )
    pending, nodes = [], {}
    counts = defaultdict(Counter)
    for quote in entries:
        released = quote.published or quote.key in published
        # Keep marginal branches out of automatic fetches. A reviewed,
        # cached bet can still be replayed with fractional opponent rows.
        if quote.thin and not (
            quote.thin == "bettor" and (released or cached(quote.node))
        ):
            status = "thin-" + quote.thin
        else:
            try:
                raw = read(quote.node)
            except FileNotFoundError:
                if released:
                    raise ValueError(
                        f"Missing published cache entry: {quote.key}"
                    ) from None
                pending.append(quote)
                status = "missing"
            else:
                verified = verify_reply(quote, raw, read(quote.parent))
                status = "published" if released else "cached"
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
    if published.keys() - nodes.keys():
        raise ValueError("Refusing to remove a previously exported response")
    if args.details:
        for key in closed:
            print("no bet", key)
    for (street, tier), counter in sorted(counts.items()):
        print(street, tier, dict(counter))
    print(
        f"Total {len(entries)} prices, {len(pending)} missing, {len(closed)} check-only parents",
        flush=True,
    )
    # Keep the established order while appending only newly verified prices.
    return pending, published | nodes


def main(argv=None, *, provider=_provider, wait=time.sleep):
    args = _options(argv)

    def read(node):
        return cached_solution(args.cache_dir, **postflop_params(node))

    pending, nodes = _preview(args, read)
    if args.output:
        # A full replay can take a while. Recheck both the source and the
        # destination before replacing either with a potentially older set.
        for path in {args.output, args.study_dir / "priced-replies.json"}:
            if any(k not in nodes or nodes[k] != v for k, v in _existing(path).items()):
                raise ValueError("Refusing to remove or change an exported response")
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
