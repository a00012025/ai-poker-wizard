from types import SimpleNamespace

import pytest


def test_index_excerpt_stops_before_later_paragraphs():
    from src.strategy.index import excerpt

    text = "Read the spot. " * 45 + "Private tail."
    assert excerpt(text).startswith("Read the spot.")
    assert len(excerpt(text)) <= 420 and "Private tail" not in excerpt(text)


def test_failed_fetches_are_reported_and_do_not_replace_previous_text():
    from src.strategy.index import collect

    def fetch(url):
        if url == "fail":
            raise ValueError("broken article")
        if url == "skip":
            return None
        return SimpleNamespace(title="Study", body="Full text", tags=(), url=url, author="Ada")

    source = SimpleNamespace(
        discover=lambda site: ["fail", "current", "new", "skip", "new"],
        fetch=fetch,
        updated_at={"current": "v2", "fail": "v2", "skip": "v3"},
    )
    result = collect(source, "gtowizard", {"current": "v2", "fail": "v1"})
    assert result.failed == ["fail"]
    assert [item.origin for item in result.changes] == ["new", "skip"]
    assert result.changes[1].article is None
    assert result.discovered == {"current", "new", "fail", "skip"}


def test_missing_index_is_not_a_delete_instruction():
    from src.strategy.index import collect

    with pytest.raises(ValueError):
        collect(SimpleNamespace(discover=lambda site: []), "upswing", {"existing": "v1"})


@pytest.mark.parametrize(
    "title,expected",
    [
        ("Announcing a New Poker Tool", True),
        ("PLO Pro Just $2,700 Away from $25,000 Bankroll Challenge Goal", True),
        ("Poker News: The Next Grudge Match Rules", True),
        ("Simple Poker Systems: What’s Inside BBZ’s 12 System MTT Course", True),
        ("Mastering Live Cash Games Review: What’s Inside Vanja’s Course", True),
        ("Top GTO Wizard Features the Pros Prioritize (and What They Leave Out)", True),
        ("Unwrapping GTO Wizard’s Hidden Gems for 2025", True),
        ("How To Use Practice Mode In GTO Wizard To Improve Your Game", False),
        ("Polk vs Negreanu Challenge FAQ", True),
        ("Tim Jenkins Joins the Upswing Poker Coaching Team", True),
        ("Win a Free 30 Minute Coaching Session with Nick Petrangelo", True),
        ("Dylan Weisman Wins $10K PGT PLO Series Event #6 for $229,500", True),
        ("What is Doug Polk’s “Postflop Playbook” Launching on December 19th?", True),
        ("The Final Hand of the 2021 WSOP Main Event (Analysis)", False),
        ("World’s Best Pro Hits Quads and Wins $172,640 (Analysis)", False),
        ("3-Bet Preflop Strategy with Updated Range Charts", False),
        ("How to Play a Tight-Aggressive Style That Wins in Modern Games", False),
    ],
)
def test_news_does_not_displace_hand_analysis(title, expected):
    from src.strategy.index import announcement

    assert announcement(title) is expected


@pytest.mark.parametrize(
    "tags,title,body,expected",
    [
        (("Theory", "CASH"), "Against the tournament pro", "", (["cash"], "tags")),
        (("MTT", "CASH"), "Comparison", "", (["cash", "mtt"], "tags")),
        (("Tournament Poker",), "Blind Defense", "", (["mtt"], "tags")),
        (("ICM",), "ICM Basics", "Studying tournament theory.", ([], "unknown")),
        (("Poker Strategy",), "Cash Games vs MTTs", "", (["cash", "mtt"], "title")),
        ((), "Three tips for cashing more tournaments", "", (["mtt"], "title")),
        ((), "How to cash more often", "", ([], "unknown")),
        (("Spin",), "Tournament payouts", "Tournament strategy", ([], "unknown")),
        (
            ("Tournaments",),
            "Beginner’s Guide to Heads-Up Hyper Turbo Sit & Gos",
            "",
            ([], "unknown"),
        ),
        (("Tournaments",), "How to Understand and Crush HUSNGs", "", ([], "unknown")),
        (("Tournaments",), "Spin & Go Strategy", "", ([], "unknown")),
        (
            ("Tournaments", "cash games"),
            "Cash Games, Tournaments or Sit and Gos?",
            "",
            (["cash", "mtt"], "tags"),
        ),
        ((), "Spin & Go tournament strategy", "", ([], "unknown")),
        (
            (),
            "Playing suited aces",
            "This cash game is deep. Many cash games are.",
            (["cash"], "body"),
        ),
        (
            (),
            "Playing suited aces",
            "In a cash game. Try our tournament course. Cash game tips.",
            ([], "unknown"),
        ),
    ],
)
def test_distinguish_game_format_from_incidental_mentions(tags, title, body, expected):
    from src.strategy.index import game_formats

    assert game_formats(SimpleNamespace(tags=tags, title=title, body=body)) == expected


