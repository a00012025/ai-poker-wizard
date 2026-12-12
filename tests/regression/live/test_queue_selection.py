import asyncio
from datetime import datetime, timezone
from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest

from src.ledger.spot_naming import compact_spot_name
from src.live import flow as live_flow
from src.live.flow import select_queue_items
from src.live.report import render_session_page, severity
from src.training.queue_feed import (
    _LIVE_EVIDENCE_SQL,
    _OPEN_DRILL_SQL,
    enqueue_live_candidates,
    enqueue_one,
    live_promotion_decision,
)
from src.training.trainer_url import DEPTH_BAND_DEPTHS, MTT_DEPTHS, build_drill_url

from .examples import _mk_hand, _mk_result, _resend_dec_row


@pytest.mark.integration
def test_live_queue_selection_and_report(monkeypatch):
    assert [severity(loss) for loss in (None, 0.05, 0.1, 0.3)] == ["❓", "✅", "⚠️", "❌"]
    base = {"spot_category": "turn", "hero_cat": "BB", "villain_cat": "EP",
            "ip_oop": "OOP", "position": "BB", "eff_stack": "medium",
            "pot_type": "SRP", "street": "turn", "excluded": False,
            "discarded": False, "limp_origin": False,
            "spot_leaf": "turn:SRP:BBvEP:OOP:[x-x]:first_to_act"}
    rows = [
        dict(base, gtow_hand_id="live:d:1", ev_loss_bb=0.14),
        dict(base, gtow_hand_id="live:d:2", ev_loss_bb=0.20),        # first valid link
        dict(base, gtow_hand_id="live:d:8", ev_loss_bb=0.10),        # preserve the existing link
        dict(base, gtow_hand_id="live:d:3", ev_loss_bb=0.05),        # below threshold
        dict(base, gtow_hand_id="live:d:4", ev_loss_bb=0.50, limp_origin=True),  # limp -> out
        dict(base, gtow_hand_id="live:d:5", ev_loss_bb=None, excluded=True),     # ungraded -> out
        dict(base, gtow_hand_id="live:d:6", ev_loss_bb=0.60, confidence=0.7),    # low confidence -> out
        dict(base, gtow_hand_id="live:d:7", ev_loss_bb=0.60, gametype="MTTGeneral_8m"),
    ]

    def custom(hand, *_):
        if hand["id"] == "live:d:1":
            raise ValueError("first hand is off tree")
        return f"https://trainer?fh_start_spot=custom_spot&fh_hero=BB&source={hand['id']}"

    monkeypatch.setattr("src.training.custom_url.build_custom_spot_url", custom)
    items = select_queue_items([dict(row, _hand={"hero_position": "BB", "id": row["gtow_hand_id"]})
                                for row in rows])
    assert len(items) == 1
    assert items[0]["spot_leaf"] == base["spot_leaf"]
    assert {d["hand_id"] for d in items[0]["source_hands"]} == {"live:d:1", "live:d:2", "live:d:8"}
    assert round(items[0]["total_ev_loss_bb"], 2) == 0.44
    assert items[0]["drill_url"] == "https://trainer?fh_start_spot=custom_spot&fh_hero=BB&source=live:d:2"
    assert items[0]["label"]
    assert "翻牌 x-x" in items[0]["label"]
    result = _mk_result(2)
    result["queue"] = items
    result["hands"][0] = _mk_hand(1, sev="⚠️")
    result["hands"][0]["decisions"][0].update(ev_loss=None, ungraded_reason="offrange")
    result["hands"][1] = _mk_hand(2, failed=True)
    html = render_session_page(result)[0]
    assert "Hand 1" in html and "Hand 2" in html
    assert "未評分" in html and "chipEV" in html and "/queue" in html


def test_live_queue_promotion_filters_one_off_noise_and_reopens_only_on_recurrence():
    assert live_promotion_decision(True, 1, 0.11, 0.11) == "merge"
    assert live_promotion_decision(False, 1, 0.99, 0.99) == "watchlist"
    assert live_promotion_decision(False, 1, 1.0, 1.0) == "insert"
    assert live_promotion_decision(False, 2, 0.49, 0.30) == "watchlist"
    assert live_promotion_decision(False, 2, 0.50, 0.30) == "insert"


@pytest.mark.integration
@pytest.mark.parametrize("loss, expected", [(0.3, "watchlist"), (1.2, "inserted")])
def test_live_queue_uses_only_post_clear_evidence(loss, expected):
    cleared_at = datetime.now(timezone.utc)
    source = {"hand_id": "live:1", "street": "preflop", "decision_idx": 0,
              "ev_loss_bb": loss, "src": "live"}
    item = {
        "spot_leaf": "UTG_RFI", "spot_category": "RFI", "depth_scope": "short",
        "drill_url": "https://example.com/drill", "kind": "drill", "label": "UTG RFI",
        "source": "live", "source_hands": [source], "total_ev_loss_bb": loss,
    }
    evidence = {"n": 1, "total_ev": loss, "max_ev": loss}
    decision = dict(item, gtow_hand_id="live:1", street="preflop", decision_idx=0,
                    eff_stack="short", taken_code="F", best_code="R")
    conn = SimpleNamespace(
        fetchval=AsyncMock(side_effect=[0, cleared_at]),
        fetch=AsyncMock(return_value=[decision]),
        fetchrow=AsyncMock(side_effect=lambda sql, *args: evidence if sql == _LIVE_EVIDENCE_SQL else None),
        execute=AsyncMock(),
    )
    tally = asyncio.run(enqueue_live_candidates(conn, [item]))
    assert conn.fetchrow.await_args_list[0].args[2] == cleared_at
    assert tally[expected] == sum(tally.values()) == 1
    assert item["promotion"] == expected
    assert item["promoted"] == (expected == "inserted")
    assert conn.execute.await_count == tally["inserted"]


