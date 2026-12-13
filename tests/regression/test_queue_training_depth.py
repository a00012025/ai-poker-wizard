"""Training bands use source depths without changing historical diagnostics."""
import asyncio
import json
from unittest.mock import AsyncMock, MagicMock, Mock

import pytest

from src.training import queue_feed as q, queue_sources


def test_source_numeric_depth_overrides_historical_band():
    from src.training.queue_sources import training_scope_for_decision
    assert training_scope_for_decision({"solver_depth_bb": 25.125, "eff_stack": "medium"}) == "short"
    assert training_scope_for_decision({"played_depth_bb": 50, "eff_stack": "large"}) == "medium"
    assert training_scope_for_decision({"played_depth_bb": 60, "eff_stack": "medium"}) == "large"
    assert training_scope_for_decision({"effective_bb": 25.125, "eff_stack": "short"}) == "medium"
    assert training_scope_for_decision({"_hand": {"effective_bb": 80}}) == "large"


def test_depth_filter_preserves_order_and_supports_legacy_bands():
    entries = [dict(solver_depth_bb=d, eff_stack="medium") for d in (25.125, 50.125, 60.125)]
    entries.append({"eff_stack": "short"})
    for scope, indexes in [("short", [0, 3]), ("medium", [1]), ("large", [2]), ("all", range(4))]:
        assert queue_sources.source_entries_for_depth_scope(entries, scope) == [entries[i] for i in indexes]
    assert queue_sources.training_scope(entries) == "all"


@pytest.mark.integration
def test_refresh_reclassifies_old_medium_25bb_before_rebuild(monkeypatch):
    conn = AsyncMock()
    rows = [dict(id=i, spot_leaf="BTN_RFI", status="prescribed", depth_scope="medium",
                 drill_url="old", source_hands=[dict(hand_id=h, street="preflop")])
            for i, h in enumerate(("a", "b", "b", "a"))]
    conn.fetch.side_effect = [rows, [dict(gtow_hand_id=h, street="preflop", decision_idx=0,
                                        solver_depth_bb=25.125) for h in ("b", "a")]]
    url = "https://trainer?depth_list=10.125"
    rebuild = AsyncMock(side_effect=[None, url, url])
    monkeypatch.setattr(q, "scoped_drill_url", rebuild)
    asyncio.run(q.refresh_trainer_links(conn))
    assert conn.fetch.await_count == 2
    assert [(call.args[0][0]["gtow_hand_id"], call.kwargs["depths"])
            for call in rebuild.await_args_list] == [(h, [10, 12, 14, 17, 20, 25]) for h in ("a", "b", "a")]


@pytest.mark.integration
@pytest.mark.parametrize("collision", [False, True])
def test_enqueue_moves_old_25bb_medium_before_adding_30bb_medium(monkeypatch, collision):
    old = dict(hand_id="old", street="preflop", decision_idx=0, ev_loss_bb=1)
    depths = {"old": 25.125, "new": 30.125}
    pending = dict(id=1, depth_scope="medium", spot_leaf="BTN_RFI", source_hands=[old])
    target = None
    if collision:
        depths["other"] = 60.125
        target = dict(id=2, source_hands=[dict(old, hand_id="other", ev_loss_bb=2)])
    conn = MagicMock()
    conn.fetch = AsyncMock(side_effect=lambda sql, ids: [
        dict(gtow_hand_id=h, street="preflop", decision_idx=0, spot_leaf="BTN_RFI",
             spot_category="RFI", solver_depth_bb=depths[h]) for h in ids])
    conn.fetchrow = AsyncMock(side_effect=[pending, target, None, None])
    conn.execute = AsyncMock()
    rebuild = Mock(return_value="trainer")
    monkeypatch.setattr("src.training.queue_solver.queue_drill_url_for_decisions", rebuild)
    result = asyncio.run(q.enqueue_one(conn, dict(spot_leaf="BTN_RFI", spot_category="RFI",
                         depth_scope="medium", source_hands=[dict(old, hand_id="new")])))
    assert result == "inserted"
    assert sorted(h for call in conn.fetch.await_args_list for h in call.args[1]) == sorted(depths)
    *retired, move, insert = conn.execute.await_args_list
    assert insert.args[-1] == "medium"
    scope = "all" if collision else "short"
    assert move.args[1] == (2 if collision else 1)
    assert move.args[-2:] == ("trainer", scope)
    assert rebuild.call_args_list[0].args[1] == queue_sources.depths_for_scope(scope)
    if collision:
        assert retired[0].args[1:] == (1,)
        assert [e["hand_id"] for e in json.loads(move.args[2])] == ["other", "old"]
        assert move.args[3:5] == (2, 3.0)


@pytest.mark.integration
def test_live_evidence_matches_trainer_bands_at_solver_boundaries(postgres):
    from datetime import datetime, timezone

    async def exercise(conn):
        await conn.execute("""
            CREATE TEMP TABLE ledger_decisions AS
            SELECT 'A'::text spot_leaf, 'live'::text source, now() played_at,
                   1 ev_loss_bb, false excluded, false discarded, false limp_origin,
                   1 confidence, 'short'::text eff_stack, depth solver_depth_bb, 20 played_depth_bb
            FROM (VALUES (25.125), (50.125), (60.125), (80.125)) depths(depth)
        """)
        for band, expected in (("short", 1), ("medium", 1), ("large", 2)):
            row = await conn.fetchrow(q._LIVE_EVIDENCE_SQL, "A", datetime(2026, 1, 1, tzinfo=timezone.utc), band, .1)
            assert row["n"] == expected

    postgres(exercise)
