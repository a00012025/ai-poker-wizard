"""Replay the public WordPress category and Ghost article index offline."""

import json
from urllib.parse import parse_qs, urlsplit

import pytest
import requests

from src.strategy.sources import Article, Sources

WP = "https://upswingpoker.com"
GTO = "https://blog.gtowizard.com"


class PublicPages:
    """Any unplanned request (including a redirect target) fails the test."""

    def __init__(self, pages):
        self.pages = pages

    def get(self, url, **kwargs):
        assert not kwargs.get("allow_redirects", True)
        path = urlsplit(url)
        if path.path == "/wp-json/wp/v2/posts":
            query = parse_qs(path.query)
            assert query["categories[terms][0]"] == ["51"]
            assert query["categories[include_children]"] == ["1"]
            payload = self.pages[int(query["page"][0])]
        elif path.path in ("/wp-json/wp/v2/categories", "/wp-json/wp/v2/tags"):
            # Simulate a growing term catalog with a label on its second page.
            taxonomy = path.path.split("/")[-1]
            page = int(parse_qs(path.query)["page"][0])
            terms = {
                "categories": [(18825, "Cash Games"), (51, "Poker Strategy")],
                "tags": [(79, "Cash Games"), (18800, "3-Bet &amp; 4-Bet")],
            }
            key, name = terms[taxonomy][page - 1]
            headers = {"X-WP-TotalPages": "2", "X-WP-Total": "2"}
            payload = 200, headers, json.dumps([{"id": key, "name": name}])
        elif path.path == "/robots.txt" and url not in self.pages:
            payload = "User-agent: *\nDisallow: /ghost/"
        else:
            payload = self.pages[url]
        response = requests.Response()
        response.url = url
        response.status_code = 200
        if isinstance(payload, tuple):
            response.status_code, headers, payload = payload
            response.headers.update(headers)
        response._content = payload.encode()
        return response


def wordpress_page(slug):
    post = {
        "link": f"{WP}/{slug}/",
        "modified_gmt": "2026-12-09T00:00:00",
        "categories": [18825, 51],
        "tags": [79, 18800],
        "title": {"rendered": "Big &amp; small"},
        "content": {
            "rendered": """
              <h2>The flop</h2>
              <p>Hero holds <span class="inline-card" rank="T" suit="h"></span>
              <span class="inline-card" rank="K" suit="c"><i>Kc</i></span>.</p>
              <div class="ups-internal-ad">Subscribe</div>
              <p>Note: Our Black Friday sale begins today!</p>
              <script>bad()</script>
              <div class="fl-accordion-content" aria-hidden="true">Reveal the answer</div>
            """,
            "protected": False,
        },
        "yoast_head_json": {"author": "Alex Smith"},
    }
    return 200, {"X-WP-TotalPages": "2", "X-WP-Total": "2"}, json.dumps([post])


def test_wordpress_category_includes_children_and_reuses_batch_content():
    source = Sources(
        PublicPages({1: wordpress_page("first"), 2: wordpress_page("last")}), interval=0
    )
    first, last = source.discover("upswing")
    assert [first, last] == [f"{WP}/first/", f"{WP}/last/"]
    date, labels = source.updated_at[last].split("|", 1)
    assert date == "2026-12-09T00:00:00Z"
    assert json.loads(labels) == ["3-Bet & 4-Bet", "Cash Games", "Poker Strategy"]
    assert source.fetch(last) == Article(
        url=last,
        title="Big & small",
        author="Alex Smith",
        body="The flop\n\nHero holds Th Kc.\n\nReveal the answer",
        tags=("Cash Games", "Poker Strategy", "3-Bet & 4-Bet"),
    )


def test_unresolved_term_cannot_silently_remove_the_previous_label():
    status, headers, payload = wordpress_page("retagged")
    rows = json.loads(payload)
    rows[0]["tags"] = [999]
    pages = {1: (status, headers, json.dumps(rows)), 2: wordpress_page("last")}
    source = Sources(PublicPages(pages), interval=0)
    with pytest.raises(ValueError):
        source.discover("upswing")


