from src.study.continuations import candidates


def test_new_seats_may_cold_four_bet_before_action_returns_to_opener():
    node = {
        "line": ["F-F-F-F-R2.1", "", ""],
        "actions": [
            {"code": "F", "freq": 0.5},
            {"code": "R6", "freq": 0.18},
            {"code": "RAI", "freq": 0},
        ],
        "stacks": [30] * 8,
        "gametype": "MTTGeneral",
    }
    assert list(candidates(node)) == [
        "F-F-F-F-R2.1-R6",
        "F-F-F-F-R2.1-R6-F",
        "F-F-F-F-R2.1-R6-F-F",
    ]


def test_after_last_call_there_is_no_more_preflop_action():
    node = {
        "line": ["F-F-F-F-F-R2.1-F-R8", "", ""],
        "actions": [{"code": "C", "freq": 0.8}, {"code": "RAI", "freq": 0.2}],
        "stacks": [30] * 8,
        "gametype": "MTTGeneral",
    }
    assert list(candidates(node)) == ["F-F-F-F-F-R2.1-F-R8-RAI"]
