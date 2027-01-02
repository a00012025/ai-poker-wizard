"""Public strategy directories and feeds. Never attach a player's credentials."""

from __future__ import annotations

import logging
import re
import time
from dataclasses import dataclass
from datetime import datetime
from importlib import import_module
from urllib.robotparser import RobotFileParser
from xml.etree import ElementTree

import requests
from bs4 import BeautifulSoup, Tag

from src.strategy.taxonomy import SITES

_GTOW = "https://blog.gtowizard.com"
_AGENT = "APWStrategy"
_HEADERS = {"User-Agent": f"{_AGENT}/1.0 (post-session study)"}


@dataclass(frozen=True)
class Article:
    url: str
    title: str
    body: str
    author: str = ""
    tags: tuple[str, ...] = ()
    published_at: str = ""
    link_only: bool = False
    title_from_url: bool = False


def publication_date(value: str | None) -> str:
    """Keep the publisher's local calendar day. Missing or invalid dates stay unknown."""
    if not isinstance(value, str):
        return ""
    try:
        return datetime.fromisoformat(value).date().isoformat()
    except ValueError:
        return ""


def sitemap(response: requests.Response) -> dict[str, str]:
    entries = ElementTree.fromstring(response.content).findall("{*}url")
    return {e.findtext("{*}loc", ""): e.findtext("{*}lastmod", "") for e in entries}


def _ghost_label(match: re.Match) -> str:
    # Ghost renders shortcodes in JS. Keep quiz answers and tooltip values.
    key, _, value = match[1].partition(":")
    if key in {"toggle", "tooltip-title", "interactive-reveal-answer"}:
        return value.strip()
    if key in {"correct", "wrong"}:
        return match[1]
    return ""


def _plain_text(root: Tag) -> str:
    for tag in root.select(
        "script, style, noscript, iframe, svg, form, button, nav, .ups-internal-ad, "
        ".fl-builder-template .fl-html, #we-are-hiring, #we-are-hiring ~ p"
    ):
        tag.decompose()
    for paragraph in root.find_all("p"):
        if re.search(r"\b(?:black friday|cyber monday) sale\b", paragraph.get_text(" "), re.I):
            paragraph.decompose()
    for card in root.select(".inline-card[rank][suit]"):
        # Older posts have no text node, newer ones contain a duplicate fallback.
        card.replace_with(card["rank"] + card["suit"])
    for cell in root.find_all(["td", "th"]):
        cell.insert_before(" ")
    # Preserve paragraph boundaries but fold source line breaks inside a paragraph.
    blocks = "h1 h2 h3 h4 h5 h6 div li br p tr figcaption".split()
    for block in root.find_all(blocks):
        block.insert_before("\x1e")
        block.insert_after("\x1e")
    text = re.sub(r"\{\{([^{}]+)\}\}", _ghost_label, root.get_text())
    text = re.sub(r"\[vc_single_image\b[^\]]*\]", "", text)
    return "\n\n".join(" ".join(line.split()) for line in text.split("\x1e") if line.strip())


def _article_url(origin: str, url: str) -> str:
    if not re.fullmatch(re.escape(origin) + r"/[A-Za-z0-9_-]+/", url):
        raise ValueError(f"Unexpected article URL for {origin}")
    return url


