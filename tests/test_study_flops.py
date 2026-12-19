import pytest


@pytest.mark.parametrize(
    "board,weight",
    [
        ("2c2d2h", 4),
        ("Kc2c2d", 12),
        ("Kc2s2d", 12),
        ("Ac3c2c", 4),
        ("Jh9d8c", 24),
    ],
)
def test_flop_multiplicity(board, weight):
    from src.study.flops import multiplicity

    assert multiplicity(board) == weight


def test_paired_flops_and_wheels():
    from src.study.flops import labels

    assert "straight" in labels("Ac3c2c")
    assert "straight" not in labels("AcKc2c")
    assert "paired" in labels("Ac2c2s")


def test_gaps_are_not_check_only_boards():
    from src.study.flops import summarize

    with pytest.raises(ValueError):
        summarize([{"board": "Ac3c2c", "frequencies": {"X": None}}], "BB", 5.5)


def test_suit_weighted_report_and_example():
    from src.study.flops import summarize

    players = [{"position": "BB", "eq": 0.45, "ev": 2.2}]
    summary = summarize(
        [
            {
                "board": "Ac3c2c",
                "frequencies": {"X": 0.3, "R1": 0.7},
                "players": players,
            },
            {"board": "As3d2c", "frequencies": {"X": 1}, "players": players},
        ],
        "BB",
        5.5,
    )
    assert summary["bet"] == 10
    assert summary["small"] == 10
    assert summary["board"] == "As3d2c"
    assert summary["n"] == 2
    assert summary["min"] == {"board": "As3d2c", "bet": 0}
    assert summary["max"] == {"board": "Ac3c2c", "bet": 70}


@pytest.mark.parametrize(
    "board,expected",
    [
        ("2c2d2s", "trips"),
        ("2cThTd", "pairHigh"),
        ("As9h9s", "pairLow"),
        ("AcKcQc", "mono"),
        ("Ac2c3h", "run"),
        ("QcKcAh", "run"),
        ("Ac2h4s", "gap1"),
        ("Ac4h5h", "gap2"),
        ("AcKh2s", "broad"),
        ("Ac6h2d", "aceDry"),
        ("Ac6h2h", "aceWet"),
        ("Kd7d6h", "king"),
        ("Tc6h2s", "jack"),
        ("9c4d2h", "small"),
    ],
)
def test_teaching_family_precedence(board, expected):
    from src.study.flops import family

    assert family(board) == expected


def test_public_lookup_matches_every_legal_flop_partition():
    from itertools import combinations

    from src.study.flops import RANKS, family, family_lookup

    lookup = family_lookup()
    for cards in combinations([r + s for r in RANKS for s in "cdhs"], 3):
        key = "".join(c[0] for c in cards) + str(len({c[1] for c in cards}))
        assert lookup[key] == family("".join(cards))
