"""Offline behavior checks for the Telegram-scoped live solver adapter."""

from types import SimpleNamespace
from unittest.mock import Mock

import pytest

pytest.importorskip("mcp")

from src.post_session.live_gtow import LiveGTOW, ReportSpot, SpotQuery


@pytest.mark.integration
def test_verified_players_never_share_solver_queries():
    fetch = Mock(return_value={"next_actions": {"available_actions": [{"action": {"code": "F"}}]}})
    source = LiveGTOW(fetch=fetch)
    spot = SpotQuery(effective_bb=20, first_in_position="BTN")
    for owner in ("42", "88", "42"):
        result = source.next_actions(owner, spot)
        assert result["status"] == "ok" and result["actions"] == [{"code": "F"}]
    assert [call.args[0] for call in fetch.call_args_list] == [42, 88, 42]


def test_invalid_telegram_identity_never_calls_provider():
    source = LiveGTOW(fetch=lambda *_: pytest.fail("provider called"))
    assert source.next_actions("../../88", SpotQuery())["status"] == "invalid_identity"


def test_invalid_node_or_hand_never_calls_provider():
    source = LiveGTOW(fetch=lambda *_: pytest.fail("provider called"))
    with pytest.raises(ValueError):
        SpotQuery(board="AsKd")
    with pytest.raises(ValueError):
        SpotQuery(board="AsAs2d")
    with pytest.raises(ValueError):
        SpotQuery(first_in_position="BTN", preflop_actions="F")
    assert source.strategy("42", SpotQuery(), hand="QcQc")["status"] == "invalid_hand"


@pytest.mark.integration
def test_btn_first_in_maps_to_five_folds_and_returns_action_ranges():
    fetch = Mock(return_value={
        "game": {"active_position": "BTN", "board": "", "current_street": {"type": "preflop"},
                 "pot": 2.5, "bet_display_name": "Raise"},
        "action_solutions": [{"action": {"code": "RAI", "betsize": 20},
                              "total_frequency": .6, "total_combos": 6}],
        "players_info": [{"player": {"position": "BTN"}, "simple_hand_counters": {"22": {
            "total_combos": 6, "total_frequency": 1.0,
            "actions_total_frequencies": {"RAI": 1.0}, "actions_total_combos": {"RAI": 6},
        }}}],
    })
    result = LiveGTOW(fetch=fetch).strategy("42", SpotQuery(effective_bb=20, first_in_position="BTN"))
    assert result["status"] == "ok" and result["position"] == "BTN"
    assert result["action_ranges"]["RAI"] == [{"hand": "22", "frequency": 1.0, "combos": 6}]
    assert result["actions"][0]["code"] == "RAI" and "60.0%" in result["summary"]
    user, endpoint, params = fetch.call_args.args
    assert (user, endpoint, params["preflop_actions"]) == (42, "spot-solution", "F-F-F-F-F")
    assert params["depth"] == 20.125 and result["spot"]["effective_bb"] == 20
    assert params["gametype"] == result["spot"]["gametype"] == "MTTMRonlyGeneral"

    # A node can have aggregate strategy without any player-specific counters.
    fetch.return_value["players_info"] = []
    aggregate = LiveGTOW(fetch=fetch).strategy("42", SpotQuery(effective_bb=20, first_in_position="BTN"))
    assert aggregate["action_ranges"] == {} and aggregate["actions"] == result["actions"]


@pytest.mark.integration
def test_strategy_marks_exact_postflop_combo_outside_solver_range(monkeypatch):
    from src.solver import gto_formatter

    monkeypatch.setattr(gto_formatter, "format_action_summary", lambda _s: "node summary")
    monkeypatch.setattr(gto_formatter, "format_hand_detail", lambda *_a: "K8o strategy")
    data = {"game": {"active_position": "BB", "board": "5s8c2c",
                     "current_street": {"type": "flop"}},
            "action_solutions": [],
            "players_info": [{"player": {"position": "BB"},
                              "range": [0.0] * 1326,
                              "simple_hand_counters": {}}]}
    spot = SpotQuery(effective_bb=45,
                     preflop_actions="F-F-F-F-F-R2.3-C-R10.3-F-C",
                     board="5s8c2c", flop_actions="X")
    result = LiveGTOW(fetch=lambda *_: data).strategy("42", spot, hand="Kh8s")
    assert result["status"] == "offrange"
    assert result["reason"] == "exact_hand_outside_node_range"
    assert "hand_strategy" not in result


