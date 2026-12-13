import asyncio
import json
from unittest.mock import AsyncMock, Mock
from urllib.parse import parse_qs, urlparse

import pytest

from src.gtow import action_resolver as gtow_action_resolver
from src.gtow import api as gto_api
from src.live import flow as live_flow
from src.live.flow import drill_url_for
from src.live.grading import project_multiway_postflop
from src.training import custom_url as gtow_custom_url
from src.training import queue_solver
from src.training.queue_solver import queue_drill_url_for_decision
from src.training.queue_sources import resolve_sources

from .examples import _street, ledger_rows, parsed_hand


@pytest.mark.integration
@pytest.mark.parametrize("stored", [False, True], ids=["live", "queue"])
@pytest.mark.parametrize("category, leaf, street, idx, hero, pot, expected", [
    ("turn", None, "turn", 0, "CO", "squeezed", "squeezed"),
    ("turn", None, "turn", 1, "UTG+1", "3bet", "3bet"),
    ("vsSqueeze", "BBflat_vsSqueeze_vSB_OOP", "preflop", 0, "BB", "Preflop", "squeezed"),
    ("vs3bet", "HJ_vs3bet_BTN", "preflop", 1, "HJ", "3bet", "3bet"),
])
def test_exact_drill_keeps_source_decision_or_omits_link(
    monkeypatch, stored, category, leaf, street, idx, hero, pot, expected,
):
    hand = {"hero_position": hero}
    if category == "vs3bet":
        hand["tournament_type"] = "icm"
    decision = {
        "spot_category": category, "spot_leaf": leaf, "street": street,
        "decision_idx": idx, "position": hero, "pot_type": pot, "eff_stack": "short",
    }
    if stored:
        decision.update(hand_source="live", parsed_json=json.dumps(hand))
        build = queue_solver.queue_drill_url_for_decision
    else:
        decision["_hand"] = hand
        build = live_flow.drill_url_for
    exact = Mock(return_value="https://trainer?fh_start_spot=custom_spot")
    monkeypatch.setattr("src.training.custom_url.build_custom_spot_url", exact)
    assert build(decision) == exact.return_value
    exact.assert_called_once_with(hand, street, idx, expected)
    exact.side_effect = ValueError("off tree")
    assert build(decision) is None


@pytest.mark.parametrize("build,category,hero,group,villain,actions,opponents", [
    (drill_url_for, "vsOpen", "BB", "BB", "EP", "vsSRP", "UTG,UTG+1"),
    (queue_drill_url_for_decision, "vsOpen", "SB", "SB", "LP", "vsSRP", "CO,BTN"),
    (queue_drill_url_for_decision, "vsRaiseCall", "SB", "SB", "MP", "possibleSqueeze", "LJ,HJ"),
    (queue_drill_url_for_decision, "vsRaiseCall", "CO", "LP", None, "possibleSqueeze", None),
])
def test_standard_drill_scope(monkeypatch, build, category, hero, group, villain, actions, opponents):
    custom = Mock()
    monkeypatch.setattr(gtow_custom_url, "build_custom_spot_url", custom)
    leaf = f"{hero}_{category}_{villain}" if villain else None
    if villain == "MP":
        leaf = "SB_vsRaiseCall_vMP_OOP"
    url = build({
        "street": "preflop", "spot_category": category, "spot_leaf": leaf,
        "position": hero, "hero_cat": group, "villain_cat": villain,
        "eff_stack": "short", "_hand": {"hero_position": hero},
        "ip_oop": "OOP" if villain == "MP" else None,
    })
    custom.assert_not_called()
    params = parse_qs(urlparse(url).query)
    assert params["fh_start_spot"] == ["preflop"]
    assert params["fh_actions"] == [actions]
    assert params["fh_hero"] == ["CO,BTN" if group == "LP" else hero]
    if opponents:
        assert params["fh_opponent"] == [opponents]
    if villain == "MP":
        assert params["fh_rel_positions"] == ["OOP"]


@pytest.mark.integration
def test_live_exact_preflop_drill_uses_only_solved_depths_in_its_band(monkeypatch):
    """Cold action lines can span a band, but not trees missing that node."""
    seen = []
    monkeypatch.setattr(
        gtow_action_resolver, "resolve_actions_for_deviation",
        lambda *_args: {
            "gametype": "MTTGeneral", "depth": 80.125, "hero_pos": "BB",
            "preflop_actions": "F-R2-F-F-F-F-F-R7",
        },
    )

    def solution_loader(**params):
        seen.append(params["depth"])
        return {"available_actions": []} if params["depth"] in (60.125, 80.125) else None

    monkeypatch.setattr(gto_api, "get_spot_solution", solution_loader)
    monkeypatch.setattr(
        gtow_custom_url, "build_custom_spot_url",
        lambda *_args, **kwargs: kwargs.get("depths"),
    )
    result = drill_url_for({
        "street": "preflop", "decision_idx": 0,
        "spot_category": "vsCold3bet", "spot_leaf": "BB_vsCold3bet_EP",
        "position": "BB", "hero_cat": "BB", "villain_cat": "EP",
        "pot_type": "3bet", "eff_stack": "large",
        "_hand": {"gametype": "MTTGeneral", "hero_position": "BB"},
    })

    assert seen == [60.125, 80.125, 100.125]
    assert result == [60, 80]


