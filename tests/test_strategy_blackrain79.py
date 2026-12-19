"""Replay Blogger's truncated pages and the author's guest bylines."""

import json

import pytest

from src.strategy.sources import Article, Sources
from tests.test_strategy_sources import PublicPages

ROOT = "https://www.blackrain79.com"
FEED = ROOT + "/feeds/posts/summary?alt=json&max-results=500&start-index="
POST = ROOT + "/2024/10/bluffing-2_1.html"


def entry(url=POST):
    return {
        "link": [
            {"rel": "self", "href": "https://api.example/"},
            {"rel": "alternate", "href": url},
        ],
        "published": {"$t": "2024-10-05T00:30:00.000+07:00"},
        "updated": {"$t": "2026-10-08T02:00:00+07:00"},
        "author": [{"name": {"$t": "Unknown"}}],
        "title": {"$t": "Bluffing &amp; reads"},
        "summary": {
            "$t": "This article was written by blackrain79.com contributor Alex Smith.What&nbsp;changed?"
        },
        "category": [{"term": "Low stakes"}, {"term": "Bluffing"}],
    }


def page(start, total, *rows):
    return json.dumps(
        {
            "feed": {
                "openSearch$totalResults": {"$t": str(total)},
                "openSearch$startIndex": {"$t": str(start)},
                "openSearch$itemsPerPage": {"$t": "500"},
                "entry": rows,
            }
        }
    )


def test_blogger_advances_by_actual_entries_and_uses_only_public_summary():
    diary = entry(ROOT + "/2010/08/hands-played-today.html")
    diary.update(title={"$t": ""}, summary={"$t": "Hands Played Today - 42"})
    pages = {FEED + "1": page(1, 2, entry()), FEED + "2": page(2, 2, diary)}
    source = Sources(PublicPages(pages), interval=0)
    assert source.discover("blackrain79") == [POST, diary["link"][1]["href"]]
    assert source.updated_at[POST]
    assert source.fetch(POST) == Article(
        url=POST,
        title="Bluffing & reads",
        body="What changed?",
        author="Alex Smith",
        tags=("Low stakes", "Bluffing"),
        published_at="2024-10-05",
    )
    assert source.fetch(diary["link"][1]["href"]) is None


@pytest.mark.parametrize(
    "url", ["https://others.example/2024/10/post.html", ROOT + "/2024/10/../post.html"]
)
def test_untrusted_blogger_links_fail_closed(url):
    source = Sources(PublicPages({FEED + "1": page(1, 1, entry(url))}), interval=0)
    with pytest.raises(ValueError):
        source.discover("blackrain79")


@pytest.mark.parametrize(
    "end", [page(2, 2), page(2, 2, entry()), page(2, 3, entry(ROOT + "/2024/11/post.html"))]
)
def test_incomplete_or_shifting_blogger_feed_does_not_drop_existing_posts(end):
    source = Sources(PublicPages({FEED + "1": page(1, 2, entry()), FEED + "2": end}), interval=0)
    with pytest.raises(ValueError):
        source.discover("blackrain79")


@pytest.mark.parametrize(
    "raw,author",
    [
        ("Alex\n    Smith.", "Alex Smith"),
        ("Kieran “KieHa” Harding.", "Kieran “KieHa” Harding"),
        ("Fran Ferlan", "Fran Ferlan"),
    ],
)
def test_contributor_names_survive_blogger_whitespace_and_merged_paragraphs(raw, author):
    row = entry()
    row["summary"]["$t"] = f"This post was written by blackrain79.com contributor {raw}So what?"
    source = Sources(PublicPages({FEED + "1": page(1, 1, row)}), interval=0)
    source.discover("blackrain79")
    article = source.fetch(POST)
    assert article.author == author
    assert article.body == "So what?"


def test_titled_volume_logs_are_not_strategy_articles():
    row = entry()
    row.update(
        title={"$t": "Day 20 & 21"},
        summary={"$t": "February Goal (100k hands) Hands Played Today: 500"},
    )
    source = Sources(PublicPages({FEED + "1": page(1, 1, row)}), interval=0)
    source.discover("blackrain79")
    assert source.fetch(POST) is None
