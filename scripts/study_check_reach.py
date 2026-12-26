"""Rebuild conditional IP reports offline.

Use the original fixed --base and --replay-dir used by study_matchup_replay.
--points-dir contains OOP flop solutions keyed by the exact request. Write a
separate preview, then repeat with --verify before publishing it.
For the coverage batch, pass --coverage-ip once per incomplete IP file number.
The preview then contains the paired matchup and a separate conditional scope.
Add --compare to compare only shared IP boards across two stack depths.
"""

import argparse
from pathlib import Path

from scripts.study_equity import _cache_path
from src.study.check_reach import coverage_comparison, coverage_supplement, supplement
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
    parser.add_argument("--coverage-ip", type=int, action="append")
    parser.add_argument("--compare", action="store_true")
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
        extra = ("branches", "continuations") if args.coverage_ip else ("duels",)
        for name in ("nodes", "depths", "blinds", *extra):
            table = load_report(STUDY / f"{name}.json")
            if not nodes.keys().isdisjoint(table):
                parser.error("duplicate preflop node identifier")
            nodes.update(table)

        def read(i):
            return load_report(args.replay_dir / f"{i:03d}.json")

        def load(**params):
            entry = load_report(_cache_path(args.points_dir, params))
            if entry["is_null"] is not False or (
                args.coverage_ip and entry.get("params") != params
            ):
                raise InvalidReport("unverified cache record")
            return entry["response"]

        if args.compare:
            result = coverage_comparison(
                jobs, base, nodes, args.coverage_ip or [], read, load
            )
            pending = {}
        elif args.coverage_ip:
            result, pending = coverage_supplement(
                jobs, base, nodes, args.coverage_ip, read, load
            )
        else:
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