@pytest.mark.integration
def test_river_queue_rebuild_preserves_graded_heads_up_projection(monkeypatch):
    """Queue 127 rebuilt the HJ-vs-BB drill from all three players and lost the villain."""
    hand = parsed_hand(
        60, "BB", "Ac5d", "F-F-F-R2.5-F-F-C-C",
        _street("6h4c7s", ("SB", "X"), ("BB", "X"), ("HJ", "X")),
        _street("9h", ("SB", "X"), ("BB", "R5"), ("HJ", "C"), ("SB", "F")),
        _street("4s", ("BB", "R10"), ("HJ", "F")),
    )
    projected, meta, reason = project_multiway_postflop(hand)
    assert projected is not None and reason is None
    hand["_multiway_projection"] = meta
    hand["_multiway_projected_hand"] = projected
    devmap = {("river", 0): {
        "street": "river", "hero_action": "R7.5", "gto_action": "X",
        "hero_freq": 0.0, "gto_freq": 1.0,
        "hero_action_label": "Bet 7.5bb", "gto_action_label": "Check",
        "all_freqs": {}, "ev_loss": 0.6714,
    }}

    hand_row, decisions = ledger_rows(hand, devmap)
    river = next(d for d in decisions
                 if d["street"] == "river" and d["decision_idx"] == 0)
    assert river["spot_leaf"] == "river:SRP:BBvMP:OOP:[x-x|b-c]:first_to_act"
    assert river["flop_seq"] == "x-x"
    assert river["turn_seq"] == "b-c"
    assert river["eff_stack"] == "medium"
    assert "multiway_recast" in river["approx_flags"]
    assert not river["excluded"], "structure-preserved B stays statistical"
    assert river["ev_loss_bb"] == 0.6714
    assert "_multiway_projected_hand" not in json.loads(hand_row["parsed_json"])
    build = Mock(return_value="https://trainer?fh_start_spot=custom_spot")
    monkeypatch.setattr("src.training.custom_url.build_custom_spot_url", build)
    source = dict(river, hand_source="live", parsed_json=hand_row["parsed_json"])
    assert queue_solver.queue_drill_url_for_decision(source) == build.return_value
    rebuilt = build.call_args.args[0]
    assert rebuilt["preflop_actions"] == "F-F-F-R2.5-F-F-F-C"
    assert [[a["position"] for a in street["actions"]]
            for street in rebuilt["streets"]] == [["BB", "HJ"]] * 3


@pytest.mark.integration
def test_live_multiway_structure_recast_c_is_excluded_from_postflop_stats():
    """0819 Hand 14: 3-bettor/cold-call pot cannot become CO-open vs BB SRP."""
    hand = parsed_hand(
        35, "CO", "AQo", "F-R2-F-F-R6-F-F-C-C",
        _street("AcKd8h",
                ("BB", "X"), ("UTG+1", "X"), ("CO", "R5"), ("BB", "C"),
                ("UTG+1", "F")),
        _street("Js", ("BB", "X"), ("CO", "R6"), ("BB", "C")),
        _street("Qc", ("BB", "AI15"), ("CO", "C")),
    )
    projected, meta, reason = project_multiway_postflop(hand)
    assert projected is not None and reason is None
    assert projected["preflop_actions"].count("R") == 1
    hand["_multiway_projection"] = meta
    hand["_multiway_projected_hand"] = projected
    devmap = {
        ("preflop", 0): {"hero_action": "R6", "gto_action": "R6",
                          "hero_freq": 1.0, "ev_loss": 0.0},
        ("flop", 0): {"hero_action": "R4.9", "gto_action": "R4.9",
                       "hero_freq": 0.01, "ev_loss": 0.01},
        ("turn", 0): {"hero_action": "R6", "gto_action": "R10.4",
                       "hero_freq": 0.0, "ev_loss": 0.54},
        ("river", 0): {"hero_action": "C", "gto_action": "C",
                        "hero_freq": 1.0, "ev_loss": 0.0},
    }

    hand_row, decisions = ledger_rows(hand, devmap)

    postflop = [row for row in decisions if row["street"] != "preflop"]
    assert postflop
    assert all(row["excluded"] for row in postflop)
    assert all(row["ev_loss_bb"] is None for row in postflop)
    assert all("multiway_structure_recast" in row["approx_flags"]
                    for row in postflop)
    assert any(not row["excluded"] for row in decisions
                    if row["street"] == "preflop")
    assert hand_row["total_ev_loss_bb"] == 0.0


def test_queue_source_normalization_repairs_legacy_missing_decision_index():
    """Old live queue rows omitted decision_idx/src; refresh backfills both."""
    class Conn:
        async def fetch(self, sql, ids):
            assert ids == ["live:x"]
            return [{"decision_idx": 1, "ev_loss_bb": 0.42,
                     "hand_source": "live", "gtow_hand_id": "live:x",
                     "street": "turn"}]

    entries = [{"hand_id": "live:x", "street": "turn", "ev_loss_bb": 0.42}]
    (fixed, _), = asyncio.run(resolve_sources(Conn(), entries))
    assert fixed["decision_idx"] == 1
    assert fixed["src"] == "live"


def test_shared_queue_drill_prefers_newest_valid_source_sizing(monkeypatch):
    rows = [
        {"gtow_hand_id": source, "spot_category": "turn"}
        for source in ("old-30bb", "new-17bb")
    ]
    monkeypatch.setattr(queue_solver, "_source_decisions", AsyncMock(return_value=rows))
    monkeypatch.setattr(queue_solver, "_load_source_hand", lambda dec, **_: dec)
    monkeypatch.setattr(gtow_custom_url, "build_custom_spot_url",
                        lambda hand, *_, **kw: f"https://trainer/{hand['gtow_hand_id']}")
    assert asyncio.run(queue_solver.queue_drill_url_from_sources(None, [])) == "https://trainer/new-17bb"
