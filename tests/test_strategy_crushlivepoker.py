"""Offline replay of Crush Live Poker's public articles and their native tags."""

import pytest

from src.strategy.sources import Article, Sources
from tests.test_strategy_sources import PublicPages

BASE = "https://crushlivepoker.com"
MAP = f"{BASE}/sitemaps-1-section-articleEntries-1-sitemap.xml"
POST = f"{BASE}/articles/a-live-hand"


def article_map(url=POST):
    return f"""<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
        <url><loc>{url}</loc><lastmod>2025-01-13T10:16:20-05:00</lastmod></url>
    </urlset>"""


def test_public_post_keeps_original_date_and_only_its_own_text_and_tags():
    page = f"""
        <div><h1>Raise &amp; Call</h1>
         <h2>A teaser…</h2><p>Posted Jul 22, 2023</p>
         <ul><li><a href="{BASE}/articles/tag/low-stakes">Low Stakes</a></li>
             <li><a href="{BASE}/articles/tag/turn">turn</a></li></ul>
        </div>
        <div><p>Contributor</p><div><h4>Sam</h4><p>Won a tournament</p></div></div>
        <div class="rte"><p>Deep stacks.</p><p>Live poker.</p></div>
        <h2>Related Articles</h2><a href="{BASE}/articles/tag/tournament">MTT</a>"""
    source = Sources(PublicPages({MAP: article_map(), POST: page}), interval=0)
    assert source.discover("crushlivepoker") == [POST]
    assert source.updated_at[POST] == "2025-01-13T10:16:20-05:00"
    assert source.fetch(POST) == Article(
        url=POST,
        title="Raise & Call",
        author="Sam",
        tags=("Low Stakes", "turn"),
        published_at="2023-07-22",
        body="Deep stacks.\n\nLive poker.",
    )


@pytest.mark.parametrize(
    "url",
    [f"{BASE}/videos/clip", f"{BASE}/articles/../login", "https://invalid.example/articles/post"],
)
def test_external_or_non_article_sitemap_entries_cannot_be_fetched(url):
    source = Sources(PublicPages({MAP: article_map(url)}), interval=0)
    with pytest.raises(ValueError):
        source.discover("crushlivepoker")


def test_changed_layout_cannot_silently_replace_body_with_a_teaser():
    page = "<div><h1>Defending</h1><h2>Teaser…</h2><p>Posted Dec 10, 2023</p></div>"
    source = Sources(PublicPages({MAP: article_map(), POST: page}), interval=0)
    source.discover("crushlivepoker")
    with pytest.raises(ValueError):
        source.fetch(POST)
