"""Owner-only clients for study exports."""

import os
from contextlib import contextmanager
from functools import partial
from time import sleep

from requests import HTTPError, RequestException

from src.gtow.owner_token import bootstrap_owner_db_token
from src.gtow.token import TokenExpiredError
from src.post_session.live_gtow import LiveGTOW, ProviderAccessDenied, _fetch_for_user
from src.study.report_pacing import paced, retry_after


def _owner():
    if not bootstrap_owner_db_token() or not os.getenv("GTOW_USER_ID"):
        raise RuntimeError("Verified local GTOW owner unavailable")
    return int(os.environ["GTOW_USER_ID"])


@contextmanager
def report_session():
    """Share one gate across the whole batch, including both sides of a matchup."""
    owner = _owner()
    reports = paced(
        partial(_fetch_for_user, retry_report=False),
        wait=sleep,
        interval=120,
        stop_on_429=True,
    )

    def fetch(user_id, endpoint, params):
        source = reports if endpoint == "aggregated-report" else _fetch_for_user
        return source(user_id, endpoint, params)

    try:
        yield owner, LiveGTOW(fetch=fetch)
    except ProviderAccessDenied:
        raise RuntimeError("報表已停止，GTOW HTTP 403") from None
    except HTTPError as exc:
        response = exc.response
        code = response.status_code if response is not None else "unknown"
        seconds = retry_after(response) if code == 429 else None
        hint = f"，Retry-After 為 {seconds} 秒" if seconds is not None else ""
        raise RuntimeError(f"報表已停止，GTOW HTTP {code}{hint}") from None
    except (RequestException, TokenExpiredError) as exc:
        raise RuntimeError(f"報表已停止，GTOW {type(exc).__name__}") from None


def preflop_client(*, interval=5, stop_on_429=False):
    """Create one owner-scoped request function per export run."""
    return _study_client("spot-solution", interval, stop_on_429)


def pressure_client(*, interval=20, stop_on_429=True):
    return _study_client("bubble-factors", interval, stop_on_429)


def _study_client(endpoint, interval, stop_on_429):
    owner = _owner()
    fetch = paced(
        LiveGTOW().fetch,
        interval=interval,
        stop_on_429=stop_on_429,
        wait=lambda delay: sleep(max(interval, delay)),
        notify=lambda delay: print("429 waiting", max(interval, delay), flush=True),
    )

    def request(params):
        query = dict(params)
        if endpoint == "spot-solution":
            query.update(board="", flop_actions="", turn_actions="", river_actions="")
        try:
            return fetch(owner, endpoint, query)
        except ProviderAccessDenied:
            raise RuntimeError("GTOW 403") from None
        except HTTPError as exc:
            status = exc.response.status_code if exc.response is not None else "unknown"
            raise RuntimeError(f"GTOW HTTP {status}") from None
        except Exception as exc:
            raise RuntimeError(f"GTOW request failed: {type(exc).__name__}") from None

    return request
