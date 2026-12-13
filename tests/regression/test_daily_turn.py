from types import SimpleNamespace
from urllib.parse import parse_qsl, urlsplit

import pytest

from src.gtow import api, credentials
from src.training.daily_turn import turn_link


@pytest.fixture
def replay(monkeypatch):
    def identity(user_id):
        assert user_id == 745
        return SimpleNamespace(access_token="dummy", client_id="owner")

    monkeypatch.setattr(credentials, "get_user_credentials", identity)

    def setup(actor, street="TURN"):
        def actions(**query):
            assert api.current_identity() == ("dummy", "owner", 745)
            size = "2.1"
            if query.get("board"):
                size = "7" if query["flop_actions"] == "X-R1.9" else "1.9"
            game = {"active_position": actor, "current_street": {"type": street}}
            choice = {"code": "R" + size, "betsize": size, "betsize_by_pot": "0.33"}
            return {"next_actions": {"game": game, "available_actions": [{"action": choice}]}}

        monkeypatch.setattr("src.gtow.action_resolver.get_next_actions", actions)
        monkeypatch.setattr(api, "get_next_actions", actions)

    return setup


@pytest.mark.integration
@pytest.mark.parametrize("node,visit,hero,villain,depth,flop,turn", [
    ("turn_xx", 1, "BB", "BTN", 30, "X-X", ""),
    ("turn_xx", 2, "BTN", "BB", 20, "X-X", "R1.9"),
    ("turn_xx", 3, "CO", "BB", 50, "X-X", "X"),
    ("turn_xx", 4, "BB", "UTG", 80, "X-X", "X-R1.9"),
    ("turn_bc", 1, "BTN", "BB", 30, "X-R1.9-C", "X"),
    ("turn_bc", 2, "BB", "BTN", 20, "X-R1.9-C", "X-R1.9"),
    ("turn_bc", 3, "UTG", "BTN", 50, "R1.9-C", ""),
    ("turn_bc", 4, "BTN", "UTG", 80, "R1.9-C", "R1.9"),
    ("turn_xrc", 1, "BB", "BTN", 30, "X-R1.9-R7-C", ""),
    ("turn_xrc", 2, "BTN", "BB", 20, "X-R1.9-R7-C", "R1.9"),
    ("turn_xrc", 3, "BB", "CO", 50, "X-R1.9-R7-C", "X-R1.9"),
    ("turn_xrc", 4, "CO", "BB", 80, "X-R1.9-R7-C", "X"),
    ("turn_xrc", 5, "BB", "BTN", 30, "X-R1.9-R7-C", ""),
])
def test_turn_rotation_stops_before_hero_response(replay, node, visit, hero, villain, depth, flop, turn):
    replay(hero)
    url, scope = turn_link(node, visit, user_id=745)
    p = dict(parse_qsl(urlsplit(url).query))
    assert p["fh_start_spot"] == "custom_spot" and p["fh_trainer_session"] == "50"
    assert (p["fh_hero"], p["fh_opponent"]) == (hero, villain)
    assert p["depth_list"] == f"{depth}.125"
    assert p["gametype"] == ("MTTMRonlyGeneral" if depth == 20 else "MTTGeneral")
    assert (p["flop_actions"], p.get("turn_actions", "")) == (flop, turn)
    assert "board" not in p
    assert ("No Limp" if depth == 20 else "With Limp") in scope
    assert api.current_identity() == (None, None, None)


@pytest.mark.parametrize("actor,street", [("BTN", "TURN"), ("BB", "FLOP")])
def test_turn_link_rejects_wrong_solver_target(replay, actor, street):
    replay(actor, street)
    with pytest.raises(ValueError):
        turn_link("turn_xx", 1, user_id=745)
    assert api.current_identity() == (None, None, None)
