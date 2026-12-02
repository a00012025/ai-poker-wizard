import json

import pytest

pytest.importorskip("mcp", reason="install requirements-mcp.txt to run sidecar tests")

from src.post_session_mcp import Archive, build_server


@pytest.fixture
def archive(tmp_path):
    payload = {
        "spot_id": "turn-example", "format": "NLH MTT", "model": "chip_ev",
        "street": "turn", "effective_stack_bb": 50,
        "board": "Qd3d5c6h", "action_line": "BB check; BTN bet 12bb",
        "source": "local_solver", "solver": "test-only",
        "match": "approximate", "limitations": ["heads-up approximation"],
        "confidence": "low", "completed_at": "2025-01-01T01:00:00Z",
        "ev_unit": "bb", "action_range_supported": True,
        "combos": [
            {"combo": "QcJd", "weight": 1, "equity": 0.35,
             "actions": [{"action": "call", "frequency": 0.75, "ev": 0.5},
                         {"action": "fold", "frequency": 0.25, "ev": 0}]},
            {"combo": "AhAd", "weight": 0.5, "equity": 0.60,
             "actions": [{"action": "call", "frequency": 1, "ev": 1.5}]},
        ],
    }
    for user in ("42", "88"):
        folder = tmp_path / user
        folder.mkdir()
        node = dict(payload)
        if user == "88":
            node["spot_id"] = "other-user"
        (folder / (node["spot_id"] + ".json")).write_text(json.dumps(node))
    return Archive(tmp_path)


def test_scope_and_provenance(archive):
    assert [s.spot_id for s in archive.list_spots("42").spots] == ["turn-example"]
    assert archive.review("42", "other-user", "thought out my call").status == "no_match"
    result = archive.review("42", "turn-example", "thought out my call", combo="JdQc")
    assert result.spot.match == "approximate"
    assert result.spot.confidence == "low"
    assert result.combos[0].equity == 0.35
    assert result.combos[0].actions[0].ev == 0.5


def test_range_and_invalid_inputs(archive):
    r = archive.review("42", "turn-example", "I was ahead of draws", action="call", limit=1)
    assert r.action_frequency == pytest.approx((.75 * 1 + 1 * .5) / 1.5)
    assert r.combos[0].combo == "QcJd"
    assert r.next_offset == 1
    assert archive.review("42", "turn-example", "", combo="QcJd").status == "reason_required"
    assert archive.review("42", "../88/other-user", "my read").status == "invalid_input"
    assert archive.review("42", "turn-example", "my read", combo="QcQc").status == "invalid_input"


def test_http_auth_and_tool_surface(archive):
    from mcp.server.auth.provider import AccessToken, TokenVerifier
    from starlette.testclient import TestClient

    class FakeVerifier(TokenVerifier):
        async def verify_token(self, token):
            if token in {"owner", "friend"}:
                return AccessToken(token=token, client_id="chatgpt", scopes=["review:read"],
                                   subject={"owner": "42", "friend": "88"}[token], resource="https://review.test/mcp")

    server = build_server(archive, FakeVerifier(), "https://issuer.test", "https://review.test/mcp")
    headers = {"Accept": "application/json, text/event-stream",
               "Content-Type": "application/json"}
    with TestClient(server.streamable_http_app(), base_url="https://review.test") as client:
        def rpc(method, params=None, bearer=None):
            env = dict(headers)
            if bearer:
                env["Authorization"] = "Bearer " + bearer
            return client.post("/mcp", headers=env,
                               json=dict(jsonrpc="2.0", id=1, method=method, params=params or {}))

        unauth = rpc("tools/list")
        assert unauth.status_code == 401
        assert "resource_metadata" in unauth.headers["www-authenticate"]
        assert client.get("/.well-known/oauth-protected-resource/mcp").json()["resource"] == "https://review.test/mcp"
        tools = rpc("tools/list", bearer="owner").json()["result"]["tools"]
        assert {t["name"] for t in tools} == {"list_completed_spots", "review_completed_spot", "analyze_hand", "query_next_actions", "query_spot_solution", "evaluate_hand", "aggregate_strategy"}
        arguments = {"spot_id": "turn-example", "thought_process": "I expected more draws"}
        params = {"name": "review_completed_spot", "arguments": arguments}
        assert rpc("tools/call", params, "owner").json()["result"]["structuredContent"]["status"] == "ok"
        assert rpc("tools/call", params, "friend").json()["result"]["structuredContent"]["status"] == "no_match"
        def call(name, **arguments):
            response = rpc("tools/call", {"name": name, "arguments": arguments}, "owner").json()
            assert not response.get("error"), response
            result = response["result"]
            assert not result.get("isError"), result
            return result["structuredContent"]

        assert call("query_spot_solution", node_ref="turn-example", hand="QcJd")["hand_summary"]["equity"] == .35
        assert call("query_spot_solution", node_ref="turn-example", action="call")["scope"] == "actor_action_range"
        assert call("evaluate_hand", hand="QcJd", board="Qd3d5c6h")["status"] == "ok"
        assert call("aggregate_strategy", node_ref="turn-example", action="call",
                    group_by="equity_bucket")["combo_count"] == 2
        assert call("query_next_actions", node_ref="turn-example")["status"] == "actions_unavailable"
        replay = call("analyze_hand", request={
            "thought_process": "short stack", "ante_total_bb": 0,
            "hand_json": {"players_at_table": 8, "effective_bb": 20,
                          "hero_position": "BTN", "hero_hand": "33",
                          "preflop_actions": "F-F-F-F-F-R2.1-F-F"},
        })
        assert replay["status"] == "ok"
        assert replay["decisions"][0]["requested_spot"]["preflop"] == "F-F-F-F-F"


