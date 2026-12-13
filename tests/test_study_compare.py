import pytest

from src.post_session.live_gtow import LiveGTOW, SpotQuery


@pytest.mark.integration
def test_comparison_replays_numeric_raises_and_retains_unavailable_and_duplicate_rows():
    from src.post_session.spot_comparison import compare_spots

    calls = []

    def fetch(uid, endpoint, params):
        assert uid == 42
        calls.append((endpoint, params))
        if endpoint == "next-actions":
            if params["depth"] == 10.125:
                actions = [{"code": "RAI", "allin": True}]
            elif params["preflop_actions"] == "F-F-F-F":
                actions = [{"code": "R2.3", "betsize": 2.3}]
            else:
                actions = [{"code": code} for code in ("C", "F", "X")]
            return {"next_actions": {"available_actions": actions}}
        assert params["preflop_actions"] == "F-F-F-F-R2.3-F-F-C"
        return {"game": {"active_position": "CO", "board": "Jd7h4d", "pot": 6.1,
                         "current_street": {"type": "FLOP"}},
                "action_solutions": [{"action": {"code": "X"}, "total_frequency": .3}],
                "players_info": [{"player": {"position": "CO"}, "total_eq": .53}]}

    spot = SpotQuery(effective_bb=40, preflop_actions="F-F-F-F-R2-F-F-C", board="Jd7h4d", flop_actions="X")
    short = spot.model_copy(update={"effective_bb": 10})
    result = compare_spots(LiveGTOW(fetch), "42", [spot, short, spot])
    first, missing, last = result["rows"]
    assert first == last and result["status"] == "partial"
    assert first["sizing_changes"][0]["selected"] == "R2.3"
    assert first["players"][0]["eq"] == .53 and first["actions"][0]["frequency"] == .3
    assert missing["status"] == "action_unavailable"
    assert sum(ep == "spot-solution" for ep, _ in calls) == 1


@pytest.mark.integration
def test_comparison_keeps_postflop_board_prefix_and_marks_missing_hand_separately():
    from src.post_session.spot_comparison import compare_spots

    def fetch(uid, endpoint, params):
        if endpoint == "next-actions":
            assert params["board"] == "Jd7h4d" and params["flop_actions"] == "X"
            return {"next_actions": {"available_actions": [{"action": {"code": "R2", "betsize": 2}}]}}
        assert params["flop_actions"] == "X-R2-C" and params["board"] == "Jd7h4d2c"
        return {"game": {"active_position": "BB", "board": params["board"], "pot": 8,
                         "players": [{"current_stack": "12"}, {"current_stack": "20"}]},
                "players_info": [{"player": {"position": "BB"}, "range": [0] * 1326,
                                  "hand_categories": [{"name": "top_pair", "total_frequency": .15}]}],
                "action_solutions": [{"action": {"code": "X"}, "strategy": [1] * 1326,
                                      "evs": [0] * 1326, "total_frequency": 1}]}

    spot = SpotQuery(preflop_actions="F-F-F-F-F-F-C-X", flop_actions="X-R1.8-C", board="Jd7h4d2c")
    row = compare_spots(LiveGTOW(fetch), "42", [spot, spot], "KsQh")["rows"][0]
    assert row["hand"]["status"] == "offrange" and row["status"] == "ok"
    assert row["remaining_spr"] == 1.5 and row["players"][0]["hand_categories"] == {"top_pair": .15}


def test_pressure_rechecks_subscription_before_sending_a_known_mode_to_provider():
    from src.post_session.solution_search import mode_spot

    mode = {"id": 5, "info": {}, "depth": "20.125", "stacks": ["20.125"] * 3,
            "is_subscribed": False}
    family = {"name": "MTTGeneral_ICM3m1000PTFT", "players": 3, "format": "MTT",
              "info": {"format": "icm", "tournament_phase": "FT"}, "game_modes": [mode]}

    def fetch(uid, endpoint, params):
        assert uid == 42 and endpoint == "game-modes"
        return [family]

    result = LiveGTOW(fetch).pressure("42", SpotQuery(**mode_spot(family, mode)), "BTN", "BB")
    assert result["status"] == "mode_mismatch"


@pytest.mark.integration
def test_native_icm_preflop_only_cannot_be_replaced_by_a_chip_ev_strategy():
    from src.post_session.solution_search import mode_spot

    mode = {"id": 5, "info": {}, "depth": "20.125", "stacks": ["20.125"] * 3,
            "is_subscribed": True}
    family = {"name": "MTTGeneral_ICM3m1000PTFT", "players": 3, "format": "MTT",
              "info": {"format": "icm", "tournament_phase": "FT",
                       "spots": "preflop_only"}, "game_modes": [mode]}

    def fetch(uid, endpoint, params):
        assert endpoint == "game-modes"
        return [family]

    spot = SpotQuery(**mode_spot(family, mode), preflop_actions="R2-F-C", board="JhTd3s")
    result = LiveGTOW(fetch).strategy("42", spot)
    assert result["status"] == "unsupported_solution" and result["reason"] == "preflop_only"


@pytest.mark.integration
def test_shove_intent_uses_advertised_allin_even_when_code_is_numeric():
    from src.post_session.spot_comparison import compare_spots

    def fetch(uid, endpoint, params):
        if endpoint == "next-actions":
            return {"next_actions": {"available_actions": [
                {"action": {"code": "R2", "betsize": 2}},
                {"action": {"code": "R30", "betsize": 30, "allin": True}},
            ]}}
        assert params["preflop_actions"] == "F-F-F-F-R30"
        return {"game": {"active_position": "BTN", "board": "", "pot": "32.5"},
                "action_solutions": [{"action": {"code": "F"}, "total_frequency": .9}]}

    spot = SpotQuery(preflop_actions="F-F-F-F-RAI")
    result = compare_spots(LiveGTOW(fetch), "42", [spot, spot])
    assert result["status"] == "ok" and result["rows"][0]["spot"]["preflop_actions"].endswith("R30")
