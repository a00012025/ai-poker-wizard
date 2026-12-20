"""Preview preflop queues offline. Only --cache-only and --live write checkpoints."""

import argparse
from collections import Counter
import json
import os
from pathlib import Path
from tempfile import NamedTemporaryFile

from src.post_session.solution_search import _visible_modes, mode_stacks_bb
from src.study.access import preflop_client
from src.study.preflop_cache import cached_preflop
from src.study.branches import BranchQueue, TOPICS

SOURCES = (
    "nodes",
    "duels",
    "fourbet",
    "blinds",
    "squeeze",
    "depths",
    "continuations",
    "tournament",
    "benchmarks",
    "foundations",
    "knockouts",
)
FOLDER = Path("cloudflare/study")
OUTPUT = FOLDER / "branches.json"
REJECTED = Path(".gto_cache/study-branches-status.json")


def _load(path):
    return json.loads(path.read_text()) if path.exists() else {}


def _save(path, rows):
    path.parent.mkdir(parents=True, exist_ok=True)
    with NamedTemporaryFile(mode="w", dir=path.parent, delete=False) as handle:
        tmp = Path(handle.name)
        try:
            json.dump(rows, handle, allow_nan=False, separators=(",", ":"))
            handle.write("\n")
            handle.flush()
            os.fsync(handle.fileno())
        except BaseException:
            tmp.unlink(missing_ok=True)
            raise
    tmp.replace(path)


def _live(*, interval=5):
    catalog = json.loads(Path(".game_modes_cache.json").read_text())
    visible = {
        (
            family["name"],
            float(mode["depth"]),
            tuple(mode_stacks_bb(family, mode).values()),
        )
        for family in catalog
        if family.get("players") == 8
        for mode in _visible_modes(family)
    }
    request = None

    def fetch(task):
        nonlocal request
        if (task.tree, task.params["depth"], task.stacks) not in visible:
            raise RuntimeError(f"{task.id}: missing visible subscribed table")
        if request is None:
            request = preflop_client(interval=interval)
        try:
            return request(task.params)
        except RuntimeError as exc:
            raise RuntimeError(f"{task.id}: {exc}") from None

    return fetch


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--topic", action="append", choices=TOPICS, help="Repeat to combine queues"
    )
    parser.add_argument(
        "--parent", action="append", help="Only children of the named node, repeatable"
    )
    parser.add_argument(
        "--limit", type=int, help="Maximum decisions processed this run"
    )
    parser.add_argument(
        "--cache-dir",
        action="append",
        type=Path,
        help="Repeat to search local libraries in order",
    )
    run = parser.add_mutually_exclusive_group()
    run.add_argument(
        "--cache-only", action="store_true", help="Only export exact local hits"
    )
    run.add_argument(
        "--live",
        action="store_true",
        help="Use paced local owner access after cache misses",
    )
    args = parser.parse_args(argv)
    if args.limit is not None and args.limit < 1:
        parser.error("--limit must be positive")
    folders = args.cache_dir or [Path(os.getenv("GTO_CACHE_DIR", ".gto_cache"))]
    base = {}
    for name in SOURCES:
        rows = json.loads((FOLDER / f"{name}.json").read_text())
        if rows.keys() & base.keys():
            raise ValueError(f"Duplicate IDs from {name}")
        base.update(rows)
    output = _load(OUTPUT)
    rejected = {
        (tree, tuple(stacks), line): reason
        for tree, stacks, line, reason in _load(REJECTED)
    }
    queue = BranchQueue(base, output, rejected)
    write = args.live or args.cache_only
    counters = {topic: Counter() for topic in args.topic or TOPICS}
    skipped = Counter()
    processed = 0
    client = None
    for task in queue.pending(counters):
        if args.parent and task.parent not in args.parent:
            continue
        counts = counters[task.topic]
        raw = cached_preflop(folders, task.params, skipped)
        source = "cached"
        if raw is None:
            if not args.live:
                counts["pending"] += 1
                if not write:
                    processed += 1
                    if processed == args.limit:
                        break
                continue
            if client is None:
                client = _live()
            raw = client(task)
            source = "live"
        result = queue.resolve(task, raw)
        if isinstance(result, dict):
            output[task.id] = result
            counts[source] += 1
            if write:
                _save(OUTPUT, output)
        else:
            counts[result] += 1
            if write:
                _save(
                    REJECTED,
                    [[*path, reason] for path, reason in queue.rejected.items()],
                )
        processed += 1
        if write:
            print(
                processed,
                task.topic,
                task.id,
                source if isinstance(result, dict) else result,
                flush=True,
            )
        if processed == args.limit:
            break
    for topic, counts in counters.items():
        print(topic, dict(counts))
    if skipped:
        print("Ignored local entries", dict(skipped))
    print(
        "Saved" if write else "Preview",
        len(output),
        "study nodes,",
        len(queue.rejected),
        "documented exclusions",
    )


if __name__ == "__main__":
    main()
