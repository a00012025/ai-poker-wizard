"""python -m scripts.study_matchups path/to/heads-up-lines.json"""

import argparse
import json
import os
from pathlib import Path

from src.gtow.api import get_spot_solution
from src.gtow.owner_token import bootstrap_owner_db_token
from src.post_session.live_gtow import LiveGTOW
from src.study.matchups import current_tree, matchup, pending, selected_paths
from src.study.report_pacing import paced

STUDY = Path("cloudflare/study")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("lines", type=Path)
    parser.add_argument(
        "--pending", action="store_true", help="Print unrequested preflop lines offline"
    )
    parser.add_argument(
        "--depth-examples",
        action="store_true",
        help="Include selected additional depth examples from nodes, depths and blinds",
    )
    parser.add_argument("--rebuild", action="store_true")
    args = parser.parse_args()
    reports = json.loads((STUDY / "flops-data.json").read_text())
    target = STUDY / "matchups.json"
    output = (
        [] if args.rebuild or not target.exists() else json.loads(target.read_text())
    )
    output = [r for r in output if current_tree(r)]
    lines = json.loads(args.lines.read_text())
    if args.pending:
        if args.depth_examples:
            parser.error(
                "--pending only reads the provided lines, --depth-examples may call GTOW"
            )
        print(json.dumps(list(pending(lines, output)), indent=2))
        return
    bootstrap_owner_db_token()
    owner = int(os.environ["GTOW_USER_ID"])

    def throttle(delay):
        print(f"429 · waiting {delay:g}s before retrying this query", flush=True)

    source = LiveGTOW(fetch=paced(LiveGTOW().fetch, notify=throttle))
    if args.depth_examples:
        base = {}
        for filename in ("nodes", "depths", "blinds"):
            base.update(json.loads((STUDY / f"{filename}.json").read_text()))
        lines.extend(
            selected_paths(
                [10, 12, 14, 17, 25, 35, 40, 60, 100],
                base,
                paced(get_spot_solution, notify=throttle),
            )
        )
    for line in pending(lines, output):
        item = matchup(source, owner, line, reports)
        output.append(item)
        print(
            len(output),
            item["depth"],
            item["opener"],
            item["defender"],
            item["pot"],
            *[item[r].get("status", "ok") for r in ("oop", "ip")],
            flush=True,
        )
        tmp = target.with_suffix(".tmp")
        tmp.write_text(
            json.dumps(output, allow_nan=False, separators=(",", ":")) + "\n"
        )
        tmp.replace(target)


if __name__ == "__main__":
    main()
