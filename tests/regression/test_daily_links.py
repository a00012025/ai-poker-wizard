from urllib.parse import parse_qsl, urlsplit

import pytest

from src.training.daily_links import daily_link, is_custom, variant_count
from src.training.trainer_url import ALL_TRAINER_GROUPS

FIELD = "UTG,UTG+1,LJ,HJ,CO,BTN"
SHORT = [10, 12, 14, 17, 20, 25]
DEEP = [30, 35, 40, 50, 60, 80, 100]


@pytest.mark.parametrize("node,actions,hero,opponent,depths", [
    ("rfi", "RFI", FIELD, None, DEEP),
    ("short_rfi", "RFI", FIELD, None, SHORT),
    ("bb", "vsSRP", "BB", FIELD, SHORT + DEEP),
    ("open", "vsSRP", "UTG+1,LJ,HJ,CO,BTN,SB", FIELD, SHORT + DEEP),
    ("threebet", "vs3bet", FIELD, None, SHORT + DEEP),
    ("squeeze", "possibleSqueeze", "LJ,HJ,CO,BTN,SB,BB", None, SHORT + DEEP),
    ("bvb_preflop", "RFI,vsSRP,vsLimp", "SB,BB", "BB,SB", SHORT + DEEP),
])
def test_preflop_presets_separate_field_opens_from_blind_battles(
    node, actions, hero, opponent, depths
):
    link, scope = daily_link(node, 1, user_id=745)
    p = dict(parse_qsl(urlsplit(link).query))
    assert p["fh_start_spot"] == "preflop" and p["fh_actions"] == actions
    assert (p["fh_hero"], p.get("fh_opponent")) == (hero, opponent)
    assert p["fh_trainer_mode"] == "stop_end_of_street"
    if node == "bvb_preflop":
        assert p["fh_alternate"] == "on" and "fh_rel_positions" not in p
    assert p["fh_trainer_session"] == "50"
    if node == "bb":
        assert set(p["fh_groups"].split(",")) == set(ALL_TRAINER_GROUPS.split(",")) - {"82o"}
    elif node in {"threebet", "squeeze", "bvb_preflop"}:
        assert p["fh_groups"] == ALL_TRAINER_GROUPS
    assert p["depth_list"].split(",") == [f"{d}.125" for d in depths]
    assert f"{depths[0]}–{depths[-1]}bb" in scope
    if node == "short_rfi":
        assert (p["gametype"], p["gmff_variant"]) == ("MTTMRonlyGeneral", "no_limps")
        assert "No Limp" in scope
    else:
        assert (p["gametype"], p["gmff_variant"]) == ("MTTGeneral", "with_limps")
        assert "With Limp" in scope
    assert variant_count(node) == 1 and not is_custom(node)
    assert daily_link(node, 2, user_id=745) == (link, scope)


@pytest.mark.parametrize("node", ["rfi", "short_rfi", "open"])
def test_daily_first_decision_skips_remote_folds(node):
    link, scope = daily_link(node, 1, user_id=745)
    params = dict(parse_qsl(urlsplit(link).query))
    groups = params["fh_groups"].split(",")
    assert not {"72o", "T4o"}.intersection(groups)
    assert {"AA", "AKs", "22"} <= set(groups)
    assert groups == [h for h in ALL_TRAINER_GROUPS.split(",") if h in groups]
    assert f"{len(groups)} 種起手牌" in scope


def test_two_steps_in_the_hand_matrix_include_the_edge_only():
    from src.training.daily_ranges import training_groups

    groups = training_groups({"T7o", "A5s"})
    assert {"T7o", "T5o", "96o", "A3s"} <= set(groups)
    assert not {"T4o", "95o", "A5o", "T7s"}.intersection(groups)


@pytest.mark.parametrize("mode,game", [
    ("chip", "MTTGeneral_8m"), ("icm", "MTTGeneral_ICM8m1000PTBUBBLE152PT"),
])
@pytest.mark.parametrize("spot", ["rfi", "short_rfi", "bb", "open", "threebet", "squeeze", "bvb_preflop"])
def test_asymmetric_presets_mix_stack_types_and_keep_spot_filters(mode, game, spot):
    base = dict(parse_qsl(urlsplit(daily_link(spot, 1, user_id=745)[0]).query))
    url, scope = daily_link(f"{mode}_{spot}", 1, user_id=745)
    assert len(url.encode()) <= 2048
    p = dict(parse_qsl(urlsplit(url).query))
    assert p["gametype"] == game
    assert set(p["gmff_stacks_type"].split(",")) == {
        "ASYMMETRIC_NEAR", "ASYMMETRIC_FAR", "ASYMMETRIC_BIGSTACK",
    }
    averages = {"rfi": "40,30", "short_rfi": "20"}
    assert p["average_stack"] == averages.get(spot, "40,30,20")
    assert "均碼" in scope
    assert p.get("gmff_tournament_phase") == ("BUBBLELATE" if mode == "icm" else None)
    assert ("泡沫" in scope) == (mode == "icm")
    for key in ("fh_actions", "fh_opponent", "fh_alternate", "fh_trainer_session", "fh_start_spot"):
        assert p.get(key) == base.get(key)
    assert p["fh_hero"] == base["fh_hero"]
    groups = set(p["fh_groups"].split(","))
    if spot in ("rfi", "short_rfi"):
        assert "72o" not in groups
    if spot == "open":
        if mode == "chip":
            assert set(ALL_TRAINER_GROUPS.split(",")) - groups == {"52o"}
        else:
            assert "72o" not in groups
