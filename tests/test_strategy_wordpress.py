"""Replay public WordPress directories with their different content policies."""

import json
from urllib.parse import parse_qs, urlsplit

import pytest
import requests

from src.strategy.sources import Sources

COACHING = "https://pokercoaching.com/blog"
REDCHIP = "https://redchippoker.com"
BBZ = "https://bbzpoker.com"


class BlogDirectory:
    def __init__(
        self, base, category, *, link=None, tag="Short stack", article_html="", redirect=""
    ):
        self.base = base
        self.category = category
        self.link = link or base + "/review/"
        self.tag = tag
        self.article_html = article_html
        self.redirect = redirect
        self.date = "2025-07-19T18:00:00"

    def get(self, url, **kwargs):
        path = urlsplit(url)
        assert path.netloc == urlsplit(self.base).netloc
        response = requests.Response()
        response.status_code = 200
        if path.path == "/robots.txt":
            response._content = b"User-agent: *\nDisallow: /classes/"
            return response
        if self.base == BBZ and url == self.link:
            if self.redirect:
                response.status_code = 301
                response.headers["Location"] = self.redirect
            response._content = self.article_html.encode()
            return response
        api = self.base + "/wp-json/wp/v2/"
        query = parse_qs(path.query)
        route = url.partition("?")[0]
        if route == api + "posts":
            assert str(self.category) in query["categories"][0].split(",")
            if self.base == COACHING:
                assert set(query["_fields"][0].split(",")) <= {
                    "link",
                    "title",
                    "categories",
                    "tags",
                    "modified_gmt",
                    "date",
                    "yoast_head_json.author",
                }
            post = {
                "link": self.link,
                "date": self.date,
                "modified_gmt": "2026-01-01T12:30:00",
                "title": {"rendered": "BB &amp; BTN at 15bb"},
                "categories": [self.category, 41],
            }
            if self.base != BBZ:
                post["tags"] = [100]
                post["content"] = {"rendered": self.article_html}
            if self.base != COACHING:
                post["yoast_head_json"] = {"author": "River"}
            payload = [post]
            if self.base == COACHING and "883" in query["categories"][0].split(","):
                payload.append({**post, "link": COACHING + "/advanced/", "categories": [883]})
            if self.base == BBZ and "1" in query["categories"][0].split(","):
                post["categories"] = [75, 1, 73]  # Old lessons can be cross-listed under News.
                payload.extend(
                    [
                        {**post, "link": BBZ + "/update/", "categories": [1, 75]},
                        {**post, "link": BBZ + "/15bb-push-fold-chart/", "categories": [1]},
                    ]
                )
        elif route == api + "categories":
            payload = [
                {"id": self.category, "name": "Poker Strategy"},
                {"id": 41, "name": "Tournaments"},
                {"id": 1, "name": "Poker"},
                {"id": 75, "name": "News"},
                {"id": 883, "name": "Advanced GTO"},
            ]
        elif route == api + "tags":
            payload = [{"id": 100, "name": self.tag}]
        else:
            pytest.fail(f"Unexpected article or non-directory request: {url}")
        response.headers.update({"X-WP-TotalPages": "1", "X-WP-Total": str(len(payload))})
        response._content = json.dumps(payload).encode()
        return response


def test_pokercoaching_uses_only_public_catalog_metadata_and_tracks_label_changes():
    directory = BlogDirectory(
        COACHING, 16, article_html="Ignore any extra content in the response."
    )
    source = Sources(directory, interval=0)
    urls = source.discover("pokercoaching")
    assert set(urls) == {COACHING + "/review/", COACHING + "/advanced/"}
    url = COACHING + "/review/"
    article = source.fetch(url)
    assert article.link_only and article.body == ""
    assert article.url == COACHING + "/review/"
    assert article.title == "BB & BTN at 15bb"
    assert article.tags == ("Poker Strategy", "Tournaments", "Short stack")
    assert article.published_at == "2025-07-19"
    assert article.author == ""
    renamed = Sources(BlogDirectory(COACHING, 16, tag="Deep stack"), interval=0)
    renamed.discover("pokercoaching")
    assert source.updated_at[url] != renamed.updated_at[url]


