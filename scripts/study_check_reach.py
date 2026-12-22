"""Rebuild the separate 50bb check-reach supplement offline.

Use the original fixed --base and --replay-dir used by study_matchup_replay.
--points-dir contains OOP flop solutions keyed by the exact request. Write a
separate preview, then repeat with --verify before publishing it.
"""

import argparse
from pathlib import Path

from scripts.study_equity import _cache_path
from src.study.check_reach import supplement
from src.study.matchup_replay import InvalidReport
from src.study.report_files import STUDY, check_target, load_report, stage_reports


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__, allow_abbrev=False)
    parser.add_argument("--replay-dir", type=Path, required=True)
    parser.add_argument("--points-dir", type=Path, required=True)
    parser.add_argument("--base", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--verify", action="store_true")
    parser.add_argument("--require-complete", action="store_true")
    args = parser.parse_args(argv)
    target = args.output
    try:
        for path in (args.replay_dir, args.points_dir):
            if not path.is_dir():
                parser.error("missing source directory")
            check_target(target, path, (args.base,), args.verify)
        if not args.verify and target.resolve().is_relative_to(STUDY.resolve()):
            parser.error("write a separate preview outside the public data")
        jobs = load_report(args.replay_dir / "worklist.json")
        base = load_report(args.base)
        nodes = {}
        for name in ("nodes", "depths", "blinds", "duels"):
            table = load_report(STUDY / f"{name}.json")
            if not nodes.keys().isdisjoint(table):
                parser.error("duplicate preflop node identifier")
            nodes.update(table)

        def read(i):
            return load_report(args.replay_dir / f"{i:03d}.json")

        def load(**params):
            entry = load_report(_cache_path(args.points_dir, params))
            if entry["is_null"] is not False:
                raise InvalidReport("unverified cache record")
            return entry["response"]

        result, pending = supplement(jobs, base, nodes, read, load)
        print(f"verified {len(result)}/{len(result) + len(pending)} IP paths")
        for reason in sorted(set(pending.values())):
            print(
                reason,
                *(f"{i:03d}" for i, status in pending.items() if status == reason),
            )
        if pending and args.require_complete:
            parser.error("unverified exclusions remain")
        if args.verify:
            if result != load_report(target):
                parser.error("supplement differs from replay")
        else:
            if target.exists():
                previous = load_report(target)
                if (
                    not isinstance(previous, dict)
                    or not previous.items() <= result.items()
                ):
                    parser.error("previously verified scope changed or missing")
            stage_reports([(target, result)])
    except InvalidReport as exc:
        parser.error(str(exc))
    except (AttributeError, IndexError, KeyError, OSError, TypeError, ValueError):
        parser.error("unreadable or invalid input/output")


if __name__ == "__main__":
    main()
