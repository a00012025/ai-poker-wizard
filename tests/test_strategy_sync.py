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
        ((), "Spin & Go tournament strategy", "", ([], "unknown")),
        ((), "Playing suited aces", "This cash game is deep. Many cash games are.", (["cash"], "body")),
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
        ("Poker Champs Tournament", "Eight streamers compete for a $500,000 prize pool on TV.", True),
        ("Player A and Player B Become Co-Owners of a Card Club", "", True),
        ("Cash session", "The upcoming $200/$400 heads-up match between two poker pros.", True),
        ("Study the Pros", "An advanced tool is now available to Upswing Lab members.", True),
        ("Playing heads-up", "How to win a heads-up match from behind.", False),
    ],
)
def test_untagged_promotions_and_match_announcements(title, intro, exclude):
    from src.strategy.index import announcement

    assert announcement(title, intro) is exclude
