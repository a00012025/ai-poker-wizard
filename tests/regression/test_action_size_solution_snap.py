"""The opened solution owns the sizing codes used for grading and replay."""

import pytest

from src.hands import hh_deviation_check as checker
from tests.regression.solver_hands import hand, street


def _action(code):
    return {"code": code, "betsize": code[1:] if code.startswith("R") else 0, "allin": False}


def _solution(seat, best, alternative, count):
    return {
        "players_info": [{"player": {"position": seat}, "range": [1.] * count}],
        "action_solutions": [
            {"action": _action(code), "strategy": [freq] * count, "evs": [1 + freq] * count}
            for code, freq in ((best, 1.), (alternative, 0.))
        ],
    }


@pytest.mark.integration
@pytest.mark.parametrize("sb_can_call", [True, False])
def test_reported_200bb_lj_fourbet_is_graded_and_replayed_at_solution_size(monkeypatch, sb_can_call):
    prefix = "F-F-R2-F-R6-F-C-F"
    boards = []

    def next_actions(**kw):
        unavailable = not sb_can_call and kw["preflop_actions"] == prefix + "-R21-F"
        codes = ["F"] if unavailable else ["R2", "R6", "R20"]
        return {"next_actions": {"available_actions": [{"action": _action(code)} for code in codes]}}

    def solution(**kw):
        if kw.get("board"):
            boards.append(kw["preflop_actions"])
            return None
        return _solution("LJ", "R21" if kw["preflop_actions"] == prefix else "R2", "C", 169)

    monkeypatch.setattr(checker, "get_next_actions", next_actions)
    monkeypatch.setattr(checker, "get_spot_solution", solution)
    decisions = checker.check_hand(hand(
        "LJ", 200, prefix + "-R20-F-C", street("4d3s5h", ("SB", "X"), ("LJ", "X")),
        hero_hand="AsAd",
    ), emit_ungraded=True)
    facing = decisions[1]
    assert (facing["hero_action"], facing["hero_freq"], facing["ev_loss"]) == ("R21", 1., 0.)
    if sb_can_call:
        assert boards == [prefix + "-R21-F-C"]
    else:
        assert not boards and decisions[-1]["reason"] == "invalid_preflop_line"


def test_off_tree_raise_preserves_recorded_code_without_inventing_loss():
    # If EVs and strategies have no shared action there is no valid loss baseline.
    assert checker._grade_action_choice({"C": 1.}, {"R20": 3.}, "R20") == ("C", None, 3., None)
    assert checker._get_action_label([{"action": _action("C")}], "R20") == "R20"


def test_preflop_report_preserves_recorded_size_after_solver_snap():
    from src.live.flow import _display_taken_label

    assert _display_taken_label({"hero_action_label": "RAISE 21bb"},
                                {"street": "preflop", "hero_size": 20}) == "RAISE 20bb"


@pytest.mark.integration
@pytest.mark.parametrize("seat,line,flop,grid,expected", [
    ("LJ", "F-F-R2-F-F-F-F-F", [], "R2", "R2.3"),
    ("BB", "F-F-F-F-F-R2-F-C", [("BB", "R", 30)], "R30", "R31"),
    ("BB", "F-F-F-F-F-R2-F-C", [("BTN", "R", 10), ("BB", "R", 30)], "R30", "R31"),
])
def test_open_bet_and_raise_use_solution_size(monkeypatch, seat, line, flop, grid, expected):
    monkeypatch.setattr(checker, "get_next_actions", lambda **kw: {
        "next_actions": {"available_actions": [{"action": _action(grid)}]},
    })
    solution = _solution(seat, expected, "X" if flop else "F", 1326 if flop else 169)
    monkeypatch.setattr(checker, "get_spot_solution", lambda **kw: solution if bool(kw.get("board")) == bool(flop) else None)
    streets = [street("4d3s5h", *flop)] if flop else []
    decision = checker.check_hand(hand(seat, 200, line, *streets, hero_hand="AsAd"), emit_ungraded=True)[-1]
    assert (decision["hero_action"], decision["hero_freq"], decision["ev_loss"]) == (expected, 1., 0.)


def test_call_or_shove_menu_cannot_replace_an_ordinary_raise():
    solution = {"action_solutions": [
        {"action": {"code": "C"}}, {"action": {"code": "RAI", "allin": True, "betsize": 5}},
    ]}
    assert checker._match_raise_from_solution("R4.8", solution, 4.8) == "R4.8"
