"""Preview five-stage preflop continuations. Only --fill may fetch spot solutions."""

import argparse
import json
from collections import Counter
from math import isfinite
from pathlib import Path

from scripts.study_cold_actions import _save
from scripts.study_expand_tables import CACHE, FINAL, FOLDER, _sources
from scripts.study_open_defences import _revision
from src.study.approach_actions import reply_tables
from src.study.further_actions import TOPICS, FurtherQueue
from src.study.icm import TRACKS
from src.study.open_defences import STAGES
from src.study.preflop_cache import cached_preflop

OUTPUT = Path("/tmp/study-further-actions.json")


def _options(argv):
    parser = argparse.ArgumentParser(description=__doc__, allow_abbrev=False)
    parser.add_argument("--topic", action="append", choices=TOPICS)
    parser.add_argument("--table", action="append", type=int)
    parser.add_argument("--track", action="append", choices=tuple(TRACKS.values()))
    parser.add_argument("--stage", action="append", choices=tuple(STAGES.values()))
    parser.add_argument(
        "--output",
        default=OUTPUT,
        type=Path,
        help="Verified decisions with a sibling .replays folder",
    )
    parser.add_argument("--cache-dir", type=Path, action="append")
    parser.add_argument("--details", action="store_true")
    parser.add_argument("--interval", type=float, default=20)
    parser.add_argument(
        "--limit", type=int, help="Maximum live requests, excluding local replays"
    )
    parser.add_argument(
        "--panels",
        type=Path,
        help="Write verified table and slot IDs, without accessing caches or provider",
    )
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument(
        "--verify",
        action="store_true",
        help="Verify the existing export from local replays only",
    )
    mode.add_argument(
        "--dry-run", action="store_true", help="Preview cache hits in memory (default)"
    )
    mode.add_argument("--cache-only", action="store_true", help="Stage local hits only")
    mode.add_argument(
        "--fill",
        action="store_true",
        help="Stage local hits and fetch misses, stopping on 429",
    )
    args = parser.parse_args(argv)
    if args.fill and (args.limit is None or args.limit < 1):
        parser.error("--fill requires a positive --limit")
    if not args.fill and args.limit is not None:
        parser.error("--limit applies only to --fill")
    if not isfinite(args.interval) or args.interval < 20:
        parser.error("--interval must be finite and at least 20 seconds")
    if args.panels and (args.cache_only or args.fill or args.dry_run):
        parser.error("--panels exports verified decisions only")
    args.cache_dir = args.cache_dir or [CACHE, Path("../ai-poker-wizard/.gto_cache")]
    args.replays = args.output.with_suffix(".replays")
    paths = [args.output, args.replays]
    if args.panels:
        paths.append(args.panels)
    for path in paths:
        if any(
            path.resolve().is_relative_to(f.resolve())
            for f in [FOLDER, Path(".gto_cache"), *args.cache_dir]
        ):
            parser.error("Cannot replace a study or cache input")
    if (
        len({p.resolve() for p in paths}) != len(paths)
        or args.panels
        and args.panels.resolve().is_relative_to(args.replays.resolve())
    ):
        parser.error("Use separate paths for the export, replays and panels")
    return args


def _load(args):
    def read(path):
        return json.loads(path.read_bytes()) if path.exists() else {}

    tables = reply_tables(read(FOLDER / "solutions.json"))
    base = _sources(None, None, approach=True, include_defences=True)[2]
    # Native ChipEV controls may already own a response at the very same
    # price (e.g. the 30bb UTG opener facing a BB shove).
    controls = read(FINAL)
    if controls.keys() & base.keys():
        raise ValueError(f"Duplicate study IDs in {FINAL}")
    base.update(controls)
    q = FurtherQueue(tables, base, read(FOLDER / "further-actions.json"))
    records = {p.stem: read(p) for p in args.replays.glob("*.json")}
    previous = read(args.output)
    q.replay(records, previous)
    if args.verify:
        if not args.output.exists() or q.output.keys() != previous.keys():
            raise ValueError("Export incomplete, resume with --cache-only")
        missing = previous.keys() - records.keys()
        if missing:
            raise ValueError(f"Missing original replay for {sorted(missing)}")
    return q


def main(argv=None, *, provider=None):
    args = _options(argv)
    revision = _revision(args.output)
    q = _load(args)
    filters = {
        "topics": args.topic,
        "tables": args.table,
        "tracks": args.track,
        "stages": args.stage,
    }
    write = args.cache_only or args.fill
    counts, skipped = Counter(), Counter()
    request = None

    def save():
        nonlocal revision
        if revision != _revision(args.output):
            raise ValueError("Export changed during replay")
        _save(args.output, q.output)
        revision = _revision(args.output)

    def stage(task, raw, source):
        result = q.resolve(task, raw)
        if write:
            path = args.replays / f"{task.id}.json"
            if path.exists() or revision != _revision(args.output):
                raise ValueError("Checkpoint changed during replay")
            # Keep only the response fields consumed by the native replayer.
            response = {
                k: raw[k]
                for k in ("game", "players_info", "action_solutions", "warning")
                if k in raw
            }
            _save(path, {"params": task.params, "response": response})
            save()
        counts[source] += 1
        if write or args.details:
            print(
                source,
                task.id,
                result if isinstance(result, str) else task.actor,
                flush=True,
            )

    if not (args.verify or args.panels):
        # Cache hits do not consume the limit. A new parent may expose a
        # cached price later in this same pass.
        missed = set()
        for live in ([False, True] if args.fill else [False]):
            for _, _, s in q.schedule(**filters):
                if s.status != "pending":
                    continue
                task = s.task
                if task.path not in missed:
                    raw = cached_preflop(args.cache_dir, task.params, skipped)
                    if raw is not None:
                        stage(task, raw, "cache")
                        continue
                    missed.add(task.path)
                if not live or counts["live"] >= args.limit:
                    continue
                if request is None:
                    if provider is None:
                        from src.study.access import preflop_client

                        provider = preflop_client
                    request = provider(interval=args.interval, stop_on_429=True)
                print("requesting", task.id, flush=True)
                stage(task, request(task.params), "live")
        if write and not counts and (q.output or q.rejected):
            save()
    q.states()
    _report(list(q.schedule(**filters)), args, counts, skipped)


def _report(selected, args, counts, skipped):
    if not selected:
        raise ValueError("No matching decisions for this selection")
    panels = {}
    totals = Counter()
    for topic, slot, s in selected:
        totals[s.status] += 1
        if s.status in ("existing", "saved"):
            panels.setdefault(str(s.table.id), {})[slot] = s.id
        if args.details or s.status == "unreachable":
            print(topic, s.status, s.id, s.task.line if s.task else "", s.note)
    if args.panels:
        _save(args.panels, panels)
    for topic in dict.fromkeys(k for k, _, _ in selected):
        print(topic, dict(Counter(s.status for k, _, s in selected if k == topic)))
    mode = (
        "Verified"
        if args.verify or args.panels
        else "Staged" if args.fill or args.cache_only else "Dry run"
    )
    print(
        mode,
        "selected=" + str(len(selected)),
        *(f"{k}={counts[k]}" for k in ("cache", "live")),
        f"pending={totals['pending']}",
        f"blocked={totals['blocked']}",
        f"skipped={dict(skipped)}",
        flush=True,
    )


if __name__ == "__main__":
    main()
