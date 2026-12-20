"""Validate exact Single Size and matched FT decisions offline. Only --live writes."""

import argparse
from collections import Counter
import json
from pathlib import Path

from src.study.field_tables import BATCHES, FieldQueue, configurations
from src.study.preflop_cache import cached_preflop

FOLDER = Path("cloudflare/study")
OUTPUT = FOLDER / "field-tables.json"
REJECTED = Path("data/field-tables-rejected.json")


def _save(path, rows):
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(".tmp")
    tmp.write_text(json.dumps(rows, allow_nan=False, separators=(",", ":")) + "\n")
    tmp.replace(path)


def _base(branches):
    # These four extracts own the existing eight-handed Single Size and
    # matched FT tables. The independent continuation queue may add routes.
    files = [
        FOLDER / f"{name}.json"
        for name in ("benchmarks", "foundations", "tournament", "knockouts")
    ]
    if branches is not None:
        files.append(branches)
    elif (FOLDER / "branches.json").exists():
        files.append(FOLDER / "branches.json")
    base = {}
    for path in files:
        rows = json.loads(path.read_text())
        if rows.keys() & base.keys():
            raise ValueError(f"Duplicate decision IDs in {path}")
        base.update(rows)
    return base


def _preview(queue, args):
    counts = Counter(
        (task.table.group, task.actor == "BB")
        for task in queue.pending(args.batch, bb=args.bb)
    )
    for group in BATCHES[args.batch]:
        n = sum(t.group == group for t in queue.tables)
        print(
            f"{group}: {n} tables, {counts[group, False]} openings, "
            f"{counts[group, True]} available BB replies"
        )
    print(
        f"{counts.total()} pending, {len(queue.output)} saved, "
        f"{len(queue.rejected)} excluded",
        flush=True,
    )


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--batch",
        choices=BATCHES,
        default="primary",
        help="primary = equal + ft. extra = other unequal ChipEV tables",
    )
    parser.add_argument(
        "--branches", type=Path, help="Additional published branches.json"
    )
    parser.add_argument(
        "--bb",
        action="store_true",
        help="After openings include positive-frequency raises and SB limps",
    )
    parser.add_argument(
        "--limit", type=int, help="Maximum decisions requested this run"
    )
    parser.add_argument(
        "--cache-dir", type=Path, action="append", help="Check local replays first"
    )
    parser.add_argument("--live", action="store_true", help="Use paced owner access")
    args = parser.parse_args(argv)
    if args.limit is not None and args.limit < 1:
        parser.error("--limit must be positive")
    tables = configurations(json.loads(Path(".game_modes_cache.json").read_text()))
    if not any(t.group in BATCHES[args.batch] for t in tables):
        raise ValueError(f"No matching subscribed tables for {args.batch}")
    queue = FieldQueue(
        tables,
        _base(args.branches),
        json.loads(OUTPUT.read_text()) if OUTPUT.exists() else {},
        json.loads(REJECTED.read_text()) if REJECTED.exists() else {},
    )
    _preview(queue, args)
    if not args.live:
        return

    from src.study.access import preflop_client

    request = None
    skipped = Counter()
    for i, task in enumerate(queue.pending(args.batch, bb=args.bb), start=1):
        response = cached_preflop(args.cache_dir or [], task.params, skipped)
        origin = "cached"
        if response is None:
            if request is None:
                request = preflop_client()
            response = request(task.params)
            origin = "live"
        result = queue.resolve(task, response)
        if isinstance(result, str):
            _save(REJECTED, queue.rejected)
        else:
            _save(OUTPUT, queue.output)
        print(i, task.id, result if isinstance(result, str) else origin, flush=True)
        if i == args.limit:
            break
    if skipped:
        print("Ignored local entries", dict(skipped))
    _preview(queue, args)


if __name__ == "__main__":
    main()
