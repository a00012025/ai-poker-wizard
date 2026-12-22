"""Plan or replay HU family points offline. Only --fill permits owner-scoped reads."""

import argparse
import json
import os
import time
from collections import Counter
from pathlib import Path
from tempfile import NamedTemporaryFile

from requests import HTTPError

from scripts.study_equity import (
    FAMILY_INPUTS,
    SELECT_INPUTS,
    _verified_cache_entry,
    cached_solution,
    for_study,
    read_sources,
)
from src.gtow.cache import _sanitize_json
from src.study.course import postflop_params
from src.study.family_points import family_plan, scan
from src.study.report_pacing import paced
from src.study.selected_flops import selected_checks, selected_plan


def _provider():
    from src.gtow.owner_token import bootstrap_owner_db_token
    from src.post_session.live_gtow import LiveGTOW

    if not bootstrap_owner_db_token() or not os.getenv("GTOW_USER_ID"):
        raise RuntimeError("Verified GTOW owner unavailable")
    owner = int(os.environ["GTOW_USER_ID"])
    source = LiveGTOW()
    return lambda params: source.fetch(
        owner, "spot-solution", dict(params, stacks="", river_actions="")
    )


def _write(path, data):
    temporary = None
    try:
        with NamedTemporaryFile(mode="w", dir=path.parent, delete=False) as f:
            temporary = Path(f.name)
            json.dump(data, f, separators=(",", ":"), allow_nan=False)
            f.write("\n")
            f.flush()
            os.fsync(f.fileno())
        temporary.replace(path)
    finally:
        if temporary:
            temporary.unlink(missing_ok=True)


class _BudgetReached(Exception):
    pass


class _Batch:
    """Persist the last rate-limit deadline even when it consumes the final attempt."""

    def __init__(self, args, provider, wait):
        self.cache = args.cache_dir
        stage = args.stage_dir or self.cache / ".family-points"
        stage.mkdir(mode=0o700, parents=True, exist_ok=True)
        self.path = stage / "progress.json"
        self.state = (
            json.loads(self.path.read_text())
            if self.path.exists()
            else {"attempts": 0, "completed": {}}
        )
        self.limit = args.limit
        self.count = 0
        self.interval = args.interval
        self.provider = provider
        self.request = None
        self.wait = wait
        self.paced = paced(
            self._attempt,
            interval=self.interval,
            wait=lambda delay: wait(max(delay, self.interval)),
            notify=self._retry,
        )

    def _retry(self, delay):
        delay = max(self.interval, delay)
        self.state.update(status="throttled", not_before=time.time() + delay)
        _write(self.path, self.state)
        print(f"429, retry after {delay:g}s", flush=True)
        if self.count >= self.limit:
            raise _BudgetReached

    def _attempt(self, point):
        self.count += 1
        self.state.update(
            active=point.key,
            attempts=self.state["attempts"] + 1,
            status="requesting",
            not_before=time.time() + self.interval,
        )
        _write(self.path, self.state)
        return self.request(postflop_params(point.node))

    def fetch(self, point):
        if self.count >= self.limit:
            raise _BudgetReached
        if not self.request:
            remaining = self.state.get("not_before", 0) - time.time()
            if remaining > 0:
                self.wait(remaining)
            self.request = self.provider()
        try:
            self.raw = _sanitize_json(self.paced(point))
        except _BudgetReached:
            raise
        except HTTPError as exc:
            code = exc.response.status_code if exc.response is not None else "unknown"
            raise RuntimeError(f"{point.key}: GTOW HTTP {code}") from None
        except Exception as exc:
            raise RuntimeError(f"{point.key}: GTOW {type(exc).__name__}") from None

        return for_study(self.raw, postflop_params(point.node))

    def persist(self, point, raw, node):
        # Keep the upstream observation, including any discrepancy, byte-for-value.
        _verified_cache_entry(self.cache, postflop_params(point.node), self.raw)
        self.state["completed"][point.key] = node
        self.state.update(active=None, status="verified")
        _write(self.path, self.state)
        print(f"{self.count}/{self.limit} verified {point.key}", flush=True)

    def reject(self, point, reason):
        """Quarantine an unexpected response outside the replay cache and public output."""
        rejected = self.path.parent / "rejected"
        rejected.mkdir(mode=0o700, exist_ok=True)
        path = rejected / f"{self.state['attempts']}.json"
        _write(
            path,
            {
                "key": point.key,
                "params": postflop_params(point.node),
                "response": self.raw,
                "reason": str(reason),
            },
        )
        self.state.update(status="rejected", rejected=path.name)
        _write(self.path, self.state)


