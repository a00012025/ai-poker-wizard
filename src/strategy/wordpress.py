"""Read public WordPress strategy categories, retaining their native taxonomy."""

from __future__ import annotations

import json
import re
from html import unescape
from urllib.parse import urlencode

import requests
from bs4 import BeautifulSoup

from src.strategy.sources import Article, Sources, _article_url, _plain_text, publication_date

# WordPress category IDs from the public directories. PokerCoaching's Strategy
# archive plus all six blog filters cover hands not filed under Strategy.
_CATEGORIES = {
    "upswing": ("https://upswingpoker.com", "51"),
    "pokercoaching": ("https://pokercoaching.com/blog", "16,877,44,41,883,885,13"),
    "redchip": ("https://redchippoker.com", "21"),  # Strategy Articles only
    "bbz": ("https://bbzpoker.com", "1,73"),  # Poker and Strategy
}


def _post_url(base: str, url: str) -> str:
    # Some PokerCoaching slugs contain percent-encoded card suits. Keep the
    # canonical spelling and still reject every other escape, including slashes.
    check = re.sub(r"%e2%99%a[0356]", "_", url, flags=re.I) if base.endswith("/blog") else url
    _article_url(base, check)
    return url


def _collection(
    source: Sources, base: str, collection: str, fields: str, filters: dict | None = None
) -> dict:
    origin = base.removesuffix("/blog")
    rows = {}
    page, pages = 1, 1
    while page <= pages:
        query = urlencode({**(filters or {}), "per_page": 100, "_fields": fields, "page": page})
        response = source._get(origin, f"{base}/wp-json/wp/v2/{collection}?{query}")
        if page == 1:
            pages = int(response.headers["X-WP-TotalPages"])
            total = int(response.headers["X-WP-Total"])
        for row in response.json():
            key = _post_url(base, row["link"]) if collection == "posts" else row["id"]
            rows[key] = row
        page += 1
    if not rows or len(rows) != total:
        raise ValueError(f"Incomplete {base} {collection} pagination")
    return rows


def discover(source: Sources, site: str) -> dict[str, str]:
    base, category = _CATEGORIES[site]
    filters = (
        {"categories[terms][0]": category, "categories[include_children]": 1}
        if site == "upswing"
        else {"categories": category}
    )
    fields = "link,modified_gmt,date,title,yoast_head_json.author,categories,tags"
    # PokerCoaching is a bibliography only. BBZ stores articles in HTML blocks.
    if site in {"upswing", "redchip"}:
        fields += ",content"
    posts = _collection(source, base, "posts", fields, filters)
    terms = {
        kind: {
            key: unescape(row["name"]).strip()
            for key, row in _collection(source, base, kind, "id,name").items()
        }
        for kind in ("categories", "tags")
        if any(post.get(kind) for post in posts.values())
    }
    revisions = {}
    for url, post in posts.items():
        if site == "bbz":
            # New BBZ lessons are often filed under Poker alone. Exclude news
            # unless also marked Strategy, as many older lessons have both.
            if 75 in post["categories"] and 73 not in post["categories"]:
                continue
            # BBZ registers only the category taxonomy for these posts.
            post.setdefault("tags", [])
        try:
            names = (terms[kind][key] for kind in ("categories", "tags") for key in post[kind])
            labels = tuple(dict.fromkeys(names))
        except KeyError as exc:
            raise ValueError(f"Unresolved WordPress term for {url}") from exc
        # Renaming a term does not necessarily change modified_gmt.
        serialized = json.dumps(sorted(labels), ensure_ascii=False, separators=(",", ":"))
        revisions[url] = post["modified_gmt"] + "Z|" + serialized
        source.cache[url] = (site, post, labels)
    return revisions


def _bbz_body(source: Sources, url: str) -> str | None:
    base = _CATEGORIES["bbz"][0]
    try:
        response = source._get(base, url)
    except requests.HTTPError as exc:
        if exc.response is not None and exc.response.status_code == 301:
            target = exc.response.headers.get("Location")
            if (target in source.updated_at and target != url) or target in {
                base + "/courses/",
                base + "/poker-charts/",
                base + "/mtt-database-leak-finder/",
            }:
                # Consolidated into a different lesson or replaced by a product.
                return None
        raise
    page = BeautifulSoup(response.content, "html.parser", from_encoding="utf-8")
    root = page.select_one("section.blog-article__content")
    if root is None:
        raise ValueError(f"Missing BBZ article for {url}")
    for product in root.select(".blog-article__block--product"):
        product.decompose()
    return _plain_text(root)


def _redchip_html(html: str) -> str:
    # WPBakery shortcodes are returned unevaluated by the REST API.
    html = re.split(r"<h2[^>]*>Related Links</h2>", html, flags=re.I)[0]
    html = re.sub(r"\[(mk_button|vc_raw_html)\b[^\]]*\].*?\[/\1\]", "", html, flags=re.S)
    return re.sub(
        r"\[/?(?:vc_\w+|mk_\w+|contentblock|caption|CP_CALCULATED_FIELDS|product)\b[^\]]*\]",
        "",
        html,
    )


def fetch(source: Sources, url: str) -> Article | None:
    site, post, labels = source.cache[url]
    title = BeautifulSoup(post["title"]["rendered"], "html.parser").get_text(strip=True)
    author = unescape((post.get("yoast_head_json") or {}).get("author") or "")
    link_only = site == "pokercoaching"
    if link_only:
        body = ""
    elif site == "bbz":
        body = _bbz_body(source, url)
        if body is None:
            return None
    else:
        if post["content"].get("protected"):
            return None
        html = post["content"]["rendered"]
        if site == "redchip":
            html = _redchip_html(html)
        body = _plain_text(BeautifulSoup(html, "html.parser"))
        if not body and "fl-builder-template" in html:
            # Video-only posts can contain just a shared promotional block.
            return None
    if not title or (not body and not link_only):
        raise ValueError(f"Missing article title or body for {url}")
    return Article(
        url=url,
        title=title,
        body=body,
        author=author,
        tags=labels,
        published_at=publication_date(post.get("date")),
        link_only=link_only,
    )
