"""Build the matched knockout study nodes with python -m scripts.study_knockouts."""

import argparse
import json
import os
from pathlib import Path
from time import sleep

from requests import HTTPError

from src.gtow.owner_token import bootstrap_owner_db_token
from src.post_session.live_gtow import LiveGTOW, ProviderAccessDenied
from src.study.knockouts import configurations, knockout_spots
from src.study.report_pacing import paced


def _client():
    if not bootstrap_owner_db_token() or not os.getenv("GTOW_USER_ID"):
        raise RuntimeError("Verified local GTOW owner unavailable")
    owner = int(os.environ["GTOW_USER_ID"])
    fetch = paced(
        LiveGTOW().fetch,
        interval=5,
        wait=lambda delay: sleep(max(5, delay)),
        notify=lambda delay: print("429 waiting", max(5, delay), flush=True),
    )

    def request(params):
        query = dict(
            params, board="", flop_actions="", turn_actions="", river_actions=""
        )
        try:
            return fetch(owner, "spot-solution", query)
        except ProviderAccessDenied:
            raise RuntimeError("GTOW 403") from None
        except HTTPError as exc:
            status = exc.response.status_code if exc.response is not None else "unknown"
            raise RuntimeError(f"GTOW HTTP {status}") from None
        except Exception as exc:
            raise RuntimeError(f"GTOW request failed: {type(exc).__name__}") from None

    return request


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--check", action="store_true", help="Replay only saved nodes offline"
    )
    parser.add_argument("--catalog-only", action="store_true")
    args = parser.parse_args()
    folder = Path("cloudflare/study")
    path = folder / "knockouts.json"
    regular = json.loads((folder / "icm.json").read_text())
    tables = configurations(
        json.loads(Path(".game_modes_cache.json").read_text()), regular
    )
    if not tables:
        raise RuntimeError("No matching PKO tables")
    print(len(tables), "matched tables", flush=True)
    if args.catalog_only:
        for t in tables:
            print(
                t["id"],
                t["mode"],
                t["field"],
                t["stage"],
                t["remaining"],
                t["track"],
                t["stacks"][0],
            )
        return

    base = {}
    for name in ("nodes", "blinds", "squeeze", "continuations"):
        existing = json.loads((folder / f"{name}.json").read_text())
        base.update({k: n for k, n in existing.items() if n["mode"] == "PKO"})
    output = json.loads(path.read_text()) if path.exists() else {}
    if base.keys() & output.keys():
        raise ValueError("PKO checkpoint shadows a published decision")
    base.update(output)
    client = None

    def fetch(**params):
        nonlocal client
        if args.check:
            raise ValueError(f"Missing PKO decision: {params}")
        if client is None:
            client = _client()
        return client(params)

    for key, node in knockout_spots(tables, base, fetch):
        output[key] = node
        tmp = path.with_suffix(".tmp")
        tmp.write_text(
            json.dumps(output, allow_nan=False, separators=(",", ":")) + "\n"
        )
        tmp.replace(path)
        print(len(output), key, flush=True)
    print(
        len(output),
        "new PKO study nodes including ICM controls,",
        len(base),
        "including prior study data",
        flush=True,
    )


if __name__ == "__main__":
    main()
