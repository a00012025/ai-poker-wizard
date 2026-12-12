import asyncio
import json
from datetime import datetime, timezone
from unittest.mock import Mock
from urllib.parse import parse_qs, urlparse

from src.live import flow as live_flow
import pytest

from .examples import _street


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
    from src.training import queue_solver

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


@pytest.mark.integration
def test_live_open_uses_standard_enum(monkeypatch):
    custom = Mock()
    monkeypatch.setattr("src.training.custom_url.build_custom_spot_url", custom)
    url = live_flow.drill_url_for({
        "street": "preflop", "spot_category": "vsOpen", "spot_leaf": "BB_vsOpen_EP",
        "position": "BB", "hero_cat": "BB", "villain_cat": "EP", "pot_type": "SRP",
        "eff_stack": "short", "_hand": {"hero_position": "BB"},
    })
    custom.assert_not_called()
    params = parse_qs(urlparse(url).query)
    assert params["fh_start_spot"] == ["preflop"]
    assert params["fh_actions"] == ["vsSRP"]


@pytest.mark.integration
def test_live_exact_preflop_drill_uses_only_solved_depths_in_its_band(monkeypatch):
    """Cold action lines can span a band, but not trees missing that node."""
    from src.gtow import api as gto_api
    from src.gtow import action_resolver as gtow_action_resolver
    from src.training import custom_url as gtow_custom_url
    from src.live.flow import drill_url_for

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
def test_live_queue_uses_later_valid_source_when_first_custom_spot_fails():
    """A bad first source must not suppress a valid shared-leaf drill button."""
    from src.training import custom_url as gtow_custom_url
    from src.live.flow import select_queue_items

    old = gtow_custom_url.build_custom_spot_url
    def fake(hand, *_args):
        if not hand.get("valid"):
            raise ValueError("generic action")
        return "https://app.gtowizard.com/practice/trainer?fh_start_spot=custom_spot"
    gtow_custom_url.build_custom_spot_url = fake
    base = {
        "street": "turn", "decision_idx": 0, "spot_category": "turn",
        "spot_leaf": "turn:SRP:BBvEP:OOP:[x-x]:first_to_act",
        "position": "BB", "hero_cat": "BB", "villain_cat": "EP",
        "ip_oop": "OOP", "pot_type": "SRP", "eff_stack": "medium",
        "excluded": False, "discarded": False, "limp_origin": False,
    }
    try:
        items = select_queue_items([
            dict(base, gtow_hand_id="bad", ev_loss_bb=0.2, _hand={"valid": False}),
            dict(base, gtow_hand_id="good", ev_loss_bb=0.3, _hand={"valid": True}),
        ])
    finally:
        gtow_custom_url.build_custom_spot_url = old
    assert "fh_start_spot=custom_spot" in items[0]["drill_url"]


@pytest.mark.integration
def test_queue_decision_url_uses_scoped_enum_for_raise_call():
    """Standard enums retain the queue leaf's opponent and position scope."""

    from src.training import custom_url as gtow_custom_url
    from src.training import queue_solver as qf

    old_builder = gtow_custom_url.build_custom_spot_url
    gtow_custom_url.build_custom_spot_url = lambda *_args, **_kwargs: (_ for _ in ()).throw(
        AssertionError("standard GTOW enum must be preferred"))
    try:
        url = qf.queue_drill_url_for_decision({
            "spot_category": "vsRaiseCall",
            "spot_leaf": "SB_vsRaiseCall_vMP_OOP",
            "street": "preflop", "decision_idx": 0,
            "position": "SB", "hero_cat": "SB", "villain_cat": "MP",
            "ip_oop": "OOP", "eff_stack": "short", "pot_type": "SRP",
        })
    finally:
        gtow_custom_url.build_custom_spot_url = old_builder

    params = parse_qs(urlparse(url).query)
    assert params["fh_start_spot"] == ["preflop"]
    assert params["fh_actions"] == ["possibleSqueeze"]
    assert params["fh_hero"] == ["SB"]
    assert params["fh_opponent"] == ["LJ,HJ"]
    assert params["fh_rel_positions"] == ["OOP"]

    lp = parse_qs(urlparse(qf.queue_drill_url_for_decision({
        "spot_category": "vsRaiseCall", "street": "preflop",
        "position": "CO", "hero_cat": "LP", "eff_stack": "short",
    })).query)
    assert lp["fh_hero"] == ["CO,BTN"]


