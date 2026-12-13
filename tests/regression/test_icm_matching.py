"""ICM stack selection against known GTOW bubble configurations."""
import pytest

from src.solver import icm_modes

MODE = "MTTGeneral_ICM8m1000PTBUBBLE152PT"
OLD = [32, 14, 29, 8, 17, 23, 11, 26]
CLOSE = [24, 27, 16, 14, 22, 26, 13, 18]
LIVE = [None, None, 22, 14, 20, None, None, None]


def config(seats):
    return {"depth": f"{seats[0]}.125", "stacks": [f"{s}.125" for s in seats],
            "info": {"avg_stack": 20}}


@pytest.fixture
def bubble_modes(monkeypatch):
    monkeypatch.setattr(icm_modes, "_load_game_modes", lambda: [
        {"name": MODE, "game_modes": [config(OLD), config(CLOSE)]}])
    monkeypatch.setattr(icm_modes, "find_gametype", lambda **kw: MODE)


def test_live_c15e5dccf5_hj_vs_lj_open(bubble_modes):
    """14bb AJo faces LJ 2bb. Preserve Hero's depth over LJ vs CO ordering."""
    result = icm_modes.find_icm_params(
        LIVE, preflop_actions="F-F-R2", average_stack_bb=17,
        players_remaining_percent=15.2, hero_index=3)
    assert result["solver_stacks"] == CLOSE
    assert result["solver_average_bb"] == 20


def test_unknown_hero_and_unvalidated_formats_keep_cover_priority(monkeypatch):
    for mode, hero in [(MODE, None), ("TEST_FT", 3)]:
        monkeypatch.setattr(icm_modes, "_load_game_modes", lambda: [
            {"name": mode, "game_modes": [config(OLD), config(CLOSE)]}])
        _, stacks = icm_modes.find_stacks(
            mode, LIVE, "F-F-R2", target_average_bb=17, hero_index=hero)
        assert stacks == "-".join(config(OLD)["stacks"])


def test_cv_counts_all_in_separately_and_weights_card_combinations():
    from scripts.icm_match_cv import errors, strategy
    from src.hands.hh_deviation_check import HAND_TO_169

    def node(jam):
        a = [0.] * 169
        a[HAND_TO_169["AJo"]] = 1.
        return strategy({"action_solutions": [
            {"action": {"code": "F"}, "strategy": [1-x for x in a], "evs": [0.] * 169},
            {"action": {"code": "R14" if jam else "R4.5", "allin": jam},
             "strategy": a, "evs": a if jam else [0.] * 169},
        ]})

    tv, ev = errors(node(True), node(False))
    assert tv == pytest.approx(100 * 12 / 1326)
    assert ev == pytest.approx(12 / 1326)


def test_cv_excludes_held_out_stack_layout():
    import numpy as np

    from scripts.icm_match_cv import cases
    dummy = (np.zeros((169, 4)), np.zeros(169))
    nodes = {tuple(k): (config(k), dummy) for k in (OLD, CLOSE)}
    results = list(cases({"name": MODE}, "F-F-R2", nodes))
    assert {target for target, *_ in results} == set(nodes)
    for target, candidates, *_ in results:
        assert set(candidates) == set(nodes) - {target}


def test_button_keeps_cover_first_after_out_of_position_validation(monkeypatch):
    # Same three stacks shifted to CO/BTN/SB. The BTN holdout had higher EV error.
    old = [32, 14, 23, 11, 29, 8, 17, 26]
    close = [24, 27, 26, 13, 16, 14, 22, 18]
    monkeypatch.setattr(icm_modes, "_load_game_modes", lambda: [
        {"name": MODE, "game_modes": [config(old), config(close)]}])
    _, stacks = icm_modes.find_stacks(
        MODE, [None] * 4 + [22, 14, 20, None], "F-F-F-F-R2",
        target_average_bb=17, hero_index=5)
    assert stacks == "-".join(config(old)["stacks"])


def test_bubble_exact_solution_wins_and_no_weights_for_other_actions(bubble_modes):
    _, stacks = icm_modes.find_stacks(
        MODE, CLOSE, "F-F-R2", target_average_bb=20, hero_index=3)
    assert stacks == "-".join(config(CLOSE)["stacks"])
    for line in ("F-F-R20", "F-F-RAI", "F-C-R2", "F-F-R2-F", "F-F-F"):
        _, stacks = icm_modes.find_stacks(
            MODE, LIVE, line, target_average_bb=17, hero_index=3)
        _, legacy = icm_modes.find_stacks(MODE, LIVE, line, target_average_bb=17)
        assert stacks == legacy
