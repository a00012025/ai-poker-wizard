from types import SimpleNamespace

import pytest


def test_split_preserves_paragraphs_and_handles_oversized_tokens():
    from src.strategy.index import sections

    first = "one two three " * 121
    body = first + "\n\n" + "second paragraph " * 83 + "\n" + "z" * 5000
    chunks = sections(body)
    assert chunks[0] == first.strip()
    assert all(0 < len(c) <= 2400 for c in chunks)
    assert "".join("".join(chunks).split()) == "".join(body.split())


def test_failed_fetches_are_reported_and_do_not_replace_previous_text():
    from src.strategy.index import collect

    def fetch(url):
        if url == "fail":
            raise ValueError("broken article")
        if url == "skip":
            return None
        return SimpleNamespace(title="Study", body="Full text", url=url, author="Ada")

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