@pytest.mark.parametrize("scenario", ("valid", "expired", "issuer", "audience", "scope",
                                      "id_token", "bad_signature", "client", "bad_actor", "other_user"))
def test_broker_verifies_signature_and_claims(scenario, monkeypatch):
    from datetime import datetime, timezone
    from types import SimpleNamespace

    import jwt
    from cryptography.hazmat.primitives.asymmetric import rsa

    from src.post_session_mcp import BrokerVerifier

    issuer = "https://issuer.test"
    resource = "https://review.test/mcp"
    claim = "https://review.test/telegram_user_id"
    verifier = BrokerVerifier(issuer, issuer + "/jwks", resource, claim, frozenset({"chatgpt"}), allowed_telegram_id="42")
    key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    monkeypatch.setattr(verifier.keys, "get_signing_key_from_jwt",
                        lambda _, public=key.public_key(): SimpleNamespace(key=public))
    now = int(datetime.now(timezone.utc).timestamp())
    claims = {"iss": issuer, "aud": resource, "sub": "idp|42", "client_id": "chatgpt",
              claim: "42", "scope": "review:read", "iat": now - 100, "exp": now + 30}
    headers = {"typ": "at+jwt", "kid": "key-1"}
    if scenario == "expired":
        claims["exp"] = now - 1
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
    token = jwt.encode(claims, key, "RS256", headers=headers)
    result = verifier._verify(token)
    if scenario == "valid":
        assert result.subject == "42"
    else:
        assert result is None


def test_missing_range_and_future_spot(archive):
    path = archive.root / "42" / "turn-example.json"
    node = json.loads(path.read_text())
    node["action_range_supported"] = False
    path.write_text(json.dumps(node))
    assert archive.review("42", "turn-example", "my read", action="call").status == "range_unavailable"
    assert archive.review("42", "turn-example", "my read", combo="QcJd").status == "ok"
    node["completed_at"] = "2099-01-01T00:00:00Z"
    path.write_text(json.dumps(node))
    assert archive.review("42", "turn-example", "my read", combo="QcJd").status == "no_match"


def test_standalone_preflop_and_sizing(archive):
    from src.post_session_mcp import NodeKey, Target

    folder = archive.root / "42"
    key = dict(tree="mtt", model="chip_ev", players=8, effective_bb=10, actor="BTN",
               board="", preflop="F-F-F-F-F")
    node = json.loads((folder / "turn-example.json").read_text())
    node.update(spot_id="btn10", street="preflop", board="", key=key, effective_stack_bb=10,
                match="exact", limitations=[], action_line="folded to BTN", actions=[
                    {"code": "F", "kind": "fold"},
                    {"code": "R2", "kind": "raise", "size_to_bb": 2},
                    {"code": "RAI", "kind": "all_in", "size_to_bb": 10},
                ], combos=[
                    {"combo": "3c3d", "weight": 1, "actions": [
                        {"action": "RAI", "frequency": 1, "ev": 0.1},
                    ]},
                ])
    (folder / "btn10.json").write_text(json.dumps(node))
    result = archive.strategy("42", None, NodeKey(**key), action="RAI", hand="33")
    assert result["status"] == "ok"
    assert result["hand_summary"]["frequency_by_action"]["RAI"] == 1
    assert archive.next_actions("42", None, NodeKey(**key), Target(kind="raise", value=2.1, unit="bb"))["match"]["selected"]["code"] == "R2"
    assert archive.next_actions("42", None, NodeKey(**key), Target(kind="raise", value=2.1, unit="bb"), "exact_only")["status"] == "no_exact_action"
    assert archive.next_actions("42", None, NodeKey(**key), Target(kind="all_in"))["match"]["selected"]["code"] == "RAI"
    key.update(effective_bb=20, preflop="F-F-F-F-F-R2.1", actor="SB")
    assert archive.strategy("42", None, NodeKey(**key), hand="33")["status"] == "no_match"
    node.update(spot_id="sb20", key=key, effective_stack_bb=20)
    node["actions"][2]["size_to_bb"] = 20
    (folder / "sb20.json").write_text(json.dumps(node))
    assert archive.strategy("42", None, NodeKey(**key), hand="33")["hand_summary"]["ev_by_action"]["RAI"] == pytest.approx(.1)
    assert archive.strategy("88", None, NodeKey(**key), hand="33")["status"] == "no_match"


