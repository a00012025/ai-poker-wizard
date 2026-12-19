"""Run python -m scripts.study_flops to rebuild the public teaching summaries."""

import argparse
import json
import os
from pathlib import Path

from src.gtow.owner_token import bootstrap_owner_db_token
from src.hands.position_constants import POSITION_ORDERS
from src.post_session.live_gtow import LiveGTOW
from src.study.flops import family_lookup, report
from src.study.report_pacing import paced


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--families-only", action="store_true")
    if parser.parse_args().families_only:
        Path("cloudflare/study/partition.json").write_text(
            json.dumps(family_lookup(), separators=(",", ":")) + "\n"
        )
        return
    bootstrap_owner_db_token()
    owner = os.environ["GTOW_USER_ID"]
    source = LiveGTOW(fetch=paced(LiveGTOW().fetch))
    summaries = {}
    for depth in (30, 20, 50):
        for position in reversed(POSITION_ORDERS[8][:6]):
            for checked in (True, False):
                key = f"{depth}-{position}-{'ip' if checked else 'bb'}"
                summaries[key] = report(source, owner, depth, position, checked)
                print(key, summaries[key]["groups"]["all"], flush=True)
    Path("cloudflare/study/flops-data.json").write_text(
        json.dumps(summaries, indent=2, allow_nan=False) + "\n"
    )


if __name__ == "__main__":
    main()