def _batch_options(parser, argv, *, minimum_interval=5):
    parser.add_argument("--study-dir", type=Path, default=Path("cloudflare/study"))
    parser.add_argument("--cache-dir", type=Path, required=True)
    parser.add_argument(
        "--stage-dir",
        type=Path,
        help="Private progress directory; defaults under the cache",
    )
    parser.add_argument("--interval", type=int)
    parser.add_argument(
        "--details",
        action="store_true",
        help="List every selected node before the summary",
    )
    parser.add_argument(
        "--limit", type=int, help="Maximum requests in this run, including retries"
    )
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument(
        "--fill",
        action="store_true",
        help="Check the local set before requesting missing points",
    )
    mode.add_argument(
        "--output",
        type=Path,
        help="Replay only. Write verified extra nodes to this file",
    )
    args = parser.parse_args(argv)
    if getattr(args, "point", None):
        minimum_interval = 20
        if args.line or args.family:
            parser.error("--point cannot be combined with --line or --family")
    if args.interval is None:
        args.interval = minimum_interval
    if args.fill and (
        not args.limit or args.limit < 1 or args.interval < minimum_interval
    ):
        parser.error(
            f"--fill requires a positive --limit and --interval >= {minimum_interval}"
        )
    if not args.fill and args.limit is not None:
        parser.error("--limit requires --fill")
    if not args.cache_dir.is_dir():
        parser.error("Provide the existing cache directory")
    return args


def _options(argv):
    parser = argparse.ArgumentParser(description=__doc__, allow_abbrev=False)
    parser.add_argument(
        "--point",
        action="append",
        type=lambda spec: (spec, True),
        default=[],
        metavar="PARENT=FLOP",
        help="Exact HU call versus open, 3bet or 4bet and flop, e.g. c50-BB-CO=Ks7d2h, "
        "d30-HJ-BTN-3=AhKhKd or d80-HJ-CO-4=Qh8d7h. "
        "Repeat for additional pairs. Requires the cached preflop response. "
        "Offline --output writes the complete selection separately.",
    )
    parser.add_argument(
        "--oop-only",
        dest="point",
        action="append",
        type=lambda spec: (spec, False),
        metavar="PARENT=FLOP",
        help="Like --point but request and export only the OOP decision. "
        "Never import an unchecked or unavailable IP response.",
    )
    parser.add_argument(
        "--line",
        action="append",
        default=[],
        help="Reader prefix, e.g. c30-LJ (repeatable)",
    )
    parser.add_argument(
        "--family",
        action="append",
        default=[],
        help="e.g. mono, trips or aceWet (repeatable)",
    )
    return _batch_options(parser, argv)


def _summary(plan, states, details):
    groups = {}
    for pair in plan:
        for point in pair:
            if point and point.key in states:
                if details:
                    print(
                        point.family, point.key, point.node["actor"], states[point.key]
                    )
                groups.setdefault(point.label, Counter())[states[point.key]] += 1
    for label, counts in groups.items():
        print(label, dict(counts))
    print("Total", len(states), dict(Counter(states.values())), flush=True)


def _reader_sources(folder, inputs):
    """Rebuild each generated file from its predecessors, including on first export."""
    if "family-points" in inputs:
        # Selected flops can start from any of these preflop data sets.
        # Replies and turn replays also need the original closing caller.
        inputs += tuple(
            name
            for name in ("depths", "continuations", "branches")
            if (folder / f"{name}.json").is_file()
        )
    _, base = read_sources(folder, (*inputs, "duels", "blinds"))
    return base


def main(argv=None, *, provider=_provider, wait=time.sleep):
    args = _options(argv)
    inputs = SELECT_INPUTS if args.point else FAMILY_INPUTS
    base = _reader_sources(args.study_dir, inputs)

    def cached(node):
        return cached_solution(args.cache_dir, **postflop_params(node))

    def read(point):
        return cached(point.node)

    filters = {"lines": args.line, "families": args.family}
    if args.point:
        pairs = selected_plan(base, [spec for spec, _ in args.point])
        plan = [
            (root, after if both else None)
            for (root, after), (_, both) in zip(pairs, args.point, strict=True)
        ]
        filters["check"] = selected_checks(plan, base, cached)
    else:
        plan = family_plan(base)
    states, nodes = scan(plan, read, **filters)
    _summary(plan, states, args.details)
    if args.output:
        if args.point and "missing" in states.values():
            raise ValueError("Incomplete selected flop pairs")
        previous = json.loads(args.output.read_text()) if args.output.exists() else {}
        if previous.keys() - nodes.keys():
            raise ValueError("Refusing to remove previous family points")
        if args.point and previous and any(nodes[k] != v for k, v in previous.items()):
            raise ValueError("Refusing to change a previously exported selected flop")
        _write(args.output, nodes)
        print(f"Exported {len(nodes)} additional nodes")
    if args.fill and "missing" in states.values():
        batch = _Batch(args, provider, wait)
        try:
            scan(
                plan,
                read,
                fetch=batch.fetch,
                persist=batch.persist,
                reject=batch.reject,
                **filters,
            )
        except _BudgetReached:
            print("Request limit reached. Resume with the same filters.")
        print(f"Requests this run: {batch.count}", flush=True)


if __name__ == "__main__":
    main()