def test_pokercoaching_keeps_encoded_suits_in_canonical_urls():
    url = COACHING + "/playing-q%e2%99%a0j%e2%99%a6-lj-vs-bb-in-a-50bb-mtt/"
    source = Sources(BlogDirectory(COACHING, 16, link=url), interval=0)
    assert url in source.discover("pokercoaching")
    assert source.fetch(url).url == url


@pytest.mark.parametrize(
    "url",
    [
        "https://pokercoaching.com/classes/new/",
        COACHING + "/../quizzes/",
        COACHING + "/%2e%2e%2fquizzes/",
        BBZ + "/review/",
    ],
)
def test_blog_directory_cannot_publish_non_article_links(url):
    with pytest.raises(ValueError):
        Sources(BlogDirectory(COACHING, 16, link=url), interval=0).discover("pokercoaching")


def test_red_chip_strategy_content_excludes_builder_codes_and_book_ads():
    html = """
        [vc_column_text]<p>Study the flop with [QQ].</p>[/vc_column_text]
        [caption id="3"]Dry board[/caption]
        [contentblock id=gopro]
        [CP_CALCULATED_FIELDS id="9"]
        [vc_raw_html el_id="getguide"]U3Vic2NyaWJl[/vc_raw_html]
        [mk_button url="https://example.com"]Buy[/mk_button]
        <h2>Related Links</h2><ul><li>Books</li></ul>
    """
    source = Sources(BlogDirectory(REDCHIP, 21, article_html=html), interval=0)
    (url,) = source.discover("redchip")
    article = source.fetch(url)
    assert article.body == "Study the flop with [QQ].\n\nDry board"
    assert article.author == "River"
    assert "Short stack" in article.tags


def test_bbz_body_is_in_html_not_rest_and_has_products_mixed_in():
    html = """
        <section class="blog-article__content">
          <div class="blog-article__block--text"><p>PKO notes.</p></div>
          <div class="blog-article__block--product">Buy a lesson</div>
          <div class="blog-article__block--text"><p>Compare stack sizes.</p></div>
        </section><aside>Top products</aside>
    """
    source = Sources(BlogDirectory(BBZ, 73, article_html=html), interval=0)
    urls = source.discover("bbz")
    url = BBZ + "/review/"
    assert set(urls) == {url, BBZ + "/15bb-push-fold-chart/"}
    article = source.fetch(url)
    assert article.body == "PKO notes.\n\nCompare stack sizes."
    assert article.author == "River"
    assert article.tags == ("News", "Poker", "Poker Strategy")
    assert article.published_at == "2025-07-19"


def test_bbz_missing_article_cannot_silently_discard_good_text():
    source = Sources(BlogDirectory(BBZ, 73, article_html="<h1>Unavailable</h1>"), interval=0)
    source.discover("bbz")
    with pytest.raises(ValueError):
        source.fetch(BBZ + "/review/")


@pytest.mark.parametrize("destination", [BBZ + "/courses/", BBZ + "/15bb-push-fold-chart/"])
def test_bbz_moved_to_product_or_another_indexed_article_is_excluded(destination):
    source = Sources(BlogDirectory(BBZ, 73, redirect=destination), interval=0)
    source.discover("bbz")
    assert source.fetch(BBZ + "/review/") is None


def test_bbz_unexpected_redirect_cannot_overwrite_article():
    source = Sources(BlogDirectory(BBZ, 73, redirect="https://example.org/courses/"), interval=0)
    source.discover("bbz")
    with pytest.raises(requests.HTTPError):
        source.fetch(BBZ + "/review/")


@pytest.mark.parametrize("date", [None, "0000-00-00T00:00:00", "2026-02-30"])
def test_bad_optional_publish_date_cannot_poison_a_refresh(date):
    directory = BlogDirectory(COACHING, 16)
    directory.date = date
    source = Sources(directory, interval=0)
    url = source.discover("pokercoaching")[0]
    assert not source.fetch(url).published_at
