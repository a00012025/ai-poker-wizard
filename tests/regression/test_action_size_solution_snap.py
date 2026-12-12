"""The opened solver solution owns the sizing codes used for grading."""

import pytest


def _solution(*codes):
    return {"action_solutions": [
        {"action": {"code": code, "betsize": code[1:] if code.startswith("R") else 0,
                    "allin": False}}
        for code in codes
    ]}


def test_reported_200bb_lj_fourbet_snaps_to_solution(monkeypatch):
    from src.hands import hh_deviation_check as checker

    hand = {
        "hero_position": "LJ", "hero_hand": "AsAd", "effective_bb": 200,
        "num_players": 8,
        "preflop_actions": "F-F-R2-F-R6-F-C-F-R20-F-C",
        "streets": [{"board": "4d3s5h", "actions": [
            {"position": "SB", "action": "X"}, {"position": "LJ", "action": "X"}]}],
    }
    queried = []

    def next_actions(**kw):
        return {"next_actions": {"available_actions": [
            {"action": {"code": code, "betsize": code[1:], "allin": False}}
            for code in ("R2", "R6", "R20")]}}

    def solution(**kw):
        queried.append(kw)
        if kw.get("board"):
            return None
        prefix = kw.get("preflop_actions", "")
        return _solution("R21", "C") if prefix == "F-F-R2-F-R6-F-C-F" else _solution("R2")

    monkeypatch.setattr(checker, "get_next_actions", next_actions)
    monkeypatch.setattr(checker, "get_spot_solution", solution)
    monkeypatch.setattr(checker, "_get_preflop_hand_freqs",
                        lambda sol, *_: {a["action"]["code"]: 1.0 if a["action"]["code"] == "R21" else 0.0
                                        for a in sol["action_solutions"]})
    monkeypatch.setattr(checker, "_get_action_evs_preflop",
                        lambda sol, *_: {a["action"]["code"]: 2.0 if a["action"]["code"] == "R21" else 1.0
                                        for a in sol["action_solutions"]})
    monkeypatch.setattr(checker, "_get_hand_ev", lambda *_a, **_kw: 2.0)

    decisions = checker.check_hand(hand, emit_ungraded=True)
    assert decisions[1]["hero_action"] == "R21"
    assert decisions[1]["hero_freq"] == 1.0
    assert decisions[1]["ev_loss"] == 0.0
    assert next(call for call in queried if call.get("board"))["preflop_actions"] == (
        "F-F-R2-F-R6-F-C-F-R21-F-C")


def test_first_preflop_raise_snaps_to_opened_solution(monkeypatch):
    from src.hands import hh_deviation_check as checker

    monkeypatch.setattr(checker, "get_next_actions", lambda **_kw: {
        "next_actions": {"available_actions": [
            {"action": {"code": "R2", "betsize": 2, "allin": False}}]}})
    monkeypatch.setattr(checker, "get_spot_solution", lambda **_kw: _solution("R2.3"))
    monkeypatch.setattr(checker, "_get_preflop_hand_freqs", lambda *_: {"R2.3": 1.0})
    monkeypatch.setattr(checker, "_get_action_evs_preflop", lambda *_: {"R2.3": 0.0})
    monkeypatch.setattr(checker, "_get_hand_ev", lambda *_a, **_kw: 0.0)

    decisions = checker.check_hand({
        "hero_position": "LJ", "hero_hand": "AsAd", "effective_bb": 200,
        "num_players": 8, "preflop_actions": "F-F-R2-F-F-F-F-F",
    }, emit_ungraded=True)
    assert decisions[0]["hero_action"] == "R2.3"
    assert decisions[0]["ev_loss"] == 0.0


def test_preflop_report_preserves_recorded_size_after_solver_snap():
    from src.live.flow import _display_taken_label

    assert _display_taken_label(
        {"hero_action_label": "RAISE 21bb"},
        {"street": "preflop", "hero_size": 20},
    ) == "RAISE 20bb"


def test_unavailable_sb_call_stops_before_postflop(monkeypatch):
    from src.hands import hh_deviation_check as checker

    queried = []
    sb_prefix = "F-F-R2-F-R6-F-C-F-R21-F"

    def next_actions(**kw):
        prefix = kw.get("preflop_actions", "")
        actions = ([{"action": {"code": "F", "betsize": 0, "allin": False}}]
                   if prefix == sb_prefix else
                   [{"action": {"code": code, "betsize": code[1:],
                                "allin": False}}
                    for code in ("R2", "R6", "R21")])
        return {"next_actions": {"available_actions": actions}}

    def solution(**kw):
        queried.append(kw)
        return _solution("R21") if kw.get("preflop_actions") == "F-F-R2-F-R6-F-C-F" else _solution("R2")

    monkeypatch.setattr(checker, "get_next_actions", next_actions)
    monkeypatch.setattr(checker, "get_spot_solution", solution)
    monkeypatch.setattr(checker, "_get_preflop_hand_freqs", lambda *_: {"R2": 1.0, "R21": 1.0})
    monkeypatch.setattr(checker, "_get_action_evs_preflop", lambda *_: {"R2": 0.0, "R21": 0.0})
    monkeypatch.setattr(checker, "_get_hand_ev", lambda *_a, **_kw: 0.0)

    decisions = checker.check_hand({
        "hero_position": "LJ", "hero_hand": "AsAd", "effective_bb": 200,
        "num_players": 8,
        "preflop_actions": "F-F-R2-F-R6-F-C-F-R20-F-C",
        "streets": [{"board": "4d3s5h", "actions": [
            {"position": "SB", "action": "X"}, {"position": "LJ", "action": "X"},
        ]}],
    }, emit_ungraded=True)
    assert not any(call.get("board") for call in queried)
    assert decisions[-1]["reason"] == "invalid_preflop_line"


@pytest.mark.parametrize("flop_actions", [
    [{"position": "BB", "action": "R", "size": 30}],
    [{"position": "BTN", "action": "R", "size": 10},
     {"position": "BB", "action": "R", "size": 30}],
])
def test_postflop_bet_and_raise_snap_to_opened_solution(monkeypatch, flop_actions):
    from src.hands import hh_deviation_check as checker

    monkeypatch.setattr(checker, "get_next_actions", lambda **_kw: {
        "next_actions": {"available_actions": [
            {"action": {"code": "R30", "betsize": "30", "allin": False}}]}})
    monkeypatch.setattr(checker, "get_spot_solution", lambda **kw: (
        _solution("R31", "X") if kw.get("board") else None))
    monkeypatch.setattr(checker, "_get_postflop_hand_freqs",
                        lambda *_a, **_kw: {"R31": 1.0, "X": 0.0})
    monkeypatch.setattr(checker, "_get_action_evs_postflop",
                        lambda *_a, **_kw: {"R31": 2.0, "X": 1.0})
    monkeypatch.setattr(checker, "_get_hand_ev", lambda *_a, **_kw: 2.0)

    decisions = checker.check_hand({
        "hero_position": "BB", "hero_hand": "AsAd", "effective_bb": 200,
        "num_players": 8, "preflop_actions": "F-F-F-F-F-R2-F-C",
        "streets": [{"board": "4d3s5h", "actions": flop_actions}],
    }, emit_ungraded=True)
    assert decisions[-1]["hero_action"] == "R31"
    assert decisions[-1]["hero_freq"] == 1.0
    assert decisions[-1]["ev_loss"] == 0.0
