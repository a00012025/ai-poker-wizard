from types import SimpleNamespace
from urllib.parse import parse_qsl, urlsplit

import pytest

from src.gtow import api
from src.training.daily_links import daily_link


def settings(node, cycle=1):
    link, scope = daily_link(node, cycle, user_id=745)
    params = dict(parse_qsl(urlsplit(link).query))
    assert scope and params["fh_trainer_session"] == "50"
    assert ("With Limp" if params["gmff_variant"] == "with_limps" else "No Limp") in scope
    return params


@pytest.fixture
def provider(monkeypatch):
    def credentials(user_id):
        assert user_id == 745
        return SimpleNamespace(access_token="dummy", client_id="owner")

    monkeypatch.setattr("src.gtow.credentials.get_user_credentials", credentials)

    def replay(actor):
        def actions(**query):
            assert api.current_identity() == ("dummy", "owner", 745)
            code = "R1.9" if query.get("board") else (
                "R8" if "R" in query["preflop_actions"] else "R2.1")
            return {"next_actions": {"game": {"active_position": actor},
                    "available_actions": [{"action": {"code": code, "betsize": code[1:],
                                                        "betsize_by_pot": "0.33"}}]}}
        monkeypatch.setattr("src.gtow.action_resolver.get_next_actions", actions)
        monkeypatch.setattr(api, "get_next_actions", actions)

    return replay


@pytest.mark.integration
@pytest.mark.parametrize("node,hero,villain,pre,flop,turn", [
    ("ip_cbet", "BTN", "BB", "F-F-F-F-F-R2.1-F-C", "X", ""),
    ("ip_def", "BTN", "HJ", "F-F-F-R2.1-F-C-F-F", "R1.9", ""),
    ("oop_def", "BB", "BTN", "F-F-F-F-F-R2.1-F-C", "X-R1.9", ""),
    ("probe", "BB", "BTN", "F-F-F-F-F-R2.1-F-C", "X-X", ""),
    ("barrel", "BTN", "BB", "F-F-F-F-F-R2.1-F-C", "X-R1.9-C", "X"),
    ("delay", "BTN", "BB", "F-F-F-F-F-R2.1-F-C", "X-X", "X"),
    ("three_def", "BTN", "BB", "F-F-F-F-F-R2.1-F-R8-C", "R1.9", ""),
    ("three_cbet", "BTN", "CO", "F-F-F-F-R2.1-R8-F-F-C", "X", ""),
    ("three_def", "CO", "BTN", "F-F-F-F-R2.1-R8-F-F-C", "X-R1.9", ""),
])
def test_custom_scope_stops_before_decision(provider, node, hero, villain, pre, flop, turn):
    provider(hero)
    p = settings(node, 2 if "R8-F-F" in pre else 1)
    assert p["fh_start_spot"] == "custom_spot"
    assert (p["fh_hero"], p["fh_opponent"]) == (hero, villain)
    assert (p["preflop_actions"], p.get("flop_actions", ""), p.get("turn_actions", "")) == (pre, flop, turn)
    assert "board" not in p
    assert api.current_identity() == (None, None, None)


def test_wrong_actor_has_no_training_link(provider):
    provider("UTG")
    with pytest.raises(ValueError):
        settings("ip_cbet")


def test_limp_mixes_depths_but_only_bb_facing_sb():
    from src.training.daily_links import is_custom, variant_count
    assert variant_count("limp") == 1 and not is_custom("limp")
    p = settings("limp")
    assert p["fh_start_spot"] == "preflop" and p["fh_actions"] == "vsLimp"
    assert (p["fh_hero"], p["fh_opponent"]) == ("BB", "SB")
    assert p["gmff_variant"] == "with_limps"
    depths = list(map(float, p["depth_list"].split(",")))
    assert min(depths) < 26 < max(depths)


@pytest.mark.parametrize("node,visit,pot,hero,opponent", [
    ("oop_cbet", 1, "SRP", "UTG,UTG+1,LJ,HJ", "CO,BTN"),
    ("oop_cbet", 2, "SRP", "UTG,UTG+1,LJ,HJ", "CO,BTN"),
    ("three_cbet", 1, "3bet", "SB,BB", "UTG,UTG+1,LJ,HJ,CO,BTN"),
])
def test_first_to_act_flop_filters_pin_aggressor(node, visit, pot, hero, opponent):
    from src.training.daily_links import is_custom
    assert not is_custom(node, visit)
    assert is_custom("three_cbet", 2)
    p = settings(node, visit)
    assert p["fh_start_spot"] == "flop" and p["fh_actions"] == pot
    assert (p["fh_hero"], p["fh_opponent"], p["fh_rel_positions"]) == (hero, opponent, "OOP")
    assert "," in p["depth_list"] and "preflop_actions" not in p


@pytest.mark.parametrize("node,category,hero", [
    ("rfi", "RFI", "UTG,UTG+1,LJ,HJ,CO,BTN,SB"),
    ("bb", "vsSRP", "BB"),
    ("open", "vsSRP", "UTG+1,LJ,HJ,CO,BTN,SB"),
    ("threebet", "vs3bet", "UTG,UTG+1,LJ,HJ,CO,BTN,SB"),
    ("squeeze", "possibleSqueeze", "LJ,HJ,CO,BTN,SB,BB"),
])
def test_with_limp_mixes_short_and_deep_in_one_drill(node, category, hero):
    from src.training.daily_links import variant_count
    p = settings(node)
    assert p["fh_actions"] == category and p["fh_hero"] == hero
    assert p["gametype"] == "MTTGeneral" and p["gmff_variant"] == "with_limps"
    depths = list(map(float, p["depth_list"].split(",")))
    assert (min(depths), max(depths)) == (10.125, 100.125)
    if node == "bb":
        assert p["fh_opponent"] == "UTG,UTG+1,LJ,HJ,CO,BTN,SB"
    assert variant_count(node) == 1
    assert settings(node, variant_count(node) + 1) == p


def test_short_rfi_excludes_sb_and_deep_stacks():
    p = settings("short_rfi")
    assert p["fh_hero"] == "UTG,UTG+1,LJ,HJ,CO,BTN"
    assert p["gametype"] == "MTTMRonlyGeneral"
    assert max(map(float, p["depth_list"].split(","))) == 25.125