@pytest.mark.integration
def test_hand_strategy_also_returns_full_action_ranges_and_sizes(monkeypatch):
    from src.post_session.worker_nodes import NodeTools
    from src.solver import gto_formatter

    monkeypatch.setattr(gto_formatter, "format_action_summary", lambda _s: "BB strategy")
    monkeypatch.setattr(gto_formatter, "format_hand_detail", lambda *_a: "22: call 100%")
    monkeypatch.setattr(gto_formatter, "format_range_by_action", lambda *_a: "compressed BB range")
    data = {"game": {"active_position": "BB", "board": "",
                     "current_street": {"type": "preflop"}},
            "action_solutions": [{"action": {"code": "R10.3", "betsize": "10.3",
                                               "betsize_by_pot": "1.56",
                                               "display_name": "RAISE"},
                                  "total_frequency": 0.1, "total_combos": 13}],
            "players_info": [{"player": {"position": "BB"},
                              "simple_hand_counters": {"22": {
                                  "total_frequency": 1, "total_combos": 6,
                                  "actions_total_frequencies": {"R10.3": 0.2},
                                  "actions_total_combos": {"R10.3": 1.2}}}}]}
    result = LiveGTOW(fetch=lambda *_: data).strategy(
        "42", SpotQuery(effective_bb=45, preflop_actions="F-F-F-F-F-R2.3-C"),
        hand="22")
    assert result["status"] == "ok"
    assert result["hand_strategy"] == "22: call 100%"
    assert result["range"] == "compressed BB range"
    assert result["action_ranges"]["R10.3"][0]["hand"] == "22"
    assert result["summary"] == "BB strategy"
    assert result["actions"] == [{
        "code": "R10.3", "betsize_bb": 10.3, "pot_fraction": 1.56,
        "frequency": 0.1, "combos": 13, "display_name": "RAISE",
    }]
    # The MCP view of one exact decision should not ship all other hands.
    nodes = NodeTools(LiveGTOW(fetch=lambda *_: data), lambda: "42")
    spot = SpotQuery(effective_bb=45, preflop_actions="F-F-F-F-F-R2.3-C")
    compact = nodes.query_spot_solution(spot, "22")
    assert "range" not in compact and "action_ranges" not in compact
    assert compact["hand_strategy"] == result["hand_strategy"]
    assert compact["actions"] == result["actions"]
    assert compact["depth_approximation"] == result["depth_approximation"]
    assert nodes.query_spot_solution(spot, "22", include_ranges=True) == result
    assert nodes.query_spot_solution(spot)["action_ranges"] == result["action_ranges"]


@pytest.mark.parametrize("options,tree,depth", [
    ({"effective_bb": 20, "preflop_actions": "F-F-F-F-F-R2-F-C", "board": "AsKd2h"}, "MTTMRonlyGeneral", 20),
    ({"effective_bb": 31}, "MTTGeneral", 30),
    ({"effective_bb": 21, "gametype": "MTT1000PCT10", "solver_depth": 25.125,
      "stacks": "30.125-25.125-20.125"}, "MTT1000PCT10", 25),
])
def test_solver_response_preserves_resolved_configuration(options, tree, depth):
    fetch = Mock(return_value={})
    source = LiveGTOW(fetch=fetch)
    spot = SpotQuery(**options)
    result = source.next_actions("42", spot)
    params = fetch.call_args.args[2]
    assert result["status"] == "ok" and params["gametype"] == result["spot"]["gametype"] == tree
    assert params["depth"] == depth + .125 and result["resolved_depth_bb"] == depth
    assert result["depth_approximation"] == (depth != options["effective_bb"])
    assert params["stacks"] == options.get("stacks", "")
    fetch.return_value = None
    missing = source.next_actions("42", spot)
    assert missing["status"] == "no_solution" and missing["spot"] == result["spot"]


@pytest.mark.integration
def test_icm_node_requires_requested_stage_and_rejects_wrong_phase(monkeypatch):
    from src.solver import icm_modes
    monkeypatch.setattr(icm_modes, "find_gametype", lambda **kwargs:
                        "MTTGeneral_ICM8m1000PTBUBBLE152PT")
    with pytest.raises(ValueError, match="icm_requested_percent"):
        SpotQuery(gametype="MTTGeneral_ICM8m1000PTPCT25", effective_bb=46)
    wrong = SpotQuery(gametype="MTTGeneral_ICM8m1000PTPCT25", effective_bb=46,
                      icm_requested_percent=15.2)
    with pytest.raises(ValueError, match="ICM stage mismatch"):
        wrong.provider_params()
    source = LiveGTOW(fetch=lambda *_args: pytest.fail("provider called"))
    rejected = source.next_actions("42", wrong)
    assert rejected["status"] == "invalid_icm_stage"
    right = SpotQuery(gametype="MTTGeneral_ICM8m1000PTBUBBLE152PT", effective_bb=46,
                      icm_requested_percent=15.2)
    params, _depth = right.provider_params()
    assert params["gametype"] == right.gametype
    assert "icm_requested_percent" not in params


