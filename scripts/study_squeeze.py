"""Rebuild legacy lessons (no arguments) or verify and merge exact --depth replays offline."""

import argparse
from collections import Counter
import json
from math import isfinite
from pathlib import Path
import sys

from scripts.study_cold_actions import _save
from scripts.study_equity import _cache_path, _verified_cache_entry, read_sources
from scripts.study_expand_tables import CACHE, FOLDER
from src.gtow.cache import operation_cache
from src.study.expand_tables import _exact
from src.study.preflop_cache import cached_preflop
from src.study.squeeze import build_squeeze
from src.study.squeeze_depths import DEEP, SHORT, SqueezeDepths

SOURCES = ("nodes", "duels", "depths", "squeeze", "continuations", "branches")


def _legacy(duels):
    from src.gtow.api import get_spot_solution
    from src.gtow.owner_token import bootstrap_owner_db_token

    if not bootstrap_owner_db_token():
        raise RuntimeError("Local GTOW identity unavailable")
    target = FOLDER / "squeeze.json"
    nodes = build_squeeze(
        get_spot_solution,
        json.loads((FOLDER / "nodes.json").read_text()),
        json.loads(duels.read_text()),
        previous=json.loads(target.read_bytes()) if target.exists() else None,
    )
    _save(target, nodes)
    print(f"Exported {len(nodes)} squeeze nodes")


def _options(argv):
    parser = argparse.ArgumentParser(description=__doc__, allow_abbrev=False)
    parser.add_argument("--duels", type=Path, help="Legacy live rebuild only")
    if not argv or argv[0].split("=")[0] == "--duels":
        return parser.parse_args(argv)
    parser.add_argument("--depth", type=int, choices=(30, *DEEP), action="append")
    parser.add_argument("--all-depths", action="store_true", help="Select 35–100bb")
    parser.add_argument(
        "--published-short",
        action="store_true",
        help="Include existing 8–25bb first squeeze decisions on the no-limp tree",
    )
    parser.add_argument(
        "--cache-dir", type=Path, action="append", help="Read-only input"
    )
    parser.add_argument("--output-dir", type=Path, default=Path("/tmp/study-squeeze"))
    parser.add_argument("--details", action="store_true")
    parser.add_argument("--limit", type=int, help="Maximum live requests")
    parser.add_argument("--interval", type=float, default=20)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument(
        "--dry-run", action="store_true", help="Preview only (default with --depth)"
    )
    mode.add_argument(
        "--cache-only", action="store_true", help="Stage exact local solutions"
    )
    mode.add_argument(
        "--fill",
        action="store_true",
        help="Stage cache hits, then request missing solutions",
    )
    mode.add_argument(
        "--verify",
        action="store_true",
        help="Rebuild only from private replays and compare with the export",
    )
    mode.add_argument(
        "--merge",
        action="store_true",
        help="Verify all selected exports offline, then add hand details in place",
    )
    args = parser.parse_args(argv)
    if args.duels or not (args.depth or args.all_depths or args.published_short):
        parser.error(
            "Specify --depth, --all-depths or --published-short without --duels"
        )
    if args.fill and (not args.limit or args.limit < 1):
        parser.error("--fill requires a positive --limit")
    if args.limit is not None and not args.fill:
        parser.error("--limit requires --fill")
    if not isfinite(args.interval) or args.interval < 20:
        parser.error("--interval must be finite and at least 20 seconds")
    args.cache_dir = args.cache_dir or [CACHE, Path("../ai-poker-wizard/.gto_cache")]
    outputs = (args.output_dir.resolve(), (args.output_dir / "replays").resolve())
    if any(
        target.is_relative_to(p.resolve())
        for target in outputs
        for p in [FOLDER, *args.cache_dir]
    ):
        parser.error("--output-dir must not replace study or cache inputs")
    chosen = set(args.depth or ())
    if args.all_depths:
        chosen.update(DEEP)
    if args.published_short:
        chosen.update(SHORT)
    args.depth = sorted(chosen)
    return args


