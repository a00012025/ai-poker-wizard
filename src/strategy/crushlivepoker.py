"""Public written lessons, separate from CLP's member video and podcast feeds."""

import re
from datetime import datetime

from bs4 import BeautifulSoup

from src.strategy.sources import Article, Sources, _plain_text, sitemap

_ORIGIN = "https://crushlivepoker.com"
_ARTICLE = re.compile(re.escape(_ORIGIN) + r"/articles/[a-zA-Z0-9_-]+")


def discover(source: Sources) -> dict[str, str]:
    # The article sitemap includes edit timestamps absent from the HTML archive.
    url = _ORIGIN + "/sitemaps-1-section-articleEntries-1-sitemap.xml"
    posts = sitemap(source._get(_ORIGIN, url))
    if not posts or any(not _ARTICLE.fullmatch(link) or not rev for link, rev in posts.items()):
        raise ValueError("Invalid Crush Live Poker article sitemap")
    return posts


def fetch(source: Sources, url: str) -> Article:
    if url not in source.updated_at or not _ARTICLE.fullmatch(url):
        raise ValueError("Unknown Crush Live Poker article")
    response = source._get(_ORIGIN, url)
    page = BeautifulSoup(response.content, "html.parser", from_encoding="utf-8")
    heading = page.find("h1")
    title = heading.get_text(strip=True) if heading else ""
    content = page.select_one("div.rte")
    body = _plain_text(content) if content else ""
    if not title or not body:
        raise ValueError(f"Missing article title or body for {url}")

    # Related cards below the article also carry tags, dates and bylines.
    header = heading.parent
    tags = header.select('a[href*="/articles/tag/"]')
    posted = header.find("p", string=re.compile(r"^Posted "))
    contributor = page.find("p", string="Contributor")
    author = contributor.parent.find("h4") if contributor else None
    return Article(
        url=url,
        title=title,
        body=body,
        author=author.get_text(strip=True) if author else "",
        tags=tuple(dict.fromkeys(tag.get_text(strip=True) for tag in tags)),
        published_at=(
            datetime.strptime(posted.text, "Posted %b %d, %Y").date().isoformat() if posted else ""
        ),
    )
