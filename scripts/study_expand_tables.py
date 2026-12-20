"""Verify FT openings, cold decisions or regular MTT tracks before --write."""

import argparse
from collections import Counter
import json
from pathlib import Path

from src.study.cold_actions import ColdQueue, DEFENCES, SOURCES, tables
from src.study.expand_tables import approach_tables, expand, openings, verified
from src.study.field_tables import configurations
from src.study.preflop_cache import cached_preflop

FOLDER = Path("cloudflare/study")
BRANCHES = FOLDER / "branches.json"
APPROACH = FOLDER / "approach-actions.json"
SHARED = FOLDER / f"{DEFENCES}.json"
STAGE = Path("data/study-expand-tables.json")
CACHE = Path("../ai-poker-wizard-report-fill/.gto_cache")


def _sources(branches, cold, *, approach=False, include_defences=False):
    if approach:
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
    if not (cold or approach) and (branches is not None or BRANCHES.exists()):
        paths.append(branches or BRANCHES)
    originals = {}
    files = {}
    base = {}
    for path in paths:
        if path in (APPROACH, SHARED) and not path.exists():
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


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--cache-dir",
        type=Path,
        action="append",
        help=f"Replay folders in priority order (default {CACHE})",
    )
    group = parser.add_mutually_exclusive_group()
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