def test_inconsistent_wordpress_pagination_cannot_silently_drop_articles():
    source = Sources(
        PublicPages({1: wordpress_page("same"), 2: wordpress_page("same")}), interval=0
    )
    with pytest.raises(ValueError):
        list(source.discover("upswing"))


def ghost_pages(url, content):
    return {
        f"{GTO}/articles/": '<div data-scenario="articles" data-exclude-formats="patch-notes, news, behind-the-scenes"></div>',
        f"{GTO}/sitemap-posts.xml": f"""
          <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="urn:image">
            <url><loc>{url}</loc><lastmod>2026-12-08T20:30:45.000Z</lastmod>
            <image:image><image:loc>https://media.example/thumbnail.jpg</image:loc></image:image>
            </url>
          </urlset>""",
        url: content,
    }


def test_ghost_preserves_article_context_without_related_cards_or_layout_codes():
    url = GTO + "/poker-strategy/"
    pages = ghost_pages(
        url,
        """
        <meta property="article:tag" content="MTT">
        <meta property="article:tag" content="ICM">
        <body class="post-template tag-hash-import">
        <span class="post-tags__item">MTT</span>
        <span class="post-tags__item">PKO</span>
        <h1 class="post-header__title">Stop &amp; Go</h1>
        <a class="post-author__name">Terry</a>
        <div class="post-content">
          <p>{{grid: 3}}</p><p>Fold {{tooltip-title: 40%}} of the time.</p>
          <ul><li>One</li><li>Two</li></ul><p>{{/grid}}</p>
        </div><div class="related">Not the article</div>""",
    )
    source = Sources(PublicPages(pages), interval=0)
    assert list(source.discover("gtowizard")) == [url]
    assert source.updated_at[url] == "2026-12-08T20:30:45.000Z"
    assert source.fetch(url) == Article(
        url=url,
        title="Stop & Go",
        author="Terry",
        body="Fold 40% of the time.\n\nOne\n\nTwo",
        tags=("MTT", "ICM", "PKO"),
    )


@pytest.mark.parametrize("slug", ["news", "patch-notes", "behind-the-scenes", "hash-hide"])
def test_ghost_excludes_other_sections_in_post_sitemap(slug):
    url = GTO + "/unrelated/"
    source = Sources(
        PublicPages(ghost_pages(url, f'<body class="post-template tag-{slug}">')), interval=0
    )
    source.discover("gtowizard")
    assert source.fetch(url) is None


@pytest.mark.parametrize(
    "bad_url", ["https://example.org/post/", f"{GTO}@example.org/post/", f"{GTO}/../post/"]
)
def test_untrusted_article_address_is_rejected_at_discovery(bad_url):
    source = Sources(PublicPages(ghost_pages(bad_url, "")), interval=0)
    with pytest.raises(ValueError):
        list(source.discover("gtowizard"))


def test_robots_disallow_stops_fetch_before_body_is_requested():
    url = GTO + "/restricted/"
    pages = ghost_pages(url, "")
    pages[GTO + "/robots.txt"] = "User-agent: *\nDisallow: /restricted/"
    del pages[url]
    source = Sources(PublicPages(pages), interval=0)
    with pytest.raises(PermissionError):
        source.discover("gtowizard")
        source.fetch(url)


@pytest.mark.parametrize(
    "response",
    [
        (302, {"Location": "https://example.org/other"}, ""),
        (200, {}, '<h1 class="post-header__title">Blocked page</h1>'),
    ],
)
def test_redirect_or_layout_change_cannot_overwrite_a_good_article(response):
    url = GTO + "/redirect/"
    source = Sources(PublicPages(ghost_pages(url, response)), interval=0)
    source.discover("gtowizard")
    with pytest.raises((requests.HTTPError, ValueError)):
        source.fetch(url)