@pytest.mark.parametrize(
    "title,intro,exclude",
    [
        ("Our study tool", "Version 3 launches on November 10.", True),
        (
            "Poker Champs Tournament",
            "Eight streamers compete for a $500,000 prize pool on TV.",
            True,
        ),
        ("Player A and Player B Become Co-Owners of a Card Club", "", True),
        ("Cash session", "The upcoming $200/$400 heads-up match between two poker pros.", True),
        ("Study the Pros", "An advanced tool is now available to Upswing Lab members.", True),
        ("Playing heads-up", "How to win a heads-up match from behind.", False),
    ],
)
def test_untagged_promotions_and_match_announcements(title, intro, exclude):
    from src.strategy.index import announcement

    assert announcement(title, intro) is exclude


def test_classification_receives_only_bounded_metadata_and_keeps_original_tags():
    from src.strategy.classifier import Labels
    from src.strategy.index import Change, Collection, prepare
    from src.strategy.sources import Article

    url = "https://blog.gtowizard.com/a/"
    entry = Article(url, "Single raised pots", "Lesson. " * 100 + "private tail", tags=("Cash",))
    changes = Collection({url}, [Change(url, "v1", entry)])

    def label(article, topics):
        assert len(article.body) <= 420 and "tail" not in article.body
        return Labels("study", ["mtt"], ["srp", "ip"])

    def embed(inputs):
        assert len(inputs) == 1 and all(word in inputs[0] for word in ("srp", "Cash", "ip"))
        assert "private tail" not in inputs[0]
        return [[1.0] + [0.0] * 511]

    prepare(changes, embed, label)
    assert changes.indexed == 1 and not changes.failed


def test_skip_classification_and_embedding_for_unchanged_entry():
    from src.strategy.index import collect, prepare

    def unwanted(*_):
        pytest.fail("An unchanged entry reached an external provider")

    source = SimpleNamespace(
        discover=lambda site: ["url"], fetch=unwanted, updated_at={"url": "v2"}
    )
    changes = collect(source, "hand2note", {"url": "v2"})
    assert prepare(changes, unwanted, unwanted) == []


def test_reusing_a_source_cannot_republish_a_url_from_another_source():
    from src.strategy.sources import Sources
    from tests.test_strategy_sources import PublicPages, GTO, ghost_pages

    old = "https://hand2note.com/Blog/Features/old"
    source = Sources(PublicPages(ghost_pages(GTO + "/lesson/", "")), interval=0)
    source.updated_at[old] = "old"
    assert old in source.updated_at
    source.discover("gtowizard")
    assert old not in source.updated_at
    with pytest.raises(ValueError):
        source.fetch(old)


def test_promotion_in_intro_does_not_hide_a_substantive_icm_lesson():
    from src.strategy.classifier import Labels
    from src.strategy.index import Change, Collection, prepare
    from src.strategy.sources import Article

    article = Article(
        "url",
        "Mastering Postflop ICM: Avoid These Common Mistakes",
        "Try our new feature. " * 25
        + "\n\nThe big blind must consider risk premium before calling. " * 10,
        tags=("ICM", "MTT"),
    )

    def classifier(brief, topics):
        if "Try our new feature" in brief.body:
            return Labels("promotion", [], [])
        assert len(brief.body) <= 420 and "risk premium" in brief.body
        return Labels("study", ["mtt"], ["icm"])

    result = Collection({"url"}, [Change("url", "v1", article)])
    rows = prepare(result, lambda texts: [[0.1] * 512 for _ in texts], classifier)
    assert result.indexed == 1 and "risk premium" in rows[0][4]


def test_crush_live_blind_level_is_a_cash_indicator_but_not_a_stack_size():
    from src.strategy.index import game_formats
    from src.strategy.sources import Article

    article = Article(
        "https://crushlivepoker.com/articles/example", "Preflop", "", tags=("2-5", "nlhe")
    )
    assert game_formats(article) == (["cash"], "tags")
    assert game_formats(Article("url", "Four Ways To Improve", "", tags=("nlhe",))) == (
        [],
        "unknown",
    )


@pytest.mark.parametrize(
    "title,native,model",
    [
        ("[QUIZ] Would You Win the WSOP Main Event?", "Cash Games", "mtt"),
        ("Cash game staking", "Tournament", "cash"),
        ("How to Play Pocket Jacks in Cash Games", "Tournaments", "cash"),
    ],
)
def test_explicit_format_in_title_and_model_can_override_wrong_publisher_category(
    title, native, model
):
    from src.strategy.classifier import Labels
    from src.strategy.index import Change, Collection, prepare
    from src.strategy.sources import Article

    entry = Article("url", title, "Example.", tags=(native,))
    result = Collection({"url"}, [Change("url", "v1", entry)])
    (row,) = prepare(
        result, lambda _: [[1.0] + [0.0] * 511], lambda *_: Labels("study", [model], ["theory"])
    )
    assert row[5] == [native] and row[7] == [model] and row[8] == "title"


def test_account_failure_stops_queued_classifications():
    from src.strategy.index import Change, Collection, prepare
    from src.strategy.provider import ProviderUnavailable
    from src.strategy.sources import Article

    calls = []

    def unavailable(article, topics):
        calls.append(article.url)
        raise ProviderUnavailable()

    urls = {str(i) for i in range(167)}
    changes = [Change(url, "v1", Article(url, "Continuation bets", "")) for url in urls]
    with pytest.raises(ProviderUnavailable):
        prepare(Collection(urls, changes), None, unavailable)
    # In-flight workers can fail together, but no further batch should start.
    assert 1 <= len(calls) <= 8