def _merge(sources, output):
    # replay() has already compared every original field including hand-level
    # EVs. Preserve legacy reader URLs and owners. New IDs follow BranchQueue.
    owners = {key: name for name, rows in sources.items() for key in rows}
    changed = set()
    for rows in output.values():
        for key, full in rows.items():
            name = owners.get(key, "branches")
            published = sources[name].get(key)
            if not published or len(published["hands"]) < len(full["hands"]):
                sources[name][key] = full
                changed.add(name)
    for name in sorted(changed):
        _save(FOLDER / f"{name}.json", sources[name])


def main(argv=None, *, provider=None):
    args = _options(sys.argv[1:] if argv is None else argv)
    if not hasattr(args, "depth"):
        return _legacy(args.duels or FOLDER / "duels.json")
    sources, base = read_sources(FOLDER, SOURCES)
    strict = args.verify or args.merge
    q = SqueezeDepths(
        base, json.loads((FOLDER / "solutions.json").read_bytes()), args.depth
    )
    replays = args.output_dir / "replays"
    paths = {d: args.output_dir / f"squeeze-{d}.json" for d in args.depth}
    output = {d: {} for d in paths}
    write = args.cache_only or args.fill
    counts = {d: Counter() for d in paths}
    skipped = Counter()
    missing = []

    def accept(task, raw, source):
        depth = task.stacks[0]
        output[depth][task.id] = q.replay(task, raw)
        if write and source != "saved":
            replays.mkdir(mode=0o700, parents=True, exist_ok=True)
            # Only fields used to reproduce this decision. Never copy usage or identity.
            replay = {
                k: raw[k]
                for k in ("game", "players_info", "action_solutions", "warning")
            }
            _verified_cache_entry(replays, task.params, replay)
        counts[depth][source] += 1
        if args.details:
            print(source, task.id, task.actor, flush=True)

    for task in q.tasks():
        stats = counts[task.stacks[0]]
        stats["existing"] += task.id in base
        if _cache_path(replays, task.params).exists():
            raw = cached_preflop([replays], task.params, skipped)
            accept(task, raw, "saved")
            continue
        raw = None if strict else cached_preflop(args.cache_dir, task.params, skipped)
        if raw is None:
            missing.append(task)
            stats["pending"] += 1
        else:
            accept(task, raw, "cache")

    for depth, path in paths.items():
        if path.exists() or strict:
            saved = json.loads(path.read_bytes())
            # A resumed run may have new cache hits or a replay saved immediately
            # before an interruption. Never silently lose or alter any saved row.
            expected = output[depth]
            if not strict:
                expected = {k: v for k, v in expected.items() if k in saved}
            if _exact(saved) != _exact(expected):
                raise ValueError(f"Unverified or changed export: {path}")
        if write:
            _save(path, output[depth])

    if args.merge:
        _merge(sources, output)

    if args.fill and missing:
        if provider is None:
            from src.study.access import preflop_client

            provider = preflop_client
        request = provider(interval=args.interval, stop_on_429=True)
        for task in missing[: args.limit]:
            print("requesting", task.id, flush=True)
            with operation_cache():
                raw = request(task.params)
            accept(task, raw, "live")
            depth = task.stacks[0]
            counts[depth]["pending"] -= 1
            _save(paths[depth], output[depth])
    if args.details:
        for task in missing:
            if task.id not in output[task.stacks[0]]:
                print("pending", task.id, task.actor)
    for depth, stats in counts.items():
        print(
            f"{depth}bb",
            *(
                f"{name}={stats[name]}"
                for name in ("existing", "saved", "cache", "live", "pending")
            ),
        )
    status = "Verified" if strict else "Staged" if write else "Dry run"
    print(
        "Merged" if args.merge else status,
        f"complete={sum(map(len,output.values()))}",
        f"pending={sum(c['pending'] for c in counts.values())}",
        f"skipped={dict(skipped)}",
    )


if __name__ == "__main__":
    main()