def test_article_moved_to_the_help_center_is_out_of_scope_without_following():
    url = GTO + "/suported-sites-and-formats-for-hh-analyzer/"
    moved = 301, {"Location": "https://help.gtowizard.com/how-to-upload-your-hand-histories/"}, ""
    source = Sources(PublicPages(ghost_pages(url, moved)), interval=0)
    source.discover("gtowizard")
    assert source.fetch(url) is None


@pytest.mark.parametrize("status", [403, 429])
def test_access_denial_or_throttling_interrupts_the_site(status, caplog):
    url = GTO + "/too-fast/"
    pages = ghost_pages(url, (status, {}, ""))
    source = Sources(PublicPages(pages), interval=0)
    source.discover("gtowizard")
    with pytest.raises(PermissionError):
        source.fetch(url)
    assert GTO in caplog.text and str(status) in caplog.text
    del pages[url]
    with pytest.raises(PermissionError):
        source.fetch(url)


def test_upswing_video_with_only_the_shared_promotion_has_no_article_text():
    status, headers, payload = wordpress_page(
        "doug-polk-bets-3-times-the-pot-his-opponent-has-top-pair"
    )
    rows = json.loads(payload)
    rows[0]["content"][
        "rendered"
    ] = '<div class="fl-builder-template"><div class="fl-html">Buy now</div></div>'
    pages = {1: (status, headers, json.dumps(rows)), 2: wordpress_page("written")}
    source = Sources(PublicPages(pages), interval=0)
    video, written = source.discover("upswing")
    assert source.fetch(video) is None
    assert source.fetch(written).body


def test_news_remains_excluded_when_theme_omits_class_and_default_filter():
    url = GTO + "/headline/"
    pages = ghost_pages(
        url,
        """
        <meta property="article:tag" content="News">
        <h1 class="post-header__title">A headline</h1>
        <div class="post-content"><p>Story.</p></div>""",
    )
    pages[GTO + "/articles/"] = (
        '<div data-scenario="articles" data-exclude-formats="patch-notes"></div>'
    )
    source = Sources(PublicPages(pages), interval=0)
    source.discover("gtowizard")
    assert source.fetch(url) is None


def test_ghost_body_does_not_mix_a_strategy_lesson_with_hiring_and_image_shortcodes():
    url = GTO + "/strategy/"
    pages = ghost_pages(
        url,
        """
        <h1 class="post-header__title">Study it</h1>
        <div class="post-content">
        <p>Lesson.</p><p>[vc_single_image image=”123”]</p>
        <p>{{toggle: Reveal answer}}</p><p>{{wrong: Choice B}}</p><p>{{/toggle}}</p>
        <h4 id="we-are-hiring">We Are Hiring</h4>
        <p>Position opening</p><p><a href="/we-are-hiring/">Jobs</a></p>
        </div>""",
    )
    source = Sources(PublicPages(pages), interval=0)
    source.discover("gtowizard")
    body = source.fetch(url).body
    assert "Lesson." in body and "Reveal answer" in body and "wrong: Choice B" in body
    assert not any(fragment in body for fragment in ("vc_single_image", "Jobs", "Position opening"))


@pytest.mark.parametrize("status", [404, 410])
def test_absent_robots_still_honours_any_returned_rules(status):
    url = GTO + "/lesson/"
    pages = ghost_pages(
        url,
        """
        <meta property="article:published_time" content="2022-07-08T12:30:00Z">
        <h1 class="post-header__title">Study</h1>
        <div class="post-content"><p>Lesson.</p></div>""",
    )
    pages[GTO + "/robots.txt"] = (status, {}, "")
    source = Sources(PublicPages(pages), interval=0)
    assert source.discover("gtowizard") == [url]
    assert source.fetch(url).published_at == "2022-07-08"
    pages[GTO + "/robots.txt"] = (status, {}, "User-agent: *\nDisallow: /articles/")
    with pytest.raises(PermissionError):
        Sources(PublicPages(pages), interval=0).discover("gtowizard")


def test_origin_cannot_be_swapped_by_an_external_link():
    with pytest.raises(ValueError):
        Sources(PublicPages({}), interval=0)._get(GTO, GTO + ".example.org/")
