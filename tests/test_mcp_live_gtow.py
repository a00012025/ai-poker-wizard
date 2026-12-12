"""Offline behavior checks for the Telegram-scoped live solver adapter."""

import pytest
import sys
from types import SimpleNamespace

pytest.importorskip("mcp")

from src.post_session.live_gtow import LiveGTOW, SpotQuery


pytestmark = pytest.mark.integration


def test_live_queries_use_verified_user_for_each_call_without_shared_cache():
    calls = []

    def fetch(user_id, endpoint, params):
        calls.append((user_id, endpoint, dict(params)))
        if endpoint == "next-actions":
            return {"next_actions": {"available_actions": [
                {"action": {"code": "F"}}, {"action": {"code": "R2.1"}},
            ]}}
        return {"game": {"active_position": "BTN", "board": "",
                         "current_street": {"type": "preflop"}, "pot": 2.5,
                         "bet_display_name": "Raise"},
                "action_solutions": [{"action": {"code": "R2.1", "betsize": 2.1},
                                      "total_frequency": .6, "total_combos": 100}],
                "players_info": []}

    source = LiveGTOW(fetch=fetch)
    spot = SpotQuery(gametype="MTTGeneral", effective_bb=20,
                     preflop_actions="F-F-F-F-F")
    first = source.next_actions("42", spot)
    second = source.next_actions("88", spot)
    assert [a["code"] for a in first["actions"]] == ["F", "R2.1"]
    assert second["status"] == "ok"
    strategy = source.strategy("42", spot)
    assert strategy["status"] == "ok"
    assert strategy["actions"][0]["code"] == "R2.1"
    assert "60.0%" in strategy["summary"]
    assert [call[0] for call in calls] == [42, 88, 42]
    assert all(call[2]["depth"] == 20.125 for call in calls)
    assert strategy["spot"]["effective_bb"] == 20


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


def test_btn_first_in_resolves_to_five_folds_and_queries_strategy():
    seen = []

    def fetch(user_id, endpoint, params):
        seen.append((user_id, endpoint, params))
        return {"game": {"active_position": "BTN", "board": "",
                         "current_street": {"type": "preflop"}, "pot": 2.5,
                         "bet_display_name": "Raise"},
                "action_solutions": [{"action": {"code": "RAI", "betsize": 20},
                                      "total_frequency": 1.0, "total_combos": 6}],
                "players_info": [{"player": {"position": "BTN"},
                                  "simple_hand_counters": {"22": {
                                      "total_combos": 6, "total_frequency": 1.0,
                                      "actions_total_frequencies": {"RAI": 1.0},
                                      "actions_total_combos": {"RAI": 6}}}}]}

    spot = SpotQuery(effective_bb=20, first_in_position="BTN")
    result = LiveGTOW(fetch=fetch).strategy("42", spot)
    assert result["status"] == "ok"
    assert result["position"] == "BTN"
    assert result["action_ranges"]["RAI"] == [
        {"hand": "22", "frequency": 1.0, "combos": 6}
    ]
    assert seen[0][0:2] == (42, "spot-solution")
    assert seen[0][2]["preflop_actions"] == "F-F-F-F-F"
    assert seen[0][2]["depth"] == 20.125
    assert seen[0][2]["gametype"] == "MTTMRonlyGeneral"
    assert result["spot"]["gametype"] == "MTTMRonlyGeneral"


def test_postflop_query_preserves_preflop_family_in_request_and_result():
    spot = SpotQuery(effective_bb=20, preflop_actions="F-F-F-F-F-R2-F-C", board="AsKd2h")
    expected = "MTTMRonlyGeneral"
    calls = []
    source = LiveGTOW(fetch=lambda _uid, _endpoint, params: (
        calls.append(params) or {"next_actions": {"available_actions": []}}))
    result = source.next_actions("42", spot)
    assert result["status"] == "ok"
    assert calls[0]["gametype"] == expected
    assert result["spot"]["gametype"] == expected


def test_no_solution_reports_resolved_family_for_debugging():
    result = LiveGTOW(fetch=lambda *_: None).next_actions(
        "42", SpotQuery(effective_bb=20, first_in_position="BTN"))
    assert result["status"] == "no_solution"
    assert result["spot"]["gametype"] == "MTTMRonlyGeneral"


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


def test_hand_strategy_also_returns_full_action_ranges_and_sizes(monkeypatch):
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
    assert result["actions"][0]["betsize_bb"] == 10.3
    assert result["actions"][0]["pot_fraction"] == 1.56


def test_effective_depth_mapping_is_explicit_in_result():
    seen = []
    source = LiveGTOW(fetch=lambda uid, endpoint, params: (
        seen.append(params["depth"]) or {"next_actions": {"available_actions": []}}))
    result = source.next_actions("42", SpotQuery(effective_bb=31))
    assert seen == [30.125]
    assert result["resolved_depth_bb"] == 30
    assert result["depth_approximation"] is True


