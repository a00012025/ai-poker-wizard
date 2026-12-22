"""Run python -m scripts.study_flops to rebuild the public teaching summaries."""

import argparse
import json
from functools import partial
from pathlib import Path

from src.hands.position_constants import POSITION_ORDERS
from src.study.flop_comparisons import flop_comparisons
from src.study.flops import family_lookup, report
from src.study.matchup_replay import InvalidReport
from src.study.matchups import flop_key
from src.study.report_files import STUDY, check_target, load_report, stage_reports


def _sources(directories):
    for source in directories:
        jobs = load_report(source / "worklist.json")
        for i, (line, checked) in enumerate(jobs, 1):
            path = source / f"{i:03d}.json"
            if path.is_file():
                yield line, checked, partial(load_report, path)


def _compare(args):
    matches = STUDY / "matchups.json"
    for source in args.reports:
        check_target(args.output, source, [args.base, matches], args.verify)
    rows = flop_comparisons(
        load_report(matches), load_report(args.base), _sources(args.reports)
    )
    if args.verify:
        if rows != load_report(args.output):
            raise InvalidReport("flop comparison verification failed")
    else:
        if (
            args.output.exists()
            and not load_report(args.output).items() <= rows.items()
        ):
            raise InvalidReport("previous comparisons would be lost or modified")
        stage_reports([(args.output, rows)])
    print(f"Verified {len(rows)} reports for {len(rows) // 2} openings")


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--families-only", action="store_true")
    mode.add_argument(
        "--reports", type=Path, nargs="+", help="Rebuild from verified local batches"
    )
    parser.add_argument("--output", type=Path, help="Separate offline preview")
    parser.add_argument("--base", type=Path)
    parser.add_argument("--verify", action="store_true")
    args = parser.parse_args(argv)
    if args.reports:
        if not args.output:
            parser.error("--reports requires --output")
        args.base = args.base or STUDY / "flops-data.json"
        try:
            _compare(args)
        except (ValueError, KeyError, TypeError, OSError, AttributeError, IndexError):
            parser.error("cannot verify flop comparisons")
        return
    if args.output or args.verify or args.base:
        parser.error("--output, --base and --verify require --reports")
    if args.families_only:
        Path("cloudflare/study/partition.json").write_text(
            json.dumps(family_lookup(), separators=(",", ":")) + "\n"
        )
        return
    from src.study.access import report_session

    target = STUDY / "flops-data.json"
    summaries = load_report(target) if target.exists() else {}
    with report_session() as (owner, source):
        for depth in (30, 20, 50):
            for position in reversed(POSITION_ORDERS[8][:6]):
                for checked in (True, False):
                    key = flop_key(dict(depth=depth, opener=position), checked)
                    summaries[key] = report(
                        source, str(owner), depth, position, checked
                    )
                    print(key, summaries[key]["groups"]["all"], flush=True)
    stage_reports([(target, summaries)])


if __name__ == "__main__":
    main()