@pytest.mark.parametrize("category,leaf,expected", [
    ("flop", "flop:3bet:LPvSB:IP:vs_raise", "3bet｜LP IP｜翻牌 vs XR"),
    ("turn", "turn:SRP:BBvLP:OOP:[x-b-r-c]:first_to_act", "SRP｜BB OOP｜轉牌 首動｜翻牌 x-b-r-c"),
    ("turn", "turn:SRP:BBvLP:OOP:[x-b-c]:vs_bet", "SRP｜BB OOP｜轉牌 vs Bet｜翻牌 x-b-c"),
    ("river", "river:4bet:EPvBB:IP:[x-x|x-b-c]:vs_check", "4bet｜EP IP｜河牌 vs X｜翻牌 x-x／轉牌 x-b-c"),
    ("river", "river:SRP:LPvEP:IP:[x-x|x-b-c]:vs_check", "SRP｜LP IP｜河牌 vs X｜翻牌 x-x／轉牌 x-b-c"),
    ("RFI", "HJ_RFI", "HJ RFI"),
    ("vsOpen", "SB_vsOpen_LP", "SB vs LP Open"),
    ("vsRaiseCall", "BB_vsRaiseCall_OOP", "BB OOP vs Open+Call"),
    ("vsSqueeze", "LP_vsSqueeze_vSB_OOP", "LP OOP vs SB Squeeze"),
    ("vsSqueeze", "LPflat_vsSqueeze_vSB_IP", "LP IP flat vs SB Squeeze"),
    ("vs3bet", "LP_vs3bet_vLP_OOP", "LP OOP vs LP 3bet"),
    ("vs4bet", "EP_vs4bet_vBB_OOP", "EP OOP vs BB 4bet"),
    ("vsCold4bet", "EP_vsCold4bet_vBB_OOP", "EP OOP｜Cold vs BB 4bet"),
])
def test_compact_drill_name(category, leaf, expected):
    assert compact_spot_name({"spot_category": category, "spot_leaf": leaf}) == expected


@pytest.mark.integration
def test_compact_drill_names_append_only_restricted_stack_band():
    """Depth-restricted drills say so; the all-depth default stays terse."""
    base = {"spot_category": "vsOpen", "spot_leaf": "LJ_vsOpen_EP"}
    cases = [
        (DEPTH_BAND_DEPTHS["short"], "LJ vs EP Open (≤25bb)"),
        (DEPTH_BAND_DEPTHS["medium"], "LJ vs EP Open (30~50bb)"),
        (DEPTH_BAND_DEPTHS["large"], "LJ vs EP Open (≥60bb)"),
        (list(MTT_DEPTHS), "LJ vs EP Open"),
    ]
    for depths, expected in cases:
        url = build_drill_url(
            "vsOpen", "preflop", 20, ["LJ"],
            opponent_positions=["UTG", "UTG+1"], depths=depths)
        assert compact_spot_name({**base, "drill_url": url}) == expected


def test_compact_drill_name_can_use_live_depth_band_before_url_persistence():
    assert compact_spot_name({
        "spot_category": "vsOpen", "spot_leaf": "LJ_vsOpen_EP",
        "eff_stack": "short",
    }) == "LJ vs EP Open (≤25bb)"


@pytest.mark.integration
def test_queue_depth_band_survives_grouping_insert_and_report_lookup():
    rows = [
        dict(_resend_dec_row(f"live:{band}", ev=0.5), spot_leaf="LJ_vsOpen_EP",
             street="preflop", spot_category="vsOpen", eff_stack=band, position="LJ",
             _hand={"effective_bb": depth})
        for band, depth in (("short", 20), ("medium", 40))
    ]
    items = live_flow.select_queue_items(rows)
    assert [item["depth_scope"] for item in items] == ["short", "medium"]
    conn = SimpleNamespace(fetchrow=AsyncMock(return_value=None), execute=AsyncMock(),
                           fetchval=AsyncMock(side_effect=[11, 22]))
    for row, item, queue_id in zip(rows, items, [11, 22], strict=True):
        conn.fetch = AsyncMock(return_value=[row])
        assert asyncio.run(enqueue_one(conn, item)) == "inserted"
        assert asyncio.run(live_flow.open_drill_queue_id(conn, item)) == queue_id
        key = ("LJ_vsOpen_EP", item["depth_scope"])
        conn.fetchrow.assert_any_await(_OPEN_DRILL_SQL, *key)
        assert conn.fetchval.await_args.args[1:] == key
        assert conn.execute.await_args.args[19] == item["depth_scope"]
    assert conn.execute.await_args_list[0].args[3] == "LJ vs EP Open (≤25bb)"
