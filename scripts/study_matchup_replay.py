"""Replay local HU reports into a separate matchups.json. Never requests data.

Keep --base fixed at the snapshot before the batch. Rerun to fill new files, or
pass --verify to compare without writing. Use --require-complete for a final gate.
"""

import argparse
import json
from pathlib import Path
from tempfile import NamedTemporaryFile

from src.study.matchup_replay import InvalidReport, check_previous, replay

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


def _write(path, rows):
    encoded = json.dumps(rows, allow_nan=False, separators=(",", ":")) + "\n"
    tmp = NamedTemporaryFile("w", encoding="utf-8", dir=path.parent, delete=False)
    tmp_path = Path(tmp.name)
    try:
        with tmp:
            tmp.write(encoded)
        tmp_path.replace(path)
    finally:
        tmp_path.unlink(missing_ok=True)


def check_target(path, source, base, verify):
    if path.is_symlink() or path.resolve().is_relative_to(source.resolve()):
        raise InvalidReport("output must be separate from the private inputs")
    if not verify and path.resolve() in {
        base.resolve(),
        (STUDY / "matchups.json").resolve(),
    }:
        raise InvalidReport("use a separate preview output")


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--replay-dir", type=Path, required=True)
    parser.add_argument("--base", type=Path, default=STUDY / "matchups.json")
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--verify", action="store_true")
    parser.add_argument("--require-complete", action="store_true")
    args = parser.parse_args(argv)
    source, target = args.replay_dir.resolve(), args.output
    try:
        check_target(target, source, args.base, args.verify)
        jobs = _load(source / "worklist.json")
        base = _load(args.base)
        nodes = {}
        for name in ("nodes", "depths", "blinds", "duels"):
            nodes.update(_load(STUDY / f"{name}.json"))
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

        result, pending = replay(jobs, base, nodes, read)
        print(f"reports {len(jobs)-len(pending)}/{len(jobs)}, matchups {len(result)}")
        for status in sorted(set(pending.values())):
            ids = (f"{i:03d}" for i, reason in pending.items() if reason == status)
            print(status, " ".join(ids))
        if pending and args.require_complete:
            parser.error("unfinished worklist")
        if args.verify:
            if result != _load(target):
                parser.error("output differs from replay")
        else:
            if target.exists():
                check_previous(base, _load(target), result)
            _write(target, result)
    except InvalidReport as exc:
        parser.error(str(exc))
    except (KeyError, OSError, TypeError, ValueError):
        parser.error("unreadable or invalid input/output")


if __name__ == "__main__":
    main()
