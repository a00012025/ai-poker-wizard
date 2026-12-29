"""Verify FT openings, selected tracks or all --published preflop details offline."""

import argparse
import json
from collections import Counter
from pathlib import Path

from src.study.cold_actions import DEFENCES, SOURCES, ColdQueue, tables
from src.study.expand_tables import approach_tables, expand, openings, verified
from src.study.field_tables import configurations
from src.study.preflop_cache import cached_preflop

FOLDER = Path("cloudflare/study")
BRANCHES = FOLDER / "branches.json"
APPROACH = FOLDER / "approach-actions.json"
SHARED = FOLDER / f"{DEFENCES}.json"
FINAL = FOLDER / "final-actions.json"
LESSON_ACTIONS = FOLDER / "lesson-actions.json"
APPROACH_DEPTHS = FOLDER / "approach-depths.json"
STAGE = Path("data/study-expand-tables.json")
CACHE = Path("../ai-poker-wizard-report-fill/.gto_cache")
PUBLISHED = (
    *SOURCES,
    "cold-actions",
    "approach-actions",
    DEFENCES,
    "further-actions",
    FINAL.stem,
    LESSON_ACTIONS.stem,
    APPROACH_DEPTHS.stem,
)


def _sources(
    branches, cold, *, approach=False, include_defences=False, published=False
):
    if published:
        names = PUBLISHED
    elif approach:
        names = (*SOURCES, "cold-actions")
    elif cold:
        names = SOURCES
    else:
        names = ("foundations", "benchmarks", "tournament", "knockouts")
    paths = [FOLDER / f"{name}.json" for name in names]
    if approach:
        paths.append(APPROACH)
    # Native replays need the owner of an SB price before any BB response.
    # The first-defence builder supplies these from its own checkpoint.
    if include_defences and (cold or approach):
        paths.append(SHARED)
    if not (cold or approach or published) and (
        branches is not None or BRANCHES.exists()
    ):
        paths.append(branches or BRANCHES)
    originals = {}
    files = {}
    base = {}
    for path in paths:
        if path in (APPROACH, SHARED, FINAL, LESSON_ACTIONS, APPROACH_DEPTHS) and not path.exists():
            originals[path] = None
            continue
        originals[path] = path.read_bytes()
        rows = json.loads(originals[path])
        if rows.keys() & base.keys():
            raise ValueError(f"Duplicate study IDs in {path}")
        files[path] = rows
        base.update(rows)
    return originals, files, base


def _encode(rows):
    return (json.dumps(rows, allow_nan=False, separators=(",", ":")) + "\n").encode()


