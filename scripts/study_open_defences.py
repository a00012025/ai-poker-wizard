"""Preview first defences to 2bb. Only --fill may contact the owner's provider."""

import argparse
import json
from collections import Counter
from math import isfinite
from pathlib import Path

from scripts.study_cold_actions import _save
from scripts.study_expand_tables import CACHE, FOLDER, _sources
from src.study.approach_actions import reply_tables
from src.study.icm import TRACKS
from src.study.open_defences import DEFENDERS, OPENERS, STAGES, DefenceQueue, schedule
from src.study.preflop_cache import cached_preflop

OUTPUT = Path("/tmp/study-open-defences.json")


def _options(argv):
    parser = argparse.ArgumentParser(description=__doc__, allow_abbrev=False)
    parser.add_argument(
        "--output", type=Path, default=OUTPUT, help="Verified JSON checkpoint"
    )
    parser.add_argument("--cache-dir", type=Path, action="append")
    parser.add_argument(
        "--order", choices=("table", "stage", "position"), default="table"
    )
    parser.add_argument("--table", type=int, action="append", help="Native table ID")
    parser.add_argument(
        "--stage",
        choices=tuple(STAGES.values()),
        action="append",
        help="ChipEV or remaining players in the 1,000-player event",
    )
    parser.add_argument("--track", choices=tuple(TRACKS.values()), action="append")
    parser.add_argument("--opener", choices=OPENERS, action="append")
    parser.add_argument("--actor", choices=DEFENDERS, action="append")
    parser.add_argument(
        "--details", action="store_true", help="List individual decisions"
    )
    parser.add_argument(
        "--limit", type=int, help="Maximum live requests, excluding cached decisions"
    )
    parser.add_argument("--interval", type=float, default=20)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument(
        "--cache-only", action="store_true", help="Stage verified cache hits"
    )
    mode.add_argument(
        "--fill",
        action="store_true",
        help="Stage cache hits, then request misses. Stop on 429 or denial",
    )
    args = parser.parse_args(argv)
    if args.fill and (args.limit is None or args.limit < 1):
        parser.error("--fill requires a positive --limit")
    if not args.fill and args.limit is not None:
        parser.error("--limit applies only to --fill")
    if not isfinite(args.interval) or args.interval < 20:
        parser.error("--interval must be finite and at least 20 seconds")
    args.cache_dir = args.cache_dir or [CACHE, Path("../ai-poker-wizard/.gto_cache")]
    if any(
        args.output.resolve().is_relative_to(folder.resolve())
        for folder in [FOLDER, *args.cache_dir]
    ):
        parser.error("--output must not replace a study or cache input")
    return args


def _revision(path):
    if not path.exists():
        return None
    info = path.stat()
    return info.st_ino, info.st_mtime_ns, info.st_size


def main(argv=None, *, provider=None):
    args = _options(argv)
    tables = reply_tables(json.loads((FOLDER / "solutions.json").read_bytes()))
    revision = _revision(args.output)
    staged = json.loads(args.output.read_bytes()) if revision else {}
    if not isinstance(staged, dict):
        raise TypeError("Defence checkpoint must map IDs to verified decisions")
    queue = DefenceQueue(tables, _sources(None, None, approach=True)[2], staged)
    states = schedule(
        queue.states(),
        args.order,
        tables=args.table or (),
        stages=args.stage,
        tracks=args.track,
        openers=args.opener,
        actors=args.actor,
    )
    write = args.fill or args.cache_only
    missing = []
    counts = Counter()
    skipped = Counter()

    def accept(task, raw, source):
        nonlocal revision
        result = queue.resolve(task, raw)
        if task.id not in queue.output:
            raise ValueError(f"Rejected {task.id}: {result}")
        if write:
            if _revision(args.output) != revision:
                raise ValueError("Checkpoint changed during verification")
            _save(args.output, queue.output)
            revision = _revision(args.output)
        counts[source] += 1
        if write or args.details:
            print(source, task.id, task.actor, flush=True)

    # Resolve every local hit before the first chargeable request, including
    # when --limit is smaller than the number of cached decisions.
    for s in states:
        if s.status != "pending":
            counts[s.status] += 1
            if args.details:
                print(s.status, s.id)
            continue
        raw = cached_preflop(args.cache_dir, s.task.params, skipped)
        if raw is not None:
            accept(s.task, raw, "cache")
        else:
            missing.append(s.task)

    if args.fill and missing:
        if provider is None:
            from src.study.access import preflop_client

            provider = preflop_client
        request = provider(interval=args.interval, stop_on_429=True)
        for task in missing[: args.limit]:
            print("requesting", task.id, flush=True)
            accept(task, request(task.params), "live")
    if args.details:
        for task in missing[counts["live"] :]:
            print("pending", task.id, task.actor)
    print(
        "Staged" if write else "Dry run",
        f"selected={len(states)}",
        *(
            f"{source}={counts[source]}"
            for source in ("existing", "saved", "cache", "live")
        ),
        f"pending={len(missing) - counts['live']}",
        f"skipped={dict(skipped)}",
        flush=True,
    )


if __name__ == "__main__":
    main()