def test_icm_solver_depth_override_preserves_resolved_configuration():
    seen = []
    source = LiveGTOW(fetch=lambda uid, endpoint, params: (
        seen.append(params) or {"next_actions": {"available_actions": []}}))
    spot = SpotQuery(gametype="MTT1000PCT10", effective_bb=21,
                     solver_depth=25.125, stacks="30.125-25.125-20.125")
    result = source.next_actions("42", spot)
    assert result["status"] == "ok"
    assert seen[0]["depth"] == 25.125
    assert seen[0]["stacks"] == "30.125-25.125-20.125"
    assert result["depth_approximation"] is True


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


def test_provider_boundary_uses_user_session_and_clears_it(monkeypatch):
    from src.post_session.live_gtow import _fetch_for_user

    calls = []
    response = SimpleNamespace(status_code=200, raise_for_status=lambda: None,
                               json=lambda: {"next_actions": {"available_actions": []}})
    monkeypatch.setitem(sys.modules, "src.gtow.credentials", SimpleNamespace(
        get_synced_credentials=lambda uid: (calls.append(("credentials", uid)) or
                                             SimpleNamespace(access_token="private", client_id="client"))))
    monkeypatch.setitem(sys.modules, "src.gtow.api", SimpleNamespace(
        API_BASE="https://provider.test",
        set_user_token=lambda *args: calls.append(("set", *args)),
        _get_with_retry=lambda url, params: (calls.append(("get", url)) or response),
        clear_user_token=lambda: calls.append(("clear",)),
    ))
    assert _fetch_for_user(42, "next-actions", SpotQuery().model_dump()) == response.json()
    assert calls[0] == ("credentials", 42)
    assert calls[1] == ("set", "private", "client", 42)
    assert calls[-1] == ("clear",)


def test_mismatched_process_user_cannot_override_verified_user(monkeypatch):
    from src.post_session.live_gtow import _fetch_for_user

    monkeypatch.setenv("GTOW_USER_ID", "88")
    monkeypatch.setitem(sys.modules, "src.gtow.credentials", SimpleNamespace(
        get_synced_credentials=lambda *_: pytest.fail("credential read")))
    monkeypatch.setitem(sys.modules, "src.gtow.api", SimpleNamespace(
        API_BASE="https://provider.test",
        set_user_token=lambda *_: pytest.fail("token set"),
        _get_with_retry=lambda *_: pytest.fail("network request"),
        clear_user_token=lambda: None,
    ))
    with pytest.raises(PermissionError, match="GTOW_USER_ID"):
        _fetch_for_user(42, "next-actions", SpotQuery().model_dump())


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


@pytest.mark.parametrize("scenario", ("valid", "second_client", "expired", "issuer", "audience", "scope",
                                      "id_token", "bad_signature", "client", "bad_actor", "other_user",
                                      "missing_actor"))
def test_broker_verifies_signature_and_claims(scenario, monkeypatch, caplog):
    from datetime import datetime, timezone
    from types import SimpleNamespace

    import jwt
    from cryptography.hazmat.primitives.asymmetric import rsa

    from src.post_session_mcp import BrokerVerifier

    issuer = "https://issuer.test"
    resource = "https://review.test/mcp"
    claim = "https://review.test/telegram_user_id"
    verifier = BrokerVerifier(issuer, issuer + "/jwks", resource, claim,
                              frozenset({"chatgpt", "claude"}), allowed_telegram_id="42")
    key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    monkeypatch.setattr(verifier.keys, "get_signing_key_from_jwt",
                        lambda _, public=key.public_key(): SimpleNamespace(key=public))
    now = int(datetime.now(timezone.utc).timestamp())
    claims = {"iss": issuer, "aud": resource, "sub": "idp|42", "client_id": "chatgpt",
              claim: "42", "scope": "review:read", "iat": now - 100, "exp": now + 30}
    headers = {"typ": "at+jwt", "kid": "key-1"}
    if scenario == "expired":
        claims["exp"] = now - 1
    elif scenario == "second_client":
        claims["client_id"] = "claude"
    elif scenario == "issuer":
        claims["iss"] = "https://other.test"
    elif scenario == "audience":
        claims["aud"] = "https://other.test/mcp"
    elif scenario == "scope":
        claims["scope"] = "openid"
    elif scenario == "id_token":
        headers["typ"] = "JWT"
    elif scenario == "bad_signature":
        key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    elif scenario == "client":
        claims["client_id"] = "unapproved"
    elif scenario == "other_user":
        claims[claim] = "88"
    elif scenario == "bad_actor":
        claims[claim] = "../../88"
    elif scenario == "missing_actor":
        del claims[claim]
    token = jwt.encode(claims, key, "RS256", headers=headers)
    result = verifier._verify(token)
    if scenario in ("valid", "second_client"):
        assert result.subject == "42"
    else:
        assert result is None
        assert "mcp_auth_rejected reason=" in caplog.text
        assert token not in caplog.text
        if scenario == "missing_actor":
            assert "mcp_auth_rejected reason=actor_missing" in caplog.text
        elif scenario == "other_user":
            assert "mcp_auth_rejected reason=actor_mismatch" in caplog.text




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
