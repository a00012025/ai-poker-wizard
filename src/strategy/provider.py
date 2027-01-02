"""Bounded retries for strategy indexing. Never log request or response bodies."""

import logging
import os
import random
import time

import requests


class ProviderUnavailable(requests.HTTPError):
    """Account-wide failure. Stop submitting the rest of this site's articles."""


def post(operation, url, *, json, timeout, retries=2):
    for attempt in range(retries + 1):
        delay = 2 ** (attempt + 1) + random.random()
        try:
            response = requests.post(
                url,
                headers={"Authorization": "Bearer " + os.environ["OPENAI_API_KEY"]},
                json=json,
                timeout=timeout,
                allow_redirects=False,
            )
            response.raise_for_status()
            return response
        except requests.HTTPError as exc:
            if exc.response is None:
                raise
            status = exc.response.status_code
            try:
                code = exc.response.json()["error"]["code"]
            except (KeyError, TypeError, ValueError):
                code = None
            if code not in (
                "insufficient_quota",
                "rate_limit_exceeded",
                "billing_hard_limit_reached",
            ):
                code = "unknown"
            logging.warning("OpenAI %s HTTP %s (%s)", operation, status, code)
            if status in (401, 403) or code in ("insufficient_quota", "billing_hard_limit_reached"):
                raise ProviderUnavailable(response=exc.response) from exc
            if attempt == retries or status not in (408, 429, 500, 502, 503, 504):
                raise
            wait = exc.response.headers.get("Retry-After")
            if wait is not None:
                # Leave longer or date-based waits to the service retry.
                if not wait.isdecimal() or len(wait) > 3 or int(wait) > 90:
                    raise ProviderUnavailable(response=exc.response) from exc
                delay = max(delay, int(wait))
        except (requests.Timeout, requests.ConnectionError) as exc:
            logging.warning("OpenAI %s %s", operation, type(exc).__name__)
            if attempt == retries:
                raise
        time.sleep(delay)
