"""Training bands use source depths without changing historical diagnostics."""
from src.training import queue_sources
import pytest
import asyncio


def test_source_numeric_depth_overrides_historical_band():
    from src.training.queue_sources import training_scope_for_decision
    assert training_scope_for_decision({"solver_depth_bb": 25.125, "eff_stack": "medium"}) == "short"
    assert training_scope_for_decision({"played_depth_bb": 50, "eff_stack": "large"}) == "medium"
    assert training_scope_for_decision({"played_depth_bb": 60, "eff_stack": "medium"}) == "large"
    assert training_scope_for_decision({"effective_bb": 25.125, "eff_stack": "short"}) == "medium"
    assert training_scope_for_decision({"_hand": {"effective_bb": 80}}) == "large"


def test_source_scope_filter_uses_numeric_training_depth():
    from src.training.queue_sources import source_entries_for_depth_scope
    entries = [{"solver_depth_bb": 25.125, "eff_stack": "medium"},
                   {"solver_depth_bb": 50.125, "eff_stack": "large"},
                   {"solver_depth_bb": 60.125, "eff_stack": "medium"}]
    assert source_entries_for_depth_scope(entries, "short") == entries[:1]
    assert source_entries_for_depth_scope(entries, "medium") == entries[1:2]
    assert source_entries_for_depth_scope(entries, "large") == entries[2:]


def test_mixed_depth_sources_stay_together():
    assert queue_sources.training_scope([{"solver_depth_bb": 25.125}, {"solver_depth_bb": 60.125}]) == "all"


@pytest.mark.integration
def test_refresh_reclassifies_old_medium_25bb_before_rebuild(monkeypatch):
    from src.training import queue_feed as q
    from unittest.mock import AsyncMock
    conn = AsyncMock()
    rows = [dict(id=i, spot_leaf="BTN_RFI", status="prescribed", depth_scope="medium",
                 drill_url="old", source_hands=[dict(hand_id=h, street="preflop")])
            for i, h in enumerate(("a", "b"))]
    conn.fetch.side_effect = [rows, [dict(gtow_hand_id=h, street="preflop", decision_idx=0,
                                        solver_depth_bb=25.125) for h in ("b", "a")]]
    rebuild = AsyncMock(return_value=None)
    monkeypatch.setattr(q, "scoped_drill_url", rebuild)
    asyncio.run(q.refresh_trainer_links(conn))
    assert conn.fetch.await_count == 2
    assert [(call.args[0][0]["gtow_hand_id"], call.kwargs["depths"])
            for call in rebuild.await_args_list] == [(h, [10, 12, 14, 17, 20, 25]) for h in ("a", "b")]


@pytest.mark.integration
def test_enqueue_moves_old_25bb_medium_before_adding_30bb_medium(monkeypatch):
    from src.training import queue_feed as q
    from unittest.mock import AsyncMock, MagicMock
    old = dict(hand_id="old", street="preflop", decision_idx=0, ev_loss_bb=1)
    new = dict(old, hand_id="new")
    conn = MagicMock()
    conn.fetch = AsyncMock(side_effect=lambda sql, ids: [
        dict(gtow_hand_id=h, street="preflop", decision_idx=0, spot_leaf="BTN_RFI",
             spot_category="RFI", solver_depth_bb=25.125 if h == "old" else 30.125) for h in ids])
    pending = dict(id=1, depth_scope="medium", spot_leaf="BTN_RFI", source_hands=[old], status="pending")
    conn.fetchrow = AsyncMock(side_effect=[pending, None, None])
    conn.execute = AsyncMock()
    monkeypatch.setattr(q, "queue_drill_url_from_sources", AsyncMock(return_value="trainer"))
    result = asyncio.run(q.enqueue_one(conn, dict(spot_leaf="BTN_RFI", spot_category="RFI",
                                                  depth_scope="medium", source_hands=[new])))
    assert result == "inserted"
    move, insert = conn.execute.await_args_list
    assert move.args[1:3] == (1, "short")
    assert insert.args[-1] == "medium"


@pytest.mark.integration
def test_reclassification_collision_preserves_both_sources_in_all_parent(monkeypatch):
    from src.training import queue_feed as q
    from unittest.mock import AsyncMock, MagicMock
    first, second = [dict(hand_id=h, street="preflop", decision_idx=0, ev_loss_bb=n)
                     for n, h in enumerate(("25", "60"), 1)]
    conn = MagicMock()
    conn.fetchrow = AsyncMock(side_effect=[dict(id=2, source_hands=[second]), None])
    conn.execute = AsyncMock()
    rebuild = AsyncMock(return_value="all-url")
    monkeypatch.setattr(q, "queue_training_scope_from_sources", AsyncMock(return_value="all"))
    monkeypatch.setattr(q, "queue_drill_url_from_sources", rebuild)
    asyncio.run(q._reclassify_open_drill(conn, dict(id=1, spot_leaf="BTN_RFI", source_hands=[first]), "short"))
    rebuild.assert_awaited_once_with(conn, [second, first], depths=queue_sources.depths_for_scope("all"))
    retire, update = conn.execute.await_args_list
    assert retire.args[1:] == (1,)
    assert update.args[1:4] == (2, "all", "all-url")
    assert update.args[-2:] == (2, 3.0)
