"""Public English Hand2Note blog, excluding the product news section."""

from __future__ import annotations

import hashlib
import re

from bs4 import BeautifulSoup

from src.strategy.sources import Article, Sources, _plain_text, publication_date

_ORIGIN = "https://hand2note.com"
_PATH = re.compile(r"/Blog/(Features|Databases|Guides|News)/[A-Za-z0-9_-]+")


def discover(source: Sources) -> dict[str, str]:
    # The English directory contains the whole archive. The multilingual sitemap
    # has no lastmod, so use each card's date, author, title and original labels.
    response = source._get(_ORIGIN, _ORIGIN + "/Blog")
    page = BeautifulSoup(response.content, "html.parser", from_encoding="utf-8")
    revisions = {}
    for card in page.select(".blog-article-card"):
        header = card.select_one("a.blog-article-card__header[href]")
        path = header["href"] if header else ""
        match = _PATH.fullmatch(path)
        if not match:
            raise ValueError("Unexpected Hand2Note article link")
        if match[1] != "News":
            text = card.get_text("\n", strip=True)
            revisions[_ORIGIN + path] = hashlib.sha256(text.encode()).hexdigest()
    if not revisions:
        raise ValueError("Empty Hand2Note article directory")
    return revisions


def _body(page: BeautifulSoup, path: str) -> str:
    root = page.select_one(".blog-article-page__body > .blog-markup")
    if not root:
        return ""
    # Avoid indexing the duplicated headings in the contents list and the
    # cookie notices embedded in each video player.
    for video in root.select("youtube"):
        video.decompose()
    for paragraph in root.find_all("p"):
        text = paragraph.get_text(strip=True)
        link = paragraph.find("a", href=True)
        if text.casefold().rstrip(":") == "table of contents" or (
            link
            and link["href"].startswith(path + "#")
            and text.lstrip("- ") == link.get_text(strip=True).lstrip("- ")
        ):
            paragraph.decompose()
    body = _plain_text(root)
    lead = page.select_one(".blog-article-page__head .h2npress-lead")
    return f"{_plain_text(lead)}\n\n{body}" if body and lead else body


def fetch(source: Sources, url: str) -> Article:
    path = url.removeprefix(_ORIGIN)
    if url not in source.updated_at or not _PATH.fullmatch(path):
        raise ValueError("Unlisted Hand2Note article")
    response = source._get(_ORIGIN, url)
    page = BeautifulSoup(response.content, "html.parser", from_encoding="utf-8")
    header = page.select_one("h1.blog-article-page__title")
    title = header.get_text(" ", strip=True) if header else ""
    body = _body(page, path)
    if not title or not body:
        raise ValueError(f"Missing article title or body for {url}")
    author = page.select_one(".blog-article-page__author-name")
    published = page.select_one('meta[itemprop="datePublished"][content]')
    labels = [tag.get_text(strip=True) for tag in page.select(".blog-article-page .blog-topic")]
    return Article(
        url=url,
        title=title,
        body=body,
        author=author.get_text(strip=True) if author else "",
        tags=tuple(dict.fromkeys(filter(None, labels))),
        published_at=publication_date(published["content"]) if published else "",
    )
