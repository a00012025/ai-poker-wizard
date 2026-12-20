"""Replay exact Single Size blind replies. Only --live may retrieve a missing price."""

import argparse
from collections import Counter
import json
from pathlib import Path

from scripts.study_expand_tables import (
    APPROACH,
    CACHE,
    FOLDER,
    _check_sources,
    _encode,
    _save,
    _sources,
)
from src.study.approach_actions import ApproachQueue, equal_chip, reply_tables
from src.study.preflop_cache import cached_preflop

STAGE = Path("data/study-approach-actions.json")


def _options(argv):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--scope",
        choices=("all", "equal", "five"),
        default="all",
        help="equal targets 30bb ChipEV only. five requests only BTN facing a BB 5bet jam",
    )
    parser.add_argument("--cache-dir", type=Path, action="append")
    parser.add_argument(
        "--live", action="store_true", help="Request only misses, at least 20s apart"
    )
    parser.add_argument("--limit", type=int, help="Maximum number of live requests")
    parser.add_argument(
        "--write", action="store_true", help="Publish a fully verified scope locally"
    )
    args = parser.parse_args(argv)
    if args.limit is not None and (not args.live or args.limit < 1):
        parser.error("--limit requires --live and a positive count")
    return args


def _load(scope):
    originals, files, base = _sources(None, None, approach=True)
    catalogue = FOLDER / "solutions.json"
    originals[catalogue] = catalogue.read_bytes()
    tables = reply_tables(json.loads(originals[catalogue]))
    published = files.get(APPROACH, {})
    for key in published:
        del base[key]
    # Validate earlier publications outside the selected scope before retaining them.
    paths = {(n["gametype"], tuple(n["stacks"])) for n in published.values()}
    selected = [t for t in tables if scope != "equal" or equal_chip(t)]
    known = [t for t in tables if t in selected or (t.tree, t.stacks) in paths]
    queue = ApproachQueue(known, base, published)
    return originals, queue, selected


def _local(task, folders, staged, skipped):
    raw = cached_preflop(folders, task.params, skipped)
    if raw is not None or task.id not in staged:
        return raw, "cache"
    entry = staged[task.id]
    if entry["params"] != task.params:
        raise ValueError(f"Stale staged price at {task.id}")
    return entry["response"], "staged"


def main(argv=None, *, provider=None):
    args = _options(argv)
    originals, queue, selected = _load(args.scope)
    staged = json.loads(STAGE.read_bytes()) if STAGE.exists() else {}
    request = None
    skipped, counts = Counter(), Counter()
    folders = args.cache_dir or [CACHE]
    # Replaying existing prices first completes sampled ranges in memory only.
    # A changed parent must halt the run before any chargeable request.
    for state in queue.states():
        if state.table in selected and state.status in ("existing", "saved"):
            raw, _ = _local(state.task, folders, staged, skipped)
            if raw is not None:
                queue.expand(state.task, queue.nodes[state.id], raw)
                counts["rechecked"] += 1
            else:
                counts["published"] += 1
    for table in selected:
        # Resolving a blind sizing can expose the button's response in this pass.
        for state in queue.targets(table, args.scope):
            if state.status != "pending":
                continue
            task, key = state.task, state.id
            raw, source = _local(task, folders, staged, skipped)
            if raw is None:
                if not args.live or args.limit and counts["live"] >= args.limit:
                    continue
                if request is None:
                    if provider is None:
                        from src.study.access import preflop_client

                        provider = preflop_client
                    request = provider(interval=20)
                raw, source = request(task.params), "live"
            result = queue.resolve(task, raw)
            counts[source] += 1
            if source == "live":
                saved = {
                    k: raw[k]
                    for k in ("game", "players_info", "action_solutions", "warning")
                    if k in raw
                }
                staged[key] = {"params": task.params, "response": saved}
                _save(STAGE, _encode(staged))
            print(
                source,
                key,
                result if isinstance(result, str) else task.actor,
                flush=True,
            )
    queue.states()
    states = [s for t in selected for s in queue.targets(t, args.scope)]
    for state in states:
        if state.status == "unreachable":
            label = "excluded" if state.note == "BELOW_REACH" else state.status
            print(label, state.id, state.note)
    missing = [s for s in states if s.status in ("pending", "blocked")]
    for state in missing:
        print(state.status, state.id, state.task.line if state.task else state.note)
    print(
        "Verified",
        dict(counts),
        "skipped",
        dict(skipped),
        "missing",
        len(missing),
        flush=True,
    )
    if args.write:
        if missing:
            raise ValueError("Cannot apply while exact solutions are missing")
        _check_sources(originals)
        _save(APPROACH, _encode(queue.output))
        print(f"Updated {APPROACH} ({len(queue.output)} decisions)")


if __name__ == "__main__":
    main()