class Sources:
    """One crawl. Only URLs from the approved public indexes can be fetched."""

    def __init__(self, session: requests.Session | None = None, interval: float = 1.0):
        self.updated_at: dict[str, str] = {}
        self.cache: dict[str, object] = {}
        self.previous: set[str] = set()
        self._fetcher = None
        self._exclude: set[str] = set()
        self._session = session or requests.Session()
        if session is None:
            self._session.trust_env = False  # Never attach credentials from .netrc.
        self._interval = interval
        self._blocked: set[str] = set()
        self._rules: dict[str, RobotFileParser] = {}
        self._last_request: dict[str, float] = {}

    def _request(self, origin: str, url: str) -> requests.Response:
        self._last_request[origin] = time.monotonic()
        response = self._session.get(url, timeout=(10, 60), headers=_HEADERS, allow_redirects=False)
        if response.status_code >= 400 and not (
            url == origin + "/robots.txt" and response.status_code in (404, 410)
        ):
            logging.warning("Source %s HTTP %s", origin, response.status_code)
        if response.status_code in {403, 429}:
            self._blocked.add(origin)
            raise PermissionError(f"HTTP {response.status_code}, stopping crawl of {origin}")
        if response.status_code != 200:
            raise requests.HTTPError(
                f"HTTP {response.status_code} fetching {url}", response=response
            )
        return response

    def _get(self, origin: str, url: str) -> requests.Response:
        if not url.startswith(origin + "/"):
            raise ValueError("Unexpected origin")
        if origin in self._blocked:
            raise PermissionError(f"Crawl paused for {origin}")
        if origin not in self._rules:
            try:
                response = self._request(origin, origin + "/robots.txt")
            except requests.HTTPError as exc:
                if exc.response is None or exc.response.status_code not in (404, 410):
                    raise
                response = exc.response
            rules = RobotFileParser()
            rules.parse(response.text.splitlines())
            self._rules[origin] = rules

        rules = self._rules[origin]
        if not rules.can_fetch(_AGENT, url):
            raise PermissionError(f"robots.txt forbids fetching {url}")
        delay = max(self._interval, rules.crawl_delay(_AGENT) or 0)
        wait = self._last_request[origin] + delay - time.monotonic()
        if wait > 0:
            time.sleep(wait)
        return self._request(origin, url)

    def discover(self, site: str) -> list[str]:
        if site not in SITES:
            raise ValueError(f"Unsupported article source: {site}")
        self.cache.clear()
        self._fetcher = None
        self.updated_at = {}
        if site == "gtowizard":
            return self._gtowizard()
        if site in {"upswing", "pokercoaching", "redchip", "bbz"}:
            from src.strategy import wordpress as parser

            entries = parser.discover(self, site)
        elif site in {"pokercode", "pokerstars"}:
            from src.strategy import links as parser

            entries = parser.discover(self, site)
        else:
            parser = import_module("src.strategy." + site)
            entries = parser.discover(self)
        self.updated_at = entries
        self._fetcher = parser.fetch
        return list(entries)

    def _gtowizard(self) -> list[str]:
        index = self._get(_GTOW, f"{_GTOW}/articles/")
        listing = BeautifulSoup(index.content, "html.parser").select_one(
            '[data-scenario="articles"][data-exclude-formats]'
        )
        if not listing:
            raise ValueError("Missing GTO Wizard article filters")
        self._exclude = {"tag-news", "tag-patch-notes", "tag-hash-hide"} | {
            "tag-" + tag.strip() for tag in listing["data-exclude-formats"].split(",")
        }
        response = self._get(_GTOW, f"{_GTOW}/sitemap-posts.xml")
        urls = {_article_url(_GTOW, url): rev for url, rev in sitemap(response).items()}
        if not urls:
            raise ValueError("Empty GTO Wizard post sitemap")
        self.updated_at = urls
        return list(urls)

    def _ghost_page(self, url: str) -> tuple[BeautifulSoup, tuple[str, ...]] | None:
        try:
            response = self._get(_GTOW, url)
        except requests.HTTPError as exc:
            # Some historical posts permanently moved into the Help Center.
            if (
                exc.response is not None
                and exc.response.status_code == 301
                and exc.response.headers.get("Location", "").startswith(
                    "https://help.gtowizard.com/"
                )
            ):
                return None
            raise
        page = BeautifulSoup(response.content, "html.parser", from_encoding="utf-8")
        names = [
            tag["content"].strip() for tag in page.select('meta[property="article:tag"][content]')
        ]
        names.extend(tag.get_text(strip=True) for tag in page.select(".post-tags__item"))
        labels = tuple(dict.fromkeys(name for name in names if name and not name.startswith("#")))
        classes = set(page.body.get("class", ())) if page.body else set()
        classes.update("tag-" + name.lower().replace(" ", "-") for name in labels)
        return None if self._exclude.intersection(classes) else (page, labels)

    def fetch(self, url: str) -> Article | None:
        """Return None only for a known exclusion, raise on an unexpected layout."""
        if url not in self.updated_at:
            raise ValueError("Article URL was not in the source index")
        if self._fetcher:
            return self._fetcher(self, url)
        result = self._ghost_page(url)
        if result is None:
            return None
        page, tags = result
        header = page.select_one("h1.post-header__title")
        byline = page.select_one(".post-author__name")
        published = page.select_one('meta[property="article:published_time"][content]')
        title = header.get_text(strip=True) if header else ""
        author = byline.get_text(strip=True) if byline else ""
        root = page.select_one(".post-content")
        body = _plain_text(root) if root else ""
        if not title or not body:
            raise ValueError(f"Missing article title or body for {url}")
        return Article(
            url=url,
            title=title,
            body=body,
            author=author,
            tags=tags,
            published_at=publication_date(published["content"]) if published else "",
        )