@pytest.mark.integration
def test_live_node_request_scopes_and_releases_identity(monkeypatch):
    from src.gtow import api, credentials
    from src.post_session.live_gtow import _fetch_for_user

    def request(url, params):
        assert api._thread_local.user_id == 42
        assert url.endswith("/next-actions/")
        return SimpleNamespace(status_code=204)

    monkeypatch.delenv("GTOW_USER_ID", raising=False)
    monkeypatch.setattr(credentials, "get_synced_credentials", lambda uid:
                        SimpleNamespace(access_token="private", client_id="client"))
    monkeypatch.setattr(api, "_get_with_retry", request)
    assert _fetch_for_user(42, "next-actions", {}) is None
    assert api._thread_local.user_id is None


@pytest.mark.integration
def test_postflop_chart_labels_suit_aggregation_and_missing_node(monkeypatch):
    monkeypatch.setattr("src.solver.range_image.generate_range_grid", lambda *_args, **_kwargs: b"png")
    spot = SpotQuery(effective_bb=30, preflop_actions="F-F-F-F-R2-F-F-C",
                     board="AsKd2h")
    data = {"game": {"active_position": "BB", "current_street": {"type": "flop"}},
            "players_info": [{"player": {"position": "BB"}, "simple_hand_counters": {}}],
            "action_solutions": []}
    result = LiveGTOW(fetch=lambda *_: data).range_chart("42", spot)
    assert result["status"] == "ok"
    assert result["street"] == "flop"
    assert "aggregate suit-specific combos" in result["note"]
    assert result["png"] == b"png"
    absent = LiveGTOW(fetch=lambda *_: None).range_chart("42", spot)
    assert absent["status"] == "no_solution"


@pytest.fixture(scope="module")
def signing_keys():
    from cryptography.hazmat.primitives.asymmetric import rsa

    return [rsa.generate_private_key(public_exponent=65537, key_size=2048) for _ in range(2)]


@pytest.mark.parametrize("field,value,rejection", [
    ("client_id", "chatgpt", None), ("client_id", "claude", None),
    ("exp", 1, "expired"), ("iss", "https://other.test", "issuer"),
    ("aud", "https://other.test/mcp", "audience"), ("scope", "openid", "scope"),
    ("typ", "JWT", "header"), ("signature", "other", "signature"),
    ("client_id", "unapproved", "client"), ("actor", "../../88", "actor_mismatch"),
    ("actor", "88", None), ("actor", None, "actor_missing"),
    ("actor", 42, "actor_type"),
    ("actor", "0", "actor_mismatch"), ("actor", "042", "actor_mismatch"),
    ("actor", str(2**52 - 1), None), ("actor", str(2**52), "actor_mismatch"),
    ("actor", str(2**53 - 1), "actor_mismatch"), ("actor", str(2**53), "actor_mismatch"),
])
def test_broker_verifies_signature_and_claims(field, value, rejection, signing_keys, monkeypatch, caplog):
    import time
    import jwt
    from src.post_session_mcp import BrokerVerifier

    issuer, resource = "https://issuer.test", "https://review.test/mcp"
    verifier = BrokerVerifier(issuer, issuer + "/jwks", resource, "actor",
                              frozenset({"chatgpt", "claude"}))
    key, other = signing_keys
    public = SimpleNamespace(key=key.public_key())
    monkeypatch.setattr(verifier.keys, "get_signing_key_from_jwt", lambda _: public)
    now = int(time.time())
    claims = dict(iss=issuer, aud=resource, sub="idp|42", client_id="chatgpt",
                  actor="42", scope="review:read", iat=now-100, exp=now+300)
    headers = {"typ": "at+jwt", "kid": "key-1"}
    if field == "signature":
        key = other
    elif field == "typ":
        headers[field] = value
    elif value is None:
        del claims[field]
    else:
        claims[field] = value
    token = jwt.encode(claims, key, "RS256", headers=headers)
    result = verifier._verify(token)
    if rejection:
        assert result is None and f"mcp_auth_rejected reason={rejection}" in caplog.text
    else:
        assert result.subject == claims["actor"]
    assert token not in caplog.text


