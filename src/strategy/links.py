"""Index public references without requesting the publisher or an archived page.

The Internet Archive CDX API is queried only for original URL records. A single
cache-only web search per site supplements its slower discovery of new links.
Neither list is exhaustive, so an omitted link is not evidence of deletion.
"""

import logging
import re
import time
from datetime import date
from urllib.parse import urlencode, urlsplit

import requests

from src.strategy.provider import post
from src.strategy.sources import Article, Sources

_ARCHIVE = "https://web.archive.org"
_PREFIXES = {
    "pokercode": "https://www.pokercode.com/blog/",
    "pokerstars": "https://www.pokerstars.com/poker/learn/strategies/",
}
_ACRONYMS = set("bb btn bvb ev gto hud icm mdf mtt nlhe pfr pko plo sng vpip wcoop wsop".split())


def _archive(source: Sources, prefix: str) -> list[str]:
    query = urlencode(
        {
            "url": prefix.removeprefix("https://") + "*",
            "output": "json",
            "filter": "statuscode:200",
            "fl": "original",
            "collapse": "urlkey",
            "from": 2024,
        }
    )
    url = f"{_ARCHIVE}/cdx/search/cdx?{query}"
    try:
        response = source._get(_ARCHIVE, url)
    except (requests.Timeout, requests.ConnectionError, requests.HTTPError) as exc:
        if isinstance(exc, requests.HTTPError) and (
            exc.response is None
            or exc.response.status_code not in {408, 500, 502, 503, 504}
            or "Retry-After" in exc.response.headers
        ):
            raise
        logging.warning("CDX lookup for %s failed (%s), retrying once", prefix, type(exc).__name__)
        time.sleep(2)
        response = source._get(_ARCHIVE, url)
    rows = response.json()
    if not rows or rows[0] != ["original"]:
        raise ValueError("Unexpected CDX index")
    return [url for (url,) in rows[1:]]


def _recent(prefix: str) -> list[str]:
    domain_path = prefix.removeprefix("https://")
    response = post(
        "search",
        "https://api.openai.com/v1/responses",
        json={
            "model": "gpt-6-luna",
            "store": False,
            "tool_choice": "required",
            "max_tool_calls": 1,
            "reasoning": {"effort": "low"},
            "max_output_tokens": 440,
            "input": (
                f"Today is {date.today().isoformat()}. Find the latest individual poker strategy "
                f"article URLs on site:{domain_path}, especially MTT, Cash, ICM, hand analysis. "
                "Prioritize recent articles, no date filter. Do one web search only. "
                "Skip promotions, product updates and news. "
                "Reply only OK, source records are collected separately."
            ),
            "tools": [
                {
                    "type": "web_search",
                    "external_web_access": False,
                    "filters": {"allowed_domains": [urlsplit(prefix).netloc]},
                }
            ],
            "include": ["web_search_call.action.sources"],
        },
        timeout=(5, 60),
    )
    # Model-generated prose is never a source of URL evidence.
    for item in response.json()["output"]:
        if item["type"] == "web_search_call" and item["status"] == "completed":
            return [ref["url"] for ref in item["action"]["sources"] if ref["type"] == "url"]
    raise ValueError("No completed web search")


def discover(source: Sources, site: str) -> dict[str, str]:
    prefix = _PREFIXES[site]
    pattern = re.compile(re.escape(prefix) + r"([a-zA-Z0-9][a-zA-Z0-9_-]{0,240})/?(?:[?#].*)?")
    slash = "/" if site == "pokerstars" else ""

    def verified(urls):
        return {prefix + match[1] + slash for url in urls if (match := pattern.fullmatch(url))}

    archive = verified(_archive(source, prefix))
    if not archive:
        raise ValueError(f"No {site} article links in CDX")
    recent = verified(_recent(prefix))
    if not recent:
        logging.warning("No %s article links in cached search", site)
    urls = archive | recent | verified(source.previous)
    # The URL is the entire input. Its label can change only if our extraction changes.
    return dict.fromkeys(sorted(urls), "link-v1")


def fetch(source: Sources, url: str) -> Article:
    if url not in source.updated_at:
        raise ValueError("Article URL was not in the link index")
    slug = url.rstrip("/").rsplit("/", 1)[-1]
    words = re.split("[-_]+", slug)
    label = " ".join(word.upper() if word.lower() in _ACRONYMS else word.title() for word in words)
    return Article(url=url, title=label, body="", link_only=True, title_from_url=True)
