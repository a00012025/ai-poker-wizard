"""Replay both sides of 3bet jams. Offline except for an explicit --fill-dir."""

import argparse
from collections import Counter
import json
from pathlib import Path

from scripts.study_branches import SOURCES, FOLDER, _live, _save
from scripts.study_equity import _verified_cache_entry
from src.gtow.cache import operation_cache, _sanitize_json
from src.study.branches import BranchQueue
from src.study.jam_pressure import cold_blinds, enrich, pairs, task_for
from src.study.preflop_cache import cached_preflop


def _files(folder):
    base, files, paths = {}, {}, {}
    for name in (*SOURCES, "branches"):
        path = folder / (name + ".json")
        rows = files[path] = json.loads(path.read_bytes())
        if rows.keys() & base.keys():
            raise ValueError(f"Duplicate seat in {name}")
        base.update(rows)
        paths.update(dict.fromkeys(rows, path))
    return base, files, paths


def main(argv=None, *, provider=_live):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--study-dir", type=Path, default=FOLDER)
    parser.add_argument("--cache-dir", action="append", type=Path, required=True)
    parser.add_argument("--fill-dir", type=Path, help="Store missing exact responses privately")
    parser.add_argument("--limit", type=int, help="Maximum live decisions")
    parser.add_argument("--write", action="store_true", help="Append verified hand rows")
    args = parser.parse_args(argv)
    if args.fill_dir:
        if not args.limit or args.limit < 1:
            parser.error("Set a positive live request limit")
        args.fill_dir.mkdir(mode=0o700, parents=True, exist_ok=True)
        args.cache_dir.insert(0, args.fill_dir)
    base, files, paths = _files(args.study_dir)
    links = list(pairs(base))
    wanted = dict.fromkeys(k for pair in links for k in pair)
    if not links or len(wanted) != 2 * len(links):
        raise ValueError("Ambiguous or missing 3bet jams")
    queue = BranchQueue(base)
    skipped, stats = Counter(), Counter()
    changed = set()
    request = None
    new = list(cold_blinds(queue))
    tasks = [task_for(key, base[key]) for key in wanted]
    for task in new + tasks:
        key = task.id
        old = base.get(key)
        if old and len(old["hands"]) == sum(bool(w) for w in old["mass"]):
            stats["already complete"] += 1
            continue
        raw = cached_preflop(args.cache_dir, task.params, skipped)
        live = raw is None
        if live:
            if not args.fill_dir or stats["live"] >= args.limit:
                stats["missing"] += 1
                continue
            if request is None:
                request = provider(interval=20)
            with operation_cache():
                raw = _sanitize_json(request(task))
            stats["live"] += 1
        if old is None:
            old = queue.resolve(task, raw)
            if not isinstance(old, dict):
                raise ValueError(f"No complete continuation at {key}")
            paths[key] = args.study_dir / "branches.json"
        full = enrich(key, old, raw)
        stats["verified"] += 1
        stats["new hands"] += len(full["hands"]) - len(base.get(key, {}).get("hands", {}))
        if live:
            _verified_cache_entry(args.fill_dir, task.params, raw)
            print("Verified", stats["live"], key, flush=True)
        path = paths[key]
        files[path][key] = full
        changed.add(path)
    print(len(links), "pairs", dict(stats), dict(skipped))
    if args.write:
        for path in sorted(changed):
            _save(path, files[path])


if __name__ == "__main__":
    main()
