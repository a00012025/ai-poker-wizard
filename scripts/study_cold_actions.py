"""Preview matched study tables offline, or export a verified reader index."""

import argparse
from collections import Counter
import json
from math import isfinite
from pathlib import Path
from tempfile import NamedTemporaryFile

from src.study.cold_actions import ColdQueue, DEFENCES, SOURCES, TIERS, tables
from src.study.preflop_cache import cached_preflop

FOLDER = Path("cloudflare/study")


def sources(folder):
    selected = tables(json.loads((folder / "solutions.json").read_text()))
    paths = {(t.tree, t.stacks) for t in selected}
    ids = set()
    base = {}
    for name in (*SOURCES, DEFENCES):
        path = folder / (name + ".json")
        if name == DEFENCES and not path.exists():
            continue
        group = json.loads(path.read_bytes())
        if ids & group.keys():
            raise ValueError(f"Duplicate study ID in {name}")
        ids.update(group)
        base.update(
            (key, n)
            for key, n in group.items()
            if not n["board"] and (n["gametype"], tuple(n["stacks"])) in paths
        )
        del group
    return selected, base


def _save(path, document):
    path.parent.mkdir(parents=True, exist_ok=True)
    with NamedTemporaryFile("w", dir=path.parent, delete=False) as stream:
        tmp = Path(stream.name)
        try:
            json.dump(document, stream, allow_nan=False, separators=(",", ":"))
            stream.write("\n")
        except BaseException:
            tmp.unlink(missing_ok=True)
            raise
    tmp.replace(path)


def _options(argv):
    parser = argparse.ArgumentParser(description=__doc__, allow_abbrev=False)
    parser.add_argument("--tier", choices=TIERS, action="append")
    parser.add_argument(
        "--table", type=int, action="append", help="Public solutions.json table ID"
    )
    parser.add_argument("--study-dir", type=Path, default=FOLDER)
    parser.add_argument("--cache-dir", type=Path, action="append")
    parser.add_argument("--output", type=Path)
    parser.add_argument(
        "--status", type=Path, default=Path(".gto_cache/study-cold-status.json")
    )
    parser.add_argument(
        "--limit", type=int, help="Maximum new decisions, including cached replies"
    )
    parser.add_argument("--interval", type=float, default=20)
    parser.add_argument("--details", action="store_true")
    parser.add_argument(
        "--replies",
        action="store_true",
        help=(
            "Follow SB shoves to BB and the opener after a fold, and opener "
            "4bet shoves back to SB. Reuse the original checkpoint. With "
            "--panels, export only the additional verified slot index."
        ),
    )
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument(
        "--panels",
        type=Path,
        metavar="PATH",
        help="Write only the verified slot index. Use --output as an optional staged input. No cache or provider reads.",
    )
    mode.add_argument(
        "--cache-only", action="store_true", help="Write verified offline replays"
    )
    mode.add_argument(
        "--fill",
        action="store_true",
        help="Resolve cache misses using spot-solution only",
    )
    args = parser.parse_args(argv)
    if not isfinite(args.interval) or args.interval < 20:
        parser.error("--interval must be finite and at least 20 seconds")
    if args.limit is not None and args.limit < 1:
        parser.error("--limit must be positive")
    if args.fill and not (args.tier and args.limit):
        parser.error("--fill requires --tier and --limit")
    args.output = args.output or args.study_dir / "cold-actions.json"
    args.cache_dir = args.cache_dir or [Path(".gto_cache")]
    shared = (args.study_dir / f"{DEFENCES}.json").resolve()
    if shared in (args.output.resolve(), args.status.resolve()):
        parser.error("Cannot overwrite the shared first defences")
    if args.output.resolve() == args.status.resolve():
        parser.error("The output and status files must be different")
    if args.panels:
        inputs = [
            args.output,
            args.status,
            *(
                args.study_dir / f"{name}.json"
                for name in (*SOURCES, DEFENCES, "solutions", "cold-actions")
            ),
        ]
        if args.panels.resolve() in {path.resolve() for path in inputs}:
            parser.error("--panels must not overwrite a study input")
    return args


def main(argv=None, *, provider=None):
    args = _options(argv)
    groups, base = sources(args.study_dir)
    selected = [
        t
        for t in groups
        if (not args.tier or t.tier in args.tier)
        and (not args.table or t.id in args.table)
    ]
    if not selected or set(args.table or ()) - {t.id for t in selected}:
        raise ValueError("No matching cold-action table for this selection")

    def load(path):
        return json.loads(path.read_text()) if path.exists() else {}

    published = args.study_dir / "cold-actions.json"
    checkpoint = load(published)
    if args.output.resolve() != published.resolve():
        staged = load(args.output)
        for key in checkpoint.keys() & staged.keys():
            if checkpoint[key] != staged[key]:
                raise ValueError(f"Conflicting published decision {key}")
        checkpoint.update(staged)
    queue = ColdQueue(groups, base, checkpoint, load(args.status), replies=args.replies)
    initial = queue.states()
    if args.panels:
        panels = queue.panels(selected)
        _save(args.panels, panels)
        print(
            "Verified panels", len(panels), "decisions", sum(map(len, panels.values()))
        )
        return
    print(
        "Starting",
        dict(Counter(s.status for s in initial if s.table in selected)),
        flush=True,
    )
    skipped, counts = Counter(), Counter()
    request = None
    write = args.fill or args.cache_only
    for table in selected:
        if args.limit and counts.total() >= args.limit:
            break
        for state in queue.panel(table):
            if state.status != "pending":
                continue
            task = state.task
            raw = cached_preflop(args.cache_dir, task.params, skipped)
            if raw is None:
                if not args.fill:
                    continue
                if request is None:
                    if provider is None:
                        from src.study.access import preflop_client

                        provider = preflop_client
                    request = provider(interval=args.interval)
                raw = request(task.params)
                counts["spot-solution"] += 1
            else:
                counts["offline"] += 1
            result = queue.resolve(task, raw)
            if write:
                if isinstance(result, str):
                    _save(args.status, queue.rejected)
                else:
                    _save(args.output, queue.output)
            if write or args.details:
                print(
                    "replayed" if not write else "saved",
                    task.id,
                    result if isinstance(result, str) else task.actor,
                    flush=True,
                )
            if args.limit and counts.total() >= args.limit:
                break
    states = [s for s in queue.states() if s.table in selected]
    for s in states:
        if args.details or s.status == "unreachable" or "0.005" in s.note:
            link = f"via {s.via}" if s.via else ""
            print(s.status, s.id, s.task.line if s.task else "", s.note, link)
    print("Written" if write else "Dry run", dict(counts), "skipped", dict(skipped))
    print("Total", len(states), dict(Counter(s.status for s in states)), flush=True)


if __name__ == "__main__":
    main()
