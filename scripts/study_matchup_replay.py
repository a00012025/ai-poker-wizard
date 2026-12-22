"""Replay local HU reports into a separate matchups.json. Never requests data.

Keep --base fixed at the snapshot before the batch. Rerun to fill new files, or
pass --verify to compare without writing. Use --require-complete for a final gate.
Add --spread-output to generate family distributions for the same accepted sides.
For a separate batch, choose --depth-examples, --position-comparisons or --coverage, and
save --plan stdout as worklist.json in a new directory. Replay with that same
batch flag and fixed --base. Pair --spread-output with the corresponding
fixed --spread-base to retain earlier family distributions.

For --coverage use --through 108 to check the first 54 pairs. Keep the full
330-entry worklist. Later files are still verified when present. Recorded
no-solution responses count towards a checkpoint but never generate a pair.
"""

import argparse
import json
import sys
from pathlib import Path
from tempfile import NamedTemporaryFile

from src.study.matchup_replay import (
    InvalidReport,
    check_previous,
    depth_worklist,
    replay,
)
from src.study.report_batches import BATCH_ROUTES
from src.study.report_spread import SpreadBatch

STUDY = Path("cloudflare/study")


def _strict_object(items):
    obj = dict(items)
    if len(obj) != len(items):
        raise InvalidReport("duplicate JSON key")
    return obj


def _load(path):
    if path.is_symlink():
        raise InvalidReport("refusing linked input")
    return json.loads(path.read_bytes(), object_pairs_hook=_strict_object)


def _write(outputs):
    """Finish encoding and staging both previews before replacing either file."""
    staged = []
    try:
        for path, rows in outputs:
            encoded = json.dumps(rows, allow_nan=False, separators=(",", ":")) + "\n"
            with NamedTemporaryFile(
                "w", encoding="utf-8", dir=path.parent, delete=False
            ) as tmp:
                staged.append((Path(tmp.name), path))
                tmp.write(encoded)
        for tmp_path, path in staged:
            tmp_path.replace(path)
    finally:
        for tmp_path, _ in staged:
            tmp_path.unlink(missing_ok=True)


def check_target(path, source, bases, verify):
    if path.is_symlink() or path.resolve().is_relative_to(source.resolve()):
        raise InvalidReport("output must be separate from the private inputs")
    if not verify and path.resolve() in {
        *(base.resolve() for base in bases if base),
        (STUDY / "matchups.json").resolve(),
        (STUDY / "report-spread.json").resolve(),
    }:
        raise InvalidReport("use a separate preview output")


def _arguments(parser, argv):
    parser.add_argument("--replay-dir", type=Path)
    parser.add_argument("--base", type=Path, default=STUDY / "matchups.json")
    batch = parser.add_mutually_exclusive_group()
    for name in BATCH_ROUTES:
        batch.add_argument("--" + name, dest="batch", action="store_const", const=name)
    parser.add_argument("--plan", action="store_true")
    parser.add_argument("--output", type=Path)
    parser.add_argument("--spread-base", type=Path)
    parser.add_argument("--spread-output", type=Path)
    parser.add_argument("--verify", action="store_true")
    gate = parser.add_mutually_exclusive_group()
    gate.add_argument("--require-complete", action="store_true")
    gate.add_argument(
        "--through", type=int, help="Last required --coverage file number (even)"
    )
    args = parser.parse_args(argv)
    if args.through is not None and (args.plan or args.batch != "coverage"):
        parser.error("--through requires --coverage replay")
    target, other = args.output, args.spread_output
    if args.plan:
        if not args.batch or any(
            (
                args.replay_dir,
                target,
                other,
                args.spread_base,
                args.verify,
                args.require_complete,
            )
        ):
            parser.error("--plan takes only a batch flag and --base")
    elif not args.replay_dir or not target:
        parser.error("replay requires --replay-dir and --output")
    if bool(args.spread_base) != bool(args.batch and other):
        parser.error("use --spread-base with an additional batch and --spread-output")
    return args


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    args = _arguments(parser, argv)
    target, other = args.output, args.spread_output
    try:
        base = _load(args.base)
        nodes = {}
        extra = ("branches", "continuations") if args.batch else ("duels",)
        for name in ("nodes", "depths", "blinds", *extra):
            table = _load(STUDY / f"{name}.json")
            if args.batch and not nodes.keys().isdisjoint(table):
                parser.error("duplicate preflop node identifier")
            nodes.update(table)
        if args.plan:
            gaps = {}
            jobs = depth_worklist(base, nodes, batch=args.batch, gaps=gaps)
            for key, count in gaps.items():
                print(
                    f"{key}: missing details for {count} hand classes", file=sys.stderr
                )
            print(json.dumps(jobs, allow_nan=False))
            return
        source = args.replay_dir.resolve()
        bases = (args.base, args.spread_base)
        check_target(target, source, bases, args.verify)
        spread = None
        if other:
            check_target(other, source, bases, args.verify)
            if target.resolve() == other.resolve():
                parser.error("outputs must be distinct")
            previous_spread = _load(args.spread_base) if args.spread_base else None
            if args.spread_base and not isinstance(previous_spread, dict):
                parser.error("invalid spread baseline")
            spread = SpreadBatch(previous_spread, matchups=base)
        jobs = _load(source / "worklist.json")
        expected = {f"{i:03d}.json" for i in range(1, len(jobs) + 1)}
        present = {p.name for p in source.glob("*.json") if p.stem.isdigit()}
        if present - expected:
            parser.error("numbered file outside worklist")

        def read(i):
            name = f"{i:03d}.json"
            if name not in present:
                return None
            proof = _load(source / name)
            if not isinstance(proof, dict):
                raise InvalidReport("invalid proof")
            return proof

        result, pending = replay(
            jobs,
            base,
            nodes,
            read,
            on_verified=spread.add if spread else None,
            batch=args.batch,
            through=args.through,
        )
        print(f"reports {len(jobs) - len(pending)}/{len(jobs)}, matchups {len(result)}")
        for status in sorted(set(pending.values())):
            ids = (f"{i:03d}" for i, reason in pending.items() if reason == status)
            print(status, " ".join(ids))
        if pending and args.require_complete:
            parser.error("unfinished worklist")
        outputs = [(target, result)]
        if spread:
            groups = spread.published(result)
            outputs.append((other, groups))
            if not args.verify and other.exists():
                previous = _load(other)
                if (
                    not isinstance(previous, dict)
                    or not previous.items() <= groups.items()
                ):
                    parser.error(
                        "previous distribution changed or no longer reproducible"
                    )
        if args.verify:
            if any(rows != _load(path) for path, rows in outputs):
                parser.error("output differs from replay")
        else:
            if target.exists():
                check_previous(base, _load(target), result)
            _write(outputs)
    except InvalidReport as exc:
        parser.error(str(exc))
    except (AttributeError, IndexError, KeyError, OSError, TypeError, ValueError):
        parser.error("unreadable or invalid input/output")


if __name__ == "__main__":
    main()
