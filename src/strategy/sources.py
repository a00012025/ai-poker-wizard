"""Public WordPress and Ghost articles for post-session study.

Discovery reads the category (including its children) and the Ghost post
sitemap. Ghost's article list uses infinite scroll and excludes certain tags.
Never send cookies from the poker application or use a signed-in API.
"""

from __future__ import annotations

import json
import re
import time
from dataclasses import dataclass
from html import unescape
from urllib.parse import urlencode
from urllib.robotparser import RobotFileParser
from xml.etree import ElementTree

import requests
from bs4 import BeautifulSoup, Tag

_UPSWING = "https://upswingpoker.com"
_GTOW = "https://blog.gtowizard.com"
_AGENT = "APWStrategy"
_HEADERS = {"User-Agent": f"{_AGENT}/1.0 (private post-session study)"}


@dataclass(frozen=True)
class Article:
    url: str
    title: str
    body: str
    author: str = ""
    tags: tuple[str, ...] = ()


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
        self._wp_posts: dict[str, dict] = {}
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
        if response.status_code in {403, 429}:
            self._blocked.add(origin)
            raise PermissionError(f"HTTP {response.status_code}, stopping crawl of {origin}")
        if response.status_code != 200:
            raise requests.HTTPError(
                f"HTTP {response.status_code} fetching {url}", response=response
            )
        return response

    def _get(self, origin: str, url: str) -> requests.Response:
        if origin in self._blocked:
            raise PermissionError(f"Crawl paused for {origin}")
        if origin not in self._rules:
            response = self._request(origin, origin + "/robots.txt")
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
        if site == "upswing":
            return self._upswing()
        if site == "gtowizard":
            return self._gtowizard()
        raise ValueError(f"Unsupported article source: {site}")

    def _wordpress(self, collection: str, fields: str, filters: dict | None = None) -> dict:
        """Read posts and taxonomy names in pages, without per-article requests."""
        rows = {}
        page, pages = 1, 1
        while page <= pages:
            query = urlencode({**(filters or {}), "per_page": 100, "_fields": fields, "page": page})
            response = self._get(_UPSWING, f"{_UPSWING}/wp-json/wp/v2/{collection}?{query}")
            if page == 1:
                pages = int(response.headers["X-WP-TotalPages"])
                total = int(response.headers["X-WP-Total"])
            for row in response.json():
                key = _article_url(_UPSWING, row["link"]) if collection == "posts" else row["id"]
                rows[key] = row
            page += 1
        if not rows or len(rows) != total:
            raise ValueError(f"Incomplete Upswing {collection} pagination")
        return rows

    def _upswing(self) -> list[str]:
        # Category 51 is the JSON alternate of /category/poker-strategy/.
        posts = self._wordpress(
            "posts",
            "link,modified_gmt,title,content,yoast_head_json.author,categories,tags",
            {"categories[terms][0]": 51, "categories[include_children]": 1},
        )
        terms = {
            kind: {
                key: unescape(row["name"]).strip()
                for key, row in self._wordpress(kind, "id,name").items()
            }
            for kind in ("categories", "tags")
        }
        for url, post in posts.items():
            try:
                names = (terms[kind][key] for kind in terms for key in post[kind])
                post["labels"] = tuple(dict.fromkeys(names))
            except KeyError as exc:
                raise ValueError(f"Unresolved Upswing term for {url}") from exc
            # Renaming a term does not necessarily change modified_gmt.
            labels = json.dumps(sorted(post["labels"]), ensure_ascii=False, separators=(",", ":"))
            self.updated_at[url] = post["modified_gmt"] + "Z|" + labels
        self._wp_posts = posts
        return list(posts)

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
        entries = ElementTree.fromstring(response.content).findall("{*}url")
        urls = {}
        for entry in entries:
            url = _article_url(_GTOW, entry.findtext("{*}loc", ""))
            urls[url] = entry.findtext("{*}lastmod", "")
        if not urls:
            raise ValueError("Empty GTO Wizard post sitemap")
        self.updated_at.update(urls)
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
        if url in self._wp_posts:
            post = self._wp_posts[url]
            tags = post["labels"]
            if post["content"].get("protected"):
                return None
            title = BeautifulSoup(post["title"]["rendered"], "html.parser").get_text(strip=True)
            author = unescape((post.get("yoast_head_json") or {}).get("author") or "")
            html = post["content"]["rendered"]
            body = _plain_text(BeautifulSoup(html, "html.parser"))
            if not body and "fl-builder-template" in html:
                # Video-only posts can contain just a shared promotional block.
                return None
        elif url in self.updated_at and url.startswith(_GTOW + "/"):
            result = self._ghost_page(url)
            if result is None:
                return None
            page, tags = result
            header = page.select_one("h1.post-header__title")
            byline = page.select_one(".post-author__name")
            title = header.get_text(strip=True) if header else ""
            author = byline.get_text(strip=True) if byline else ""
            root = page.select_one(".post-content")
            body = _plain_text(root) if root else ""
        else:
            raise ValueError("Article URL was not in the source index")
        if not title or not body:
            raise ValueError(f"Missing article title or body for {url}")
        return Article(url=url, title=title, body=body, author=author, tags=tags)
