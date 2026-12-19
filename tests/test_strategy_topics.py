"""Keep inferred search topics grounded in the article rather than its footer."""

import pytest

from src.strategy.sources import Article


@pytest.mark.parametrize(
    "title,expected",
    [
        ("C-Betting OOP in 3-Bet Pots", {"Continuation Bet", "3-Bet Pot", "Out of Position"}),
        ("Turn probes after missed continuation bets", {"Probe Bet", "Continuation Bet"}),
        (
            "Progressive Knockout Tournaments: 3-Way Pots",
            {"Progressive Knockout (PKO)", "Multiway"},
        ),
        ("Progressive KO Tournament Strategy", {"Progressive Knockout (PKO)"}),
        ("SB vs BB in single-raised pots", {"Blind vs Blind", "Single-Raised Pot (SRP)"}),
        ("Jackpot Sit & Gos", {"Sit & Go"}),
        ("How to Understand and Crush HUSNGs", {"Sit & Go"}),
        ("Spin and Go strategy", {"Spin & Go"}),
        ("The Big Blind's Defense on the Money Bubble", {"Big Blind Defense", "Bubble"}),
        ("BB Defense: BvB Check–Raising", {"Big Blind Defense", "Blind vs Blind", "Check-Raise"}),
        ("Nodelocking the Final Table", {"Node Locking", "Final Table"}),
        ("The Top 7 Reasons to Defend Your Big Blind", {"Big Blind Defense"}),
        ("Responding to 3-bets in Straddle+Ante Games", {"3-Bet"}),
        ("Big Stack Advantage on the Stone Bubble", {"Big Stack", "Bubble"}),
        ("What Is a Capped Range?", {"Capped Range"}),
        ("Why the Best Poker Players Mix Their Actions (Mixed Strategy)", {"Mixed Strategy"}),
    ],
)
def test_concepts_match_phrases_and_shorthand(title, expected):
    from src.strategy.topics import derived_tags

    article = Article(url="https://blog.gtowizard.com/example/", title=title, body="Example.")
    assert set(derived_tags(article)) == expected


def test_suppress_native_labels_and_incidental_mentions():
    from src.strategy.topics import derived_tags

    article = Article(
        url="https://upswingpoker.com/example/",
        title="Continuation Betting and Check-Raises in PKOs",
        tags=("C-Bet", "Check-Raising", "pko"),
        body="A blocker, a blocker, and another blocker.\n\nAlso read: Bluff catching on the river.",
    )
    assert derived_tags(article) == []


def test_topic_recurs_across_paragraphs_with_different_wording():
    from src.strategy.topics import derived_tags

    article = Article(
        url="https://blog.gtowizard.com/example/",
        title="An example",
        body="Examine the impact of ICM.\n\nThe independent chip model.\n\nAnother ICM scenario.",
    )
    assert derived_tags(article) == ["Independent Chip Model (ICM)"]


def test_title_has_priority_when_many_concepts_recur():
    from src.strategy.topics import derived_tags

    article = Article(
        url="https://blog.gtowizard.com/example/",
        title="Node locking",
        body="ICM, PKO, risk premiums, final tables, blockers, short stacks and MDF.\n" * 4,
    )
    tags = derived_tags(article)
    assert tags[0] == "Node Locking" and len(tags) == len(set(tags)) == 6


def test_repeated_video_citations_do_not_turn_etiquette_into_betting_advice():
    from src.strategy.topics import derived_tags

    article = Article(
        url="https://upswingpoker.com/example/",
        title="Live Poker Etiquette",
        body="(Hand 32, “4-bet example,” Lesson 2)\nHand 32, “4-bet example,” 21:58\n(Hand 32, “4-bet example”)",
    )
    assert derived_tags(article) == []