def test_single_node_action_aggregation(archive):
    r = archive.aggregate("42", "turn-example", "made_hand", "call")
    assert r["status"] == "ok"
    assert sum(x["share_of_action"] for x in r["groups"]) == pytest.approx(1)
    assert r["range_mass"] == 1.5


def test_postflop_hand_reuses_replay_and_preserves_dead_money(archive):
    from src.post_session_mcp import HandRequest

    result = archive.analyze("42", HandRequest(
        hand_text="Eff 45bb utg call +1 r3 hj call sb call hero bb KcTd call utg call\nKd4d7c x x x b5 fold fold call call\n8h x x b10 fold fold",
        thought_process="I expected few bluffs", model="chip_ev",
        ante_total_bb=0,
    ))
    assert result["status"] == "ok", result
    fold = [d for d in result["decisions"] if d["street"] == "turn"][-1]
    assert fold["taken"] == "F"
    assert fold["players_in_pot"] == 3
    assert fold["pot_before_bb"] == pytest.approx(40)
    assert fold["solution_status"] == "no_match"


def test_other_position_reach_is_not_actor_strategy(archive):
    path = archive.root / "42" / "turn-example.json"
    node = json.loads(path.read_text())
    node["key"] = dict(tree="mtt", model="chip_ev", players=8, effective_bb=50,
                       actor="BB", board="Qd3d5c6h")
    node["position_ranges"] = {"BTN": [{"combo": "AsKs", "weight": .6, "equity": .4, "actions": []}]}
    path.write_text(json.dumps(node))
    r = archive.strategy("42", "turn-example", None, position="BTN")
    assert r["scope"] == "position_reach"
    assert r["combos"][0]["combo"] == "AsKs"
    assert r["range_summary"]["frequency_by_action"] == {}
    assert archive.strategy("42", "turn-example", None, position="BTN", action="call")["status"] == "position_strategy_unavailable"


def test_postflop_raise_uses_increment_after_call(archive):
    path = archive.root / "42" / "turn-example.json"
    node = json.loads(path.read_text())
    node["actions"] = [
        {"code": "call", "kind": "call"}, {"code": "fold", "kind": "fold"},
        {"code": "raise-50", "kind": "raise", "size_to_bb": 19, "pot_fraction": .5},
        {"code": "raise-75", "kind": "raise", "size_to_bb": 26, "pot_fraction": .75},
        {"code": "shove", "kind": "all_in", "size_to_bb": 20, "pot_fraction": .52},
    ]
    path.write_text(json.dumps(node))
    from src.post_session_mcp import Target
    r = archive.next_actions("42", "turn-example", None, Target(kind="raise", value=20.5),
                             actual_pot_bb=22, to_call_bb=6, outstanding_bb=6)
    assert r["match"]["comparison_unit"] == "pot_fraction"
    assert r["match"]["target"] == pytest.approx(14.5 / 28)
    assert r["match"]["selected"]["code"] == "raise-50"
    assert r["match"]["upper"]["code"] == "raise-75"


def test_icm_approximation_must_be_explicit_and_never_leak_from_chip_ev(archive):
    from src.post_session_mcp import NodeKey

    path = archive.root / "42" / "turn-example.json"
    node = json.loads(path.read_text())
    node["key"] = dict(tree="mtt", model="chip_ev", players=8, effective_bb=50,
                       actor="BB", board="Qd3d5c6h")
    path.write_text(json.dumps(node))
    icm = {**node["key"], "model": "icm", "icm_phase": "FT", "stacks_bb": [50] * 8}
    assert archive.strategy("42", None, NodeKey(**icm))["status"] == "no_match"
    node["solver_key"] = node["key"]
    node["key"] = icm
    node["limitations"] = ["chip-EV projection of an ICM request"]
    path.write_text(json.dumps(node))
    result = archive.strategy("42", None, NodeKey(**icm))
    assert result["spot"]["key"]["model"] == "icm"
    assert result["spot"]["solver_key"]["model"] == "chip_ev"
    assert result["spot"]["match"] == "approximate"
