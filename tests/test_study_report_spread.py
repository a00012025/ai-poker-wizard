"""The spread must describe the exact same family population as the report."""

from copy import deepcopy

import pytest

from src.study.flops import summarize


def row(board, check, small=0, equity=0.51):
    return {
        "board": board,
        "frequencies": {"X": check, "R2": small, "RAI": 1 - check - small},
        "players": [
            {"position": "BB", "eq": 1 - equity, "ev": 0.5},
            {"position": "CO", "eq": equity, "ev": 0.7},
        ],
    }


def test_raw_bins_before_rounding_and_check_after_ip_not_reweighted():
    from src.study.report_spread import family_spread

    # Two suit patterns per rank pair: rainbow and two-tone. An IP
    # decision already follows a check, each physical flop counts once.
    rows = [
        row("Kc6d4s", 0.90001, 0.04),
        row("Kc6c3s", 0.9, 0.08),
        row("Kc6d2s", 0.8, 0.11),
        row("Kc7c3s", 0, 0.3, 0.6357),
        row("Kc7d2s", 1),
    ]
    old = deepcopy(rows)
    group = family_spread(rows, "CO", 5, 20)
    assert rows == old
    assert group["bins"] == [48, 12, 24, 0, 0, 0, 0, 0, 0, 12]
    assert sum(group["bins"]) == summarize(rows, "CO", 5)["count"]
    assert group["examples"] == [
        {"board": "Kc7d2s", "bet": 0, "small": 0, "eq": 51},
        {"board": "Kc6d2s", "bet": 20, "small": 11, "eq": 51},
        {"board": "Kc7c3s", "bet": 100, "small": 30, "eq": 63.57},
    ]


def test_all_three_example_labels_match_the_published_board_at_a_half_tick():
    from src.study.report_spread import family_spread

    # Multiplying by 24 and dividing back changes the floating point
    # representation right at the half tick. The public example uses the
    # board frequency directly, even when its family mean rounds differently.
    rows = [row("Kc8h2d", 0.00105, 1 - 0.00105)]
    summary = summarize(rows, "CO", 5)
    examples = family_spread(rows, "CO", 5, 10)["examples"]
    assert all(e["small"] == e["bet"] == summary["exampleBet"] for e in examples)


def test_one_rank_change_requires_the_same_suited_cards_even_after_relabelling():
    from src.study.report_spread import family_spread

    rows = [
        row("Ah8h3c", 0.95),
        row("Ad8c2d", 0),  # A and 2 share a suit; A and 8 no longer do.
        row("As8s4h", 0.12, 0.27, 0.618),
        row("Ac7c2h", 0.86),
    ]
    group = family_spread(rows, "CO", 6, 14)
    assert group["matched"] == {
        "anchor": 0,
        "board": "Ah8h4c",
        "bet": 88,
        "small": 27,
        "eq": 61.8,
    }


def test_high_anchor_can_win_and_small_all_in_counts_at_the_actual_remaining_stack():
    from src.study.report_spread import family_spread

    rows = [row("As9h5c", 0.1), row("As9h2c", 0.8), row("Ac7d4h", 0.91)]
    result = family_spread(rows, "BB", 10, 4)
    assert result["matched"] == {
        "anchor": 2,
        "board": "As9h2c",
        "bet": 20,
        "small": 20,
        "eq": 49,
    }
    assert result["examples"][2]["small"] == 90


def test_equal_or_negligible_extremes_do_not_gain_a_phony_contrast():
    from src.study.report_spread import family_spread

    rows = [row("9c9h2s", 0.6), row("9h9s3d", 0.6), row("9h9c4s", 0.59999)]
    result = family_spread(rows, "BB", 5, 8)
    assert result["examples"][0]["board"] == "9c9h2s"
    assert result["examples"][1]["board"] == summarize(rows, "BB", 5)["board"]
    assert "matched" not in result
    assert result["bins"][4] == 36
    trips = family_spread([row("QdQhQs", 1), row("JhJdJc", 1)], "BB", 5, 8)
    assert sum(trips["bins"]) == 8
    assert [r["board"] for r in trips["examples"]] == ["QdQhQs"] * 3
    assert "matched" not in trips


def test_a_missing_check_is_not_a_100_percent_bet():
    from src.study.report_spread import family_spread

    board = row("Qh7c3s", 0)
    del board["frequencies"]["X"]
    with pytest.raises(ValueError):
        family_spread([board], "BB", 7, 8)


def test_missing_or_wrong_actor_data_cannot_reach_the_export():
    from src.study.report_spread import SpreadBatch

    line = {
        "depth": 30,
        "pot": "3bet",
        "opener": "BTN",
        "defender": "BB",
        "potBb": 14.6,
        "line": "F-F-F-F-F-R2.1-F-R6.55-C",
    }
    source = {
        "status": "done",
        "game_point": {"game": {"active_position": "BB"}},
        "solutions": [],
    }
    spread = SpreadBatch()
    with pytest.raises(ValueError):
        spread.add(line, 1, source)
    with pytest.raises(ValueError):
        spread.add(line, 0, source)
    assert spread.published([]) == {}
