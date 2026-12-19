"""BlackRain79's public Blogger summaries. No individual post requests."""

from __future__ import annotations

import re
from html import unescape

from src.strategy.sources import Article, Sources, publication_date

_ORIGIN = "https://www.blackrain79.com"
_FEED = _ORIGIN + "/feeds/posts/summary?alt=json&max-results=500&start-index="
_POST = re.compile(re.escape(_ORIGIN) + r"/[0-9]{4}/[0-9]{2}/[A-Za-z0-9_-]+\.html")
_CREDIT = re.compile(
    r"^This [^\n.]{1,60}?written by blackrain79(?:\.com)? (?:guest )?contributor\s+"
    # Blogger occasionally joins the last name and the start of the first sentence.
    r"([^.!?]{2,50}?)(?:\.|\n\s*\n|(?<=[a-z])(?=[A-Z][a-z]+\s))"
)


def discover(source: Sources) -> dict[str, str]:
    # Blogger can truncate pages long before max-results or itemsPerPage.
    revisions = {}
    total = None
    while total is None or len(revisions) < total:
        start = len(revisions) + 1
        feed = source._get(_ORIGIN, _FEED + str(start)).json()["feed"]
        current = int(feed["openSearch$totalResults"]["$t"])
        if total is None:
            total = current
        if (
            current != total
            or int(feed["openSearch$startIndex"]["$t"]) != start
            or not feed.get("entry")
        ):
            raise ValueError("Incomplete Blogger pagination")
        for post in feed["entry"]:
            url = next((link["href"] for link in post["link"] if link["rel"] == "alternate"), "")
            revision = post["updated"]["$t"]
            if not _POST.fullmatch(url) or url in revisions or not revision:
                raise ValueError("Invalid or repeated Blogger entry")
            revisions[url] = revision
            source.cache[url] = post
    if len(revisions) != total:
        raise ValueError("Inconsistent Blogger page count")
    return revisions


def fetch(source: Sources, url: str) -> Article | None:
    if url not in source.cache or not _POST.fullmatch(url):
        raise ValueError("Unlisted BlackRain79 post")
    post = source.cache[url]
    title = unescape(post["title"]["$t"]).strip()
    body = unescape(post["summary"]["$t"]).strip()
    # The archive includes daily hand-count logs and an untitled signup notice.
    if not title and body.startswith("I have registered to play"):
        return None
    if (not title or re.fullmatch(r"Day [0-9 &-]+", title)) and "Hands Played Today" in body[:90]:
        return None
    author = post["author"][0]["name"]["$t"].strip()
    if credit := _CREDIT.match(body):
        author = " ".join(credit[1].split())
        body = body[credit.end() :]
    body = " ".join(body.split())
    if not title or not body:
        raise ValueError(f"Missing Blogger title or summary for {url}")
    return Article(
        url=url,
        title=title,
        body=body,
        author="" if author == "Unknown" else author,
        tags=tuple(unescape(item["term"]) for item in post.get("category", ())),
        published_at=publication_date((post.get("published") or {}).get("$t")),
    )
