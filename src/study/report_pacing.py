"""Serial pacing for study exports and safe reporting of server delays."""

import time
from email.utils import parsedate_to_datetime
from math import ceil

from requests import HTTPError
from urllib3.exceptions import InvalidHeader
from urllib3.util.retry import Retry


def retry_after(response):
    """Show the server's delay, not urllib3's capped automatic retry delay."""
    value = response.headers.get("Retry-After", "").strip()
    if not value:
        return None
    try:
        if value.isascii() and value.isdecimal():
            return int(value)
        deadline = parsedate_to_datetime(value)
        if deadline.tzinfo is not None:
            return max(0, ceil(deadline.timestamp() - time.time()))
    except (ValueError, TypeError, OverflowError, OSError):
        return None


def paced(fetch, *, wait=time.sleep, notify=None, interval=3, stop_on_429=False):
    """Keep the current branch in memory during throttling. Never retry auth here."""
    started = False

    def request(*args, **kwargs):
        nonlocal started
        if started:
            wait(interval)
        started = True
        backoff = 240
        while True:
            try:
                return fetch(*args, **kwargs)
            except HTTPError as exc:
                if (
                    stop_on_429
                    or exc.response is None
                    or exc.response.status_code != 429
                ):
                    raise
                header = exc.response.headers.get("Retry-After")
                try:
                    delay = (
                        max(3, Retry().parse_retry_after(header)) if header else backoff
                    )
                except InvalidHeader:
                    delay = backoff
                if notify:
                    notify(delay)
                wait(delay)
                backoff *= 2

    return request