@pytest.mark.parametrize("overrides", [
    {"gametype": "Cash6mGeneral_6mNL100R2"},
    {"gametype": "MTTGeneral_ICM8m1000PTFT"},
    {"stacks": "25.125-20.125"},
    {"stacks": "25-18-21-40-2-23-13-10"},
    {"solver_depth": 25.125, "stacks": "25-18-21-40-0-23-13-10"},
    {"solver_depth": 25.125, "stacks": "25-18-21-40-.-23-13-10"},
    {"icm_requested_percent": 15.2},
])
def test_single_size_rejects_incompatible_spots_before_fetch(overrides):
    source = LiveGTOW(fetch=lambda *_: pytest.fail("provider called"))
    spot = SpotQuery(effective_bb=25, solution_size="single", **overrides)
    assert source.next_actions("42", spot)["status"] == "unsupported_solution"


@pytest.mark.integration
def test_exact_single_size_followup_preserves_depth_and_ordered_stacks():
    from src.post_session.hand_analysis import HandAnalysisService

    stacks = "26.125-58.125-18.125-66.125-34.125-82.125-42.125-74.125"
    params = {"gametype": "MTTGeneral_8m", "depth": 26.125,
              "stacks": stacks, "preflop_actions": "F-F-R2-F-F"}
    decision = HandAnalysisService().cached_decision(
        {"hero_spots": [{"street": "preflop", "params": params}], "single_stack_note": "18→19bb"},
        {"effective_bb": 18, "_single_stack_note": "18→20bb"}, "preflop", 1, None, {},
    )
    seen = []
    source = LiveGTOW(fetch=lambda _uid, _endpoint, query: (
        seen.append(query) or {"next_actions": {"available_actions": []}}))
    spot = decision["followup_spot"]
    assert decision["solver_context_warning"] == "18→19bb"
    result = source.next_actions("42", SpotQuery.model_validate(spot))
    assert result["status"] == "ok"
    assert result["spot"] == SpotQuery.model_validate(spot).model_dump()
    assert seen[0]["stacks"] == stacks and seen[0]["depth"] == 26.125
    missing = LiveGTOW(fetch=lambda *_: None).next_actions("42", SpotQuery.model_validate(spot))
    assert missing["status"] == "no_solution"
    assert missing["spot"]["stacks"] == stacks


def test_single_size_zero_range_never_exposes_strategy_for_unreachable_node():
    source = LiveGTOW(fetch=lambda *_: {
        "warning": "ZERO_RANGE", "game": {"active_position": "CO", "board": "",
                                          "current_street": {"type": "preflop"},
                                          "pot": 33, "bet_display_name": "RAISE"},
        "action_solutions": [], "players_info": [],
    })
    spot = SpotQuery(solution_size="single", effective_bb=18, solver_depth=26.125,
                     stacks="26.125-58.125-18.125-66.125-34.125-82.125-42.125-74.125")
    result = source.strategy("42", spot)
    assert result["status"] == "no_solution" and result["reason"] == "ZERO_RANGE"
    assert "range" not in result and "actions" not in result


@pytest.mark.integration
def test_flop_report_matches_suit_equivalent_flops_and_reports_missing():
    fetch = Mock(return_value={
        "status": "done", "game_point": {"game": {"active_position": "CO"}},
        "action_totals": [{"action_code": "X", "frequency": .4, "solved_action_count": 2}],
        "player_totals": [],
        "solutions": [
            {"name": board, "action_solutions": [{"action_code": "X", "frequency": freq}],
             "player_solutions": []}
            for board, freq in [("Jh7d4h", .3), ("Jh7h4d", .5)]
        ],
    })
    spot = ReportSpot(effective_bb=20, preflop_actions="F-F-F-F-R2-F-F-C", flop_actions="X")
    result = LiveGTOW(fetch).aggregate_report("42", spot, cards=["Jd7h4d", "AsKsQs"])
    assert result["street"] == "flop" and result["missing_cards"] == ["AsKsQs"]
    assert [row["board"] for row in result["rows"]] == ["Jh7d4h"]
    assert result["rows"][0]["requested"] == "Jd7h4d"
    assert "board" not in fetch.call_args.args[2]
    assert fetch.call_args.args[2]["flop_actions"] == "X"