def _save(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(".expand.tmp")
    tmp.write_bytes(data)
    tmp.replace(path)


def _check_sources(originals):
    # Another exporter could have appended or introduced a native reply.
    for path, old in originals.items():
        if (path.read_bytes() if path.exists() else None) != old:
            raise ValueError(f"{path} changed during replay")


def _publish(originals, files, updates):
    changes = {}
    for path, rows in files.items():
        keys = rows.keys() & updates.keys()
        if keys:
            targets = {key: updates[key] for key in keys}
            changes[path] = _encode({**rows, **targets})
    _check_sources(originals)
    for path, data in changes.items():
        _save(path, data)
        print(f"Updated {path}", flush=True)


def _published(args, provider):
    from scripts.study_equity import _cache_path, _verified_cache_entry
    from src.study.published_details import PublishedDetails

    originals, files, base = _sources(None, None, published=True)
    queue = PublishedDetails(base, json.loads((FOLDER / "solutions.json").read_bytes()))
    owners = {
        k: path.stem
        for path, rows in files.items()
        for k in rows
        if not args.source or path.stem in args.source
    }
    changes, missing = {}, []
    skipped = Counter()
    replays = args.replay_dir
    for task in queue.pending(owners, prioritize=args.prioritize):
        key = task.id
        path = replays and _cache_path(replays, task.params)
        if path and path.is_symlink():
            raise ValueError(f"Unexpected replay link at {key}")
        proof = path and path.exists()
        reasons = Counter()
        raw = cached_preflop(
            [replays] if proof else args.cache_dir, task.params, reasons
        )
        skipped.update(reasons)
        if raw is None:
            if proof:
                raise ValueError(f"Unverified saved replay at {key}")
            missing.append(task)
            if args.details:
                print(
                    "pending",
                    key,
                    owners[key],
                    task.actor,
                    queue.gaps[key],
                    ", ".join(reasons) or "no cache",
                )
        else:
            changes[key] = queue.replay(task, raw)

    def report():
        counts = Counter(owners[t.id] for t in missing)
        pending_rows = sum(queue.gaps[t.id] for t in missing)
        added = sum(queue.gaps[k] for k in changes)
        print(
            f"{len(changes)} verified ({added} added hands), "
            f"{len(missing)} missing ({pending_rows} hands) {dict(counts)}, "
            f"skipped={dict(skipped)}",
            flush=True,
        )

    report()
    if args.write and missing:
        raise ValueError("Cannot apply while exact solutions are missing")
    if args.write or args.write_available:
        _publish(originals, files, changes)
    if not (args.live and missing):
        return
    if provider is None:
        from src.study.access import preflop_client

        provider = preflop_client
    replays.mkdir(mode=0o700, parents=True, exist_ok=True)
    request = provider(interval=20, stop_on_429=True)
    for task in missing[: args.limit]:
        print("requesting", task.id, flush=True)
        raw = request(task.params)
        full = queue.replay(task, raw)
        proof = {
            k: raw[k] for k in ("game", "players_info", "action_solutions", "warning")
        }
        _verified_cache_entry(replays, task.params, proof)
        changes[task.id] = full
    del missing[: args.limit]
    report()


def main(argv=None, *, provider=None):
    parser = argparse.ArgumentParser(description=__doc__, allow_abbrev=False)
    parser.add_argument(
        "--cache-dir",
        type=Path,
        action="append",
        help=f"Replay folders in priority order (default {CACHE})",
    )
    group = parser.add_mutually_exclusive_group()
    group.add_argument(
        "--published",
        action="store_true",
        help="Check missing hand details across all published preflop trees",
    )
    parser.add_argument(
        "--source",
        choices=PUBLISHED,
        action="append",
        help="Restrict --published to these file stems (repeatable)",
    )
    parser.add_argument(
        "--prioritize",
        metavar="ID",
        action="append",
        default=[],
        help="Check this --published decision and missing ancestors first, then the remaining queue (repeatable)",
    )
    parser.add_argument(
        "--details", action="store_true", help="List outstanding IDs and hand counts"
    )
    parser.add_argument("--limit", type=int, help="Maximum --published live requests")
    parser.add_argument(
        "--replay-dir",
        type=Path,
        help="Verified private proof directory for --published",
    )
    parser.add_argument(
        "--write-available",
        action="store_true",
        help="Publish verified --published cache hits only, keep misses unchanged",
    )
    group.add_argument(
        "--branches", type=Path, help="External branches.json for preview or staging"
    )
    group.add_argument(
        "--cold",
        type=int,
        nargs="+",
        metavar="TABLE",
        help="Expand existing cold-action slots on these exact catalogue IDs (20s live interval)",
    )
    group.add_argument(
        "--approach",
        action="store_true",
        help="Expand published Single Size lines at the three matched regular tables, ChipEV through 10%% remaining",
    )
    parser.add_argument(
        "--live", action="store_true", help="Fetch only missing solver responses"
    )
    parser.add_argument(
        "--write",
        action="store_true",
        help="Apply only a fully verified set to local files",
    )
    args = parser.parse_args(argv)
    if args.published:
        args.cache_dir = args.cache_dir or [
            CACHE,
            Path("../ai-poker-wizard/.gto_cache"),
        ]
        if sum((args.write, args.write_available, args.live)) > 1:
            parser.error("Choose --write, --write-available or --live separately")
        if args.live and (not args.limit or args.limit < 1 or not args.replay_dir):
            parser.error(
                "--published --live requires a positive --limit and --replay-dir"
            )
        if args.limit is not None and not args.live:
            parser.error("--limit requires --live")
        if args.replay_dir and any(
            args.replay_dir.resolve().is_relative_to(path.resolve())
            for path in (FOLDER.parent, FOLDER, *args.cache_dir)
        ):
            parser.error("Keep --replay-dir outside public and input folders")
        return _published(args, provider)
    if (
        args.source
        or args.prioritize
        or args.details
        or args.limit is not None
        or args.replay_dir
        or args.write_available
    ):
        parser.error("Published detail options require --published")
    if args.write and args.branches and args.branches.resolve() != BRANCHES.resolve():
        parser.error("Merge branches.json locally before using --write")
    originals, files, base = _sources(
        args.branches, args.cold, approach=args.approach, include_defences=True
    )
    native = args.approach or args.cold
    if native:
        catalogue = json.loads((FOLDER / "solutions.json").read_bytes())
        if args.approach:
            queue = ColdQueue(approach_tables(catalogue), base)
            tasks = queue.published()
            stage = STAGE.with_name("study-expand-approach.json")
        else:
            selected = [t for t in tables(catalogue) if t.id in args.cold]
            if set(args.cold) != {t.id for t in selected}:
                parser.error("Unknown cold-action table ID")
            queue = ColdQueue(selected, base)
            tasks = queue.legacy()
            stage = STAGE.with_name("study-expand-cold.json")
        replay, recheck = queue.expand, queue.recheck
    else:
        groups = configurations(json.loads(Path(".game_modes_cache.json").read_bytes()))
        tasks, replay, recheck = openings(groups, base), expand, verified
        stage = STAGE
    staged = json.loads(stage.read_bytes()) if stage.exists() else {}
    changes = {}
    missing = []
    counts = Counter()
    skipped = Counter()
    for task in tasks:
        key = task.id
        if key in files.get(APPROACH, {}):
            raise ValueError(f"Incomplete published approach action {key}")
        if key in files.get(SHARED, {}):
            raise ValueError(f"Incomplete published first defence {key}")
        raw = cached_preflop(args.cache_dir or [CACHE], task.params, skipped)
        if raw is not None:
            changes[key] = replay(task, base[key], raw)
            counts["cache"] += 1
        elif key in staged:
            changes[key] = recheck(task, base[key], staged[key])
            counts["staged"] += 1
        else:
            missing.append(task)
    print(
        f"{counts['cache']} verified from cache, {counts['staged']} staged, "
        f"{len(missing)} missing",
        flush=True,
    )
    if skipped:
        print(f"Skipped cache entries: {dict(skipped)}", flush=True)
    if missing and not args.live:
        print("Missing:", ", ".join(t.id for t in missing), flush=True)
        if args.write:
            raise ValueError("Cannot apply while exact solutions are missing")
        return
    if missing:
        from src.study.access import preflop_client

        request = preflop_client(interval=20) if native else preflop_client()
        for task in missing:
            key = task.id
            changes[key] = staged[key] = replay(task, base[key], request(task.params))
            _save(stage, _encode(staged))
            print(f"Verified {key}", flush=True)
    if args.write:
        _publish(originals, files, changes)
    print(f"{len(changes)} verified {'decisions' if native else 'openings'}")


if __name__ == "__main__":
    main()
