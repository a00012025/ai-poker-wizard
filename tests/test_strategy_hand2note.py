"""Replay the English Hand2Note article directory and blog layout."""

import pytest

from src.strategy.sources import Sources
from tests.test_strategy_sources import PublicPages

BLOG = "https://hand2note.com/Blog"
SLUG = "Features/3-bet_AK"
URL = f"{BLOG}/{SLUG}"


def card(path, label="Strategy"):
    return f"""<div class="blog-article-card">
        <span>May 16, 2025</span><a href="/Blog?author=Alex">Alex</a>
        <a class="blog-article-card__header" href="{path}">Defending A &amp; K</a>
        <a class="blog-topic">{label}</a></div>"""


def test_hand2note_uses_the_english_directory_without_release_notes():
    cards = "".join(
        card("/Blog/" + path) for path in [SLUG, "News/patch", "Databases/reads", "Guides/review"]
    )
    source = Sources(PublicPages({BLOG: cards}), interval=0)
    assert set(source.discover("hand2note")) == {
        URL,
        f"{BLOG}/Databases/reads",
        f"{BLOG}/Guides/review",
    }
    revision = source.updated_at[URL]
    edited = card("/Blog/" + SLUG, "Live Database") + card("/Blog/Databases/reads")
    retagged = Sources(PublicPages({BLOG: edited}), interval=0)
    retagged.discover("hand2note")
    assert revision and retagged.updated_at[URL] != revision
    reads = f"{BLOG}/Databases/reads"
    assert retagged.updated_at[reads] == source.updated_at[reads]


def test_hand2note_extracts_author_date_and_topics_without_signup_or_navigation():
    article = """
        <div class="blog-article-page">
          <meta itemprop="datePublished" content="2025-05-16">
          <div class="blog-article-page__head">
            <h1 class="blog-article-page__title">Defending A &amp; K</h1>
            <p class="h2npress-lead">Study live opponents.</p>
          </div>
          <span class="blog-article-page__author-name">Alex</span>
          <div class="blog-article-page__body">
            <div class="h2npress-markup blog-markup">
              <p><strong>Table of Contents:</strong></p>
              <p>- <a href="/Blog/Features/3-bet_AK#range">Range</a></p>
              <p>Use a <a href="/Help/glossary#3-bet">3-bet</a> filter.</p>
              <youtube>Accept cookies</youtube><h2>Range</h2>
              <p>Compare early and late positions.</p>
            </div>
            <button>Top</button><a class="blog-topic">Guide</a>
            <a class="blog-topic">Strategy</a><div>Join the newsletter</div>
          </div>
        </div>
    """
    source = Sources(PublicPages({BLOG: card("/Blog/" + SLUG), URL: article}), interval=0)
    source.discover("hand2note")
    result = source.fetch(URL)
    assert result.title == "Defending A & K" and result.author == "Alex"
    assert result.published_at == "2025-05-16"
    assert result.tags == ("Guide", "Strategy")
    assert result.body.split("\n\n") == [
        "Study live opponents.",
        "Use a 3-bet filter.",
        "Range",
        "Compare early and late positions.",
    ]


@pytest.mark.parametrize(
    "bad_path", ["//other.example/Blog/Features/post", "/Blog/Features/../other"]
)
def test_hand2note_does_not_trust_unexpected_article_links(bad_path):
    source = Sources(PublicPages({BLOG: card("/Blog/" + SLUG) + card(bad_path)}), interval=0)
    with pytest.raises(ValueError):
        source.discover("hand2note")


def test_hand2note_challenge_page_cannot_replace_an_article():
    source = Sources(
        PublicPages({BLOG: card("/Blog/" + SLUG), URL: "<h1>Blocked</h1>"}), interval=0
    )
    source.discover("hand2note")
    with pytest.raises(ValueError):
        source.fetch(URL)