@pytest.mark.parametrize("kwargs", [
    {}, {"board": "Jd7h4dAh"}, {"board": "Jd7h4d"}, {"turn_actions": "X"},
    {"river_actions": "X"}, {"board": "Jd7h7h", "flop_actions": "X-X"},
])
def test_report_rejects_wrong_street(kwargs):
    with pytest.raises(ValueError):
        ReportSpot(**({"preflop_actions": "F-F-F-F-R2-F-F-C"} | kwargs if kwargs else {}))
    with pytest.raises(ValueError):
        SpotQuery(flop_actions="X")


@pytest.mark.parametrize("board,group,label,ratio", [
    ("", "HIGH_CARD", "A", .22), ("", "SUITS", "rainbow", .4),
    ("", "PAIRING", "paired", .17), ("", "CONNECTEDNESS", "oesd_possible", .35),
    ("Jd7h4d", "SUITS", "diamonds", None), ("Jd7h4d", "PAIRING", "paired", None),
    ("Jd7h4d", "CARD_RANKS", "J", None),
])
def test_native_report_groups_are_not_individual_boards(board, group, label, ratio):
    spot = ReportSpot(preflop_actions="F-F-F-F-R2-F-F-C", effective_bb=20, board=board,
                      flop_actions="X-R1.8-C" if board else "X")
    fetch = Mock(return_value={
        "status": "done", "game_point": {"game": {"active_position": "BB" if board else "CO"}},
        "action_totals": [{"action_code": "X", "frequency": .4, "solved_action_count": 49}],
        "player_totals": [],
        "solutions": [
            {"name": name, "ratio": ratio, "player_solutions": [],
             "action_solutions": [{"action_code": "X", "frequency": freq}]}
            for name, freq in [(label, .25), ("other", .6)]
        ],
    })
    result = LiveGTOW(fetch).aggregate_report("42", spot, group=group, group_values=[label])
    assert fetch.call_args.args[2]["group"] == group
    assert result["group"] == group and result["group_count"] == 2
    assert result["rows"] == [{"name": label, "ratio": ratio, "players": [], "frequencies": {"X": .25}}]
    assert result["action_totals"][0]["frequency"] == .4
    assert result.get("board_count") is None


@pytest.mark.parametrize("board,options", [
    ("", {"group": "CARD_RANKS"}), ("Jd7h4d", {"group": "HIGH_CARD"}),
    ("", {"group_values": ["paired"]}), ("", {"group": "PAIRING", "cards": ["AsKsQs"]}),
    ("Jd7h4d", {"cards": ["Jd"]}),
    ("", {"hand": "KsQh"}), ("Jd7h4d", {"hand": "KsKs"}),
    ("Jd7h4d", {"hand": "JdQh"}), ("Jd7h4d", {"hand": "KsQh", "cards": ["Qh"]}),
])
def test_incompatible_report_requests_never_reach_solver(board, options):
    spot = ReportSpot(preflop_actions="F-F-F-F-R2-F-F-C", board=board, flop_actions="X-X" if board else "X")
    result = LiveGTOW(lambda *_: pytest.fail("provider called")).aggregate_report("42", spot, **options)
    assert result["status"].startswith("invalid_")


def test_no_unfiltered_substitute_when_report_has_no_filtered_totals():
    from src.post_session.aggregate_report import FlopFilters

    data = {"status": "done", "solutions": [{"name": "Kh2d2c"}], "action_totals": []}
    source = LiveGTOW(lambda *_: data)
    filters = FlopFilters(flop_high_card=["K"])
    spot = ReportSpot(preflop_actions="F-F-F-F-R2-F-F-C", flop_actions="X")
    result = source.aggregate_report("42", spot, filters=filters)
    assert result["status"] == "filters_unavailable" and "rows" not in result
    with pytest.raises(ValueError):
        FlopFilters(flop_pairing=["paired"])


@pytest.mark.parametrize("size", [25, 49, 85, 184])
def test_flop_subset_and_rank_filters_are_forwarded_together(size):
    from src.post_session.aggregate_report import FlopFilters

    filters = FlopFilters(flop_mid_card=["7"], flop_low_card=["4"], flop_subset=size)
    fetch = Mock(return_value=None)
    spot = ReportSpot(preflop_actions="F-F-F-F-R2-F-F-C", flop_actions="X")
    LiveGTOW(fetch).aggregate_report("42", spot, filters=filters)
    params = fetch.call_args.args[2]
    assert (params["flop_mid_card"], params["flop_low_card"], params["flop_subset"]) == (["7"], ["4"], size)