@pytest.mark.integration
def test_sb_vs_lp_open_queue_drill_pins_lp_opener():
    """The exact reported queue leaf must not train SB vs every open seat."""
    from src.training.queue_solver import queue_drill_url_for_decision

    url = queue_drill_url_for_decision({
        "spot_category": "vsOpen", "spot_leaf": "SB_vsOpen_LP",
        "street": "preflop", "position": "SB", "hero_cat": "SB",
        "villain_cat": "LP", "eff_stack": "short",
    })

    params = parse_qs(urlparse(url).query)
    assert params["fh_actions"] == ["vsSRP"]
    assert params["fh_hero"] == ["SB"]
    assert params["fh_opponent"] == ["CO,BTN"]


@pytest.mark.integration
def test_river_queue_rebuild_preserves_graded_heads_up_projection(monkeypatch):
    """Queue 127 rebuilt the HJ-vs-BB drill from all three players and lost the villain."""
    from src.training import queue_solver
    from src.live.flow import build_hand_rows, project_multiway_postflop

    hand = {
        "players_at_table": 8, "effective_bb": 60,
        "hero_position": "BB", "hero_hand": "Ac5d",
        "preflop_actions": "F-F-F-R2.5-F-F-C-C",
        "streets": [
            _street("6h4c7s", ("SB", "X"), ("BB", "X"), ("HJ", "X")),
            _street("9h", ("SB", "X"), ("BB", "R5"), ("HJ", "C"), ("SB", "F")),
            _street("4s", ("BB", "R10"), ("HJ", "F")),
        ],
    }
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

    hand_row, decisions = build_hand_rows(
        hand, "live:multiway", datetime(2026, 7, 31, tzinfo=timezone.utc),
        "raw", devmap,
    )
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
    from src.live.flow import build_hand_rows, project_multiway_postflop

    hand = {
        "players_at_table": 8, "effective_bb": 35,
        "hero_position": "CO", "hero_hand": "AQo",
        "preflop_actions": "F-R2-F-F-R6-F-F-C-C",
        "streets": [
            _street("AcKd8h",
                ("BB", "X"), ("UTG+1", "X"), ("CO", "R5"), ("BB", "C"),
                ("UTG+1", "F")),
            _street("Js", ("BB", "X"), ("CO", "R6"), ("BB", "C")),
            _street("Qc", ("BB", "AI15"), ("CO", "C")),
        ],
    }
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

    hand_row, decisions = build_hand_rows(
        hand, "live:0819:h14", datetime(2026, 8, 19, tzinfo=timezone.utc),
        "raw", devmap,
    )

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
    from src.training.queue_sources import resolve_sources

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


@pytest.mark.integration
def test_shared_queue_drill_prefers_newest_valid_source_sizing():
    """Link refresh must not revert a newly-added 17bb line to the oldest
    30bb source's unrelated bet sizes; persisted sources are chronological.
    """
    from src.training import custom_url as gtow_custom_url
    from src.training import queue_solver as qf

    old_source = qf._source_decisions
    old_load = qf._load_source_hand
    old_builder = gtow_custom_url.build_custom_spot_url

    async def fake_source(_conn, _entries):
        return [
            {"gtow_hand_id": "old-30bb", "spot_category": "turn"},
            {"gtow_hand_id": "new-17bb", "spot_category": "turn"},
        ]

    qf._source_decisions = fake_source
    qf._load_source_hand = lambda dec, **_kwargs: {"id": dec["gtow_hand_id"]}
    gtow_custom_url.build_custom_spot_url = (
        lambda hand, *_args, **_kwargs: f"https://trainer/{hand['id']}")
    try:
        url = asyncio.run(qf.queue_drill_url_from_sources(None, []))
    finally:
        qf._source_decisions = old_source
        qf._load_source_hand = old_load
        gtow_custom_url.build_custom_spot_url = old_builder

    assert url == "https://trainer/new-17bb"
