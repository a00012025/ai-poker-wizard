"""Build the public pressure tables incrementally, separately from strategy decisions."""

import argparse
import json
import os
from pathlib import Path

from src.gtow.owner_token import bootstrap_owner_db_token
from src.post_session.live_gtow import LiveGTOW
from src.solver.icm_modes import _load_game_modes
from src.study.icm import bubble_fields, configurations, table_summary
from src.study.report_files import stage_reports
from src.study.report_pacing import paced


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--catalog-only", action="store_true")
    parser.add_argument("--limit", type=int)
    parser.add_argument(
        "--bubble-fields", type=Path, metavar="MODES",
        help="Only extract off-table stack counts from a local game-mode catalog",
    )
    args = parser.parse_args()
    path = Path("cloudflare/study/icm.json")
    known = {r["id"]: r for r in json.loads(path.read_text())} if path.exists() else {}
    if args.bubble_fields:
        ids = {
            key for key, t in known.items()
            if (t["track"] and t["remaining"] in (152, 160, 180, 250))
            or key in {"t11600", "t11618"}
        }
        summary = bubble_fields(json.loads(args.bubble_fields.read_bytes()), ids)
        stage_reports([(path.with_name("bubble-fields.json"), summary)])
        print(len(summary), "tables under the same tournament payout schedule")
        return
    jobs = configurations(_load_game_modes(), include_ids=known)
    tables = {}
    for t, _, _ in jobs:
        row = known.get(t["id"], t)
        if (
            any(row[k] != t[k] for k in ("stacks", "field", "stage"))
            or t["id"] in tables
        ):
            raise ValueError(t["id"])
        tables[t["id"]] = row

    def save():
        tmp = path.with_suffix(".tmp")
        tmp.write_text(
            json.dumps(list(tables.values()), allow_nan=False, separators=(",", ":"))
            + "\n"
        )
        tmp.replace(path)

    save()
    print(len(tables), "catalog entries", flush=True)
    if args.catalog_only:
        return
    if not bootstrap_owner_db_token():
        raise RuntimeError("Local GTOW identity unavailable")
    fetch = paced(
        LiveGTOW().fetch, notify=lambda delay: print("429 waiting", delay, flush=True)
    )
    count = 0
    for t, family, mode in jobs:
        key = t["id"]
        if any(tables[key]["bf"]):
            continue
        params = {
            "gametype": family["name"],
            "depth": mode["depth"],
            "stacks": "-".join(mode["stacks"]),
        }
        raw = fetch(int(os.environ["GTOW_USER_ID"]), "bubble-factors", params)
        if raw:
            tables[key] = table_summary(tables[key], raw, family, mode)
            save()
        count += 1
        print(
            count,
            key,
            t["stage"],
            sum(v is not None for v in tables[key]["bf"]),
            flush=True,
        )
        if args.limit and count >= args.limit:
            break


if __name__ == "__main__":
    main()
