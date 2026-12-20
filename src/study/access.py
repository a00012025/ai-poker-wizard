"""Paced access to preflop solutions for offline study exports."""

import os
from time import sleep

from requests import HTTPError

from src.gtow.owner_token import bootstrap_owner_db_token
from src.post_session.live_gtow import LiveGTOW, ProviderAccessDenied
from src.study.report_pacing import paced


def preflop_client(*, interval=5, stop_on_429=False):
    """Create one owner-scoped request function per export run."""
    if not bootstrap_owner_db_token() or not os.getenv("GTOW_USER_ID"):
        raise RuntimeError("Verified local GTOW owner unavailable")
    owner = int(os.environ["GTOW_USER_ID"])
    fetch = paced(
        LiveGTOW().fetch,
        interval=interval,
        stop_on_429=stop_on_429,
        wait=lambda delay: sleep(max(interval, delay)),
        notify=lambda delay: print("429 waiting", max(interval, delay), flush=True),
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
