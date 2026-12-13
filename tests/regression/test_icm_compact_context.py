"""ICM summaries expose the actual solver context and its approximation."""


import pytest

from src.solver import analyze_hand, icm_modes
from tests.regression.solver_hands import hand


@pytest.mark.integration
@pytest.mark.parametrize("subscribed", [True, False])
def test_h3960_compact_reports_the_tree_actually_solved(monkeypatch, subscribed):
    stacks = "30.125-65.125-34.125-21.125-45.125-18.125-41.125-26.125"
    monkeypatch.setattr(icm_modes, "find_icm_params", lambda **kw: {
        "gametype": "MTTGeneral_ICM8m1000PTPCT50", "depth": "45.125", "stacks": stacks,
        "approximation_note": "ICM mode and stack approximation",
    })

    def solution(**kw):
        if not subscribed and kw["gametype"] != "MTTGeneral":
            return None
        return {
            "game": dict(active_position="CO", board="", current_street={"type": "preflop"},
                         pot=4.5, bet_display_name="RAISE"),
            "action_solutions": [], "players_info": [],
        }

    monkeypatch.setattr(analyze_hand, "get_next_actions", lambda **kw: {"next_actions": {"available_actions": []}})
    monkeypatch.setattr(analyze_hand, "get_spot_solution", solution)
    result = analyze_hand.analyze_hand_full(hand(
        "CO", 130., "F-F-F-R2-C-F-F-F", hero_hand="AQs", tournament_type="icm",
        phase="50%", players_remaining_percent=50., average_stack_bb=30.,
        player_stacks=[None, None, None, 20., 130., None, 58., 29.],
    ))
    compact = result["text_compact"]
    if subscribed:
        assert "50%" in compact and "PCT50" in compact
        assert "UTG 30 / UTG+1 65 / LJ 34 / HJ 21 / CO 45 / BTN 18 / SB 41 / BB 26bb" in compact
        assert "CO 130bb → Solver 45bb" in compact
        assert result["hero_spots"][0]["params"]["stacks"] == stacks
    else:
        assert "已自動改用 Chip EV" in compact
        assert "Solver 籌碼：" not in compact


def test_icm_context_labels_final_table_and_unknown_stacks():
    from src.solver.icm_compact import format_icm_compact_context

    lines = format_icm_compact_context(
        gametype="MTTGeneral_ICM8m1000PTFT",
        stacks="30.125-20.125",
        positions=["SB", "BB"],
        user_stacks=None,
    )

    assert "ICM 階段：決賽桌（FT）" in lines
    assert "Solver 籌碼：SB 30 / BB 20bb" in lines
    assert any("未提供完整各位置籌碼" in line for line in lines)
