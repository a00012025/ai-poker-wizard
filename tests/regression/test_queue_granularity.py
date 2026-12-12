import asyncio
from unittest.mock import AsyncMock, Mock

import pytest

from src.training import queue_audit as audit, queue_sources
from src.training.queue_audit import partition_queue_sources


def _decision(seat, scope="short"):
    return dict(gtow_hand_id=seat, street="preflop", decision_idx=0,
                spot_leaf=f"BB_vsRaiseCall_v{seat}_OOP", spot_category="vsRaiseCall",
                position="BB", hero_cat="BB", villain_cat=seat, ip_oop="OOP", eff_stack=scope)


def _source(seat, loss=0.5):
    return dict(hand_id=seat, street="preflop", decision_idx=0, ev_loss_bb=loss,
                src="online", taken_code="F", best_code="R")


def test_vs_raise_call_leaf_keeps_opener_category():
    from src.ledger.spot_taxonomy import _preflop_spot_base

    ep = _preflop_spot_base("BB", [("UTG", "R2"), ("HJ", "C")], 8)
    mp = _preflop_spot_base("BB", [("HJ", "R2"), ("CO", "C")], 8)

    assert ep["leaf"] == "BB_vsRaiseCall_vEP_OOP"
    assert mp["leaf"] == "BB_vsRaiseCall_vMP_OOP"
    assert ep["parent"] == mp["parent"] == "BB_vsRaiseCall"


def test_restricted_drill_only_keeps_sources_from_its_stack_band():
    from src.training.queue_sources import source_entries_for_depth_scope

    entries = [
        {"hand_id": "short-1", "eff_stack": "short", "ev_loss_bb": 2.0},
        {"hand_id": "medium-1", "eff_stack": "medium", "ev_loss_bb": 4.0},
        {"hand_id": "short-2", "eff_stack": "short", "ev_loss_bb": 1.5},
    ]

    scoped = source_entries_for_depth_scope(entries, "short")
    assert [entry["hand_id"] for entry in scoped] == ["short-1", "short-2"]
    assert source_entries_for_depth_scope(entries, "all") == entries


@pytest.mark.integration
@pytest.mark.parametrize("error", ["spot_leaf", "depth_scope"])
def test_enqueue_rejects_unrelated_evidence(error):
    from src.training.queue_feed import enqueue_one
    from src.training.queue_solver import queue_drill_url_from_sources

    bad = _decision("MP") if error == "spot_leaf" else dict(_decision("EP", "medium"), gtow_hand_id="MP")
    conn = AsyncMock()
    conn.fetch.return_value = [_decision("EP"), bad]
    entries = [_source("EP"), _source("MP")]
    item = dict(spot_leaf="BB_vsRaiseCall_vEP_OOP", spot_category="vsRaiseCall",
                depth_scope="short", source_hands=entries)
    with pytest.raises(queue_sources.QueueGranularityError, match=error):
        asyncio.run(enqueue_one(conn, item))
    conn.execute.assert_not_awaited()
    if error == "depth_scope":
        with pytest.raises(queue_sources.QueueGranularityError, match="short"):
            asyncio.run(queue_drill_url_from_sources(conn, entries, queue_sources.depths_for_scope("short")))


@pytest.mark.integration
def test_session_review_grouped_drill_explicitly_uses_all_depths(monkeypatch):
    from src.training import queue_feed
    from src.ledger import session_review
    from src.training.trainer_url import MTT_DEPTHS

    conn = AsyncMock()
    conn.fetch.return_value = [dict(_decision("EP"), hero_pos="BB", prescription_scope="all",
                                    n=2, total_ev=1.0, avg_ev=0.5, source_hands=[_source("EP")])]
    builder = AsyncMock(return_value="https://app.gtowizard.com/practice/trainer?depth_list=10.125")
    monkeypatch.setattr(queue_feed, "queue_drill_url_from_sources", builder)
    asyncio.run(session_review._spot_items(conn, 7, user_id=7))
    assert builder.await_args.kwargs == dict(depths=list(MTT_DEPTHS), solver_user_id=7)


def test_queue_audit_splits_exact_custom_spots_by_stack_band():
    leaf = "flop:SRP:LPvBB:IP:vs_check"
    pairs = [(_source(band), dict(spot_leaf=leaf, spot_category="flop", eff_stack=band))
             for band in ("short", "medium")]
    groups, rejected = partition_queue_sources({"depth_scope": "all"}, pairs)
    assert sorted(groups) == [(leaf, "medium"), (leaf, "short")]
    assert not rejected


@pytest.mark.parametrize("origin,source,count,loss,expected", [
    ("auto", "online", 1, 0.9, False), ("auto", "online", 3, 1, True),
    ("auto", "live", 1, 1.2, True), ("manual", "online", 1, 0.1, True),
])
def test_queue_audit_reapplies_promotion_rules(origin, source, count, loss, expected):
    pairs = [(dict(_source(str(i), loss), src=source), {}) for i in range(count)]
    group = {"origins": {1}, "pairs": pairs}
    assert audit.repair_group_is_admissible(group, {1: {"added_by": origin}}) is expected


@pytest.mark.integration
def test_queue_audit_retires_underqualified_split_and_preserves_history(monkeypatch):
    evidence = [_source("EP"), _source("MP", 0.4), _source("LP", 4)]
    row = dict(id=7, status="prescribed", added_by="auto", depth_scope="short",
               spot_leaf="BB_vsRaiseCall_OOP", spot_category="vsRaiseCall", source_hands=evidence)
    ledger = [_decision("EP"), _decision("MP"), _decision("LP", "medium")]
    tx = AsyncMock()
    conn = Mock(transaction=Mock(return_value=tx), execute=AsyncMock(), fetchval=AsyncMock(),
                fetch=AsyncMock(side_effect=[[row], ledger, [row]]))
    monkeypatch.setattr(audit, "scoped_drill_url", AsyncMock(return_value="https://trainer"))
    result = asyncio.run(audit.audit_and_repair(conn))
    assert not result["unresolved"] and result["rows_retired"] == 1
    assert result["out_of_scope_sources_removed"] == 1
    first = conn.execute.await_args.args
    second = conn.fetchval.await_args.args
    assert first[1:3] == (7, "BB_vsRaiseCall_vEP_OOP")
    assert second[1] == "BB_vsRaiseCall_vMP_OOP"
    assert first[9] == second[5] == "cleared"
    assert first[11] == second[14] and first[11] is not None
    assert first[12] == second[22] == "scope_dedupe"
    tx.rollback.assert_awaited_once()


def test_queue_audit_migrates_legacy_numeric_depths_without_losing_sources():

    leaf = 'EP_RFI'
    for old_scope, depth, new_scope in [('medium', 25.125, 'short'),
                                         ('medium', 60.125, 'large')]:
        entry = {'hand_id': str(depth), 'ev_loss_bb': 1.0}
        decision = {'spot_leaf': leaf, 'spot_category': 'RFI',
                    'eff_stack': old_scope, 'solver_depth_bb': depth}
        groups, rejected = partition_queue_sources(
            {'depth_scope': old_scope}, [(entry, decision)])
        assert list(groups) == [(leaf, new_scope)]
        assert groups[(leaf, new_scope)] == [(entry, decision)]
        assert rejected == []


def test_queue_audit_accepts_new_scope_and_rejects_actual_unrelated_scope():

    leaf = 'EP_RFI'
    migrated = ({'hand_id': '25'}, {'spot_leaf': leaf, 'spot_category': 'RFI',
                'eff_stack': 'medium', 'solver_depth_bb': 25.125})
    unrelated = ({'hand_id': '100'}, {'spot_leaf': leaf, 'spot_category': 'RFI',
                 'eff_stack': 'large', 'solver_depth_bb': 100.125})
    groups, rejected = partition_queue_sources({'depth_scope': 'short'},
                                               [migrated, unrelated])
    assert groups == {(leaf, 'short'): [migrated]}
    assert rejected == [unrelated[0]]


@pytest.mark.parametrize("runtime", [False, True])
@pytest.mark.integration
def test_queue_urls_reject_mixed_action_lines_before_solver(monkeypatch, runtime):
    from src.training import queue_solver as queue

    conn = AsyncMock()
    conn.fetch.return_value = [dict(gtow_hand_id=hand, street="preflop", decision_idx=0,
                                    spot_leaf=f"BB_vsOpen_{pos}")
                               for hand, pos in [("h1", "EP"), ("h2", "MP")]]
    entries = [{"hand_id": hand, "street": "preflop", "decision_idx": 0}
               for hand in ("h1", "h2")]
    solver = Mock(return_value="https://example.com")
    monkeypatch.setattr(queue, "queue_drill_url_for_decisions", solver)
    build = queue.queue_drill_urls_from_sources if runtime else queue.queue_drill_url_from_sources
    with pytest.raises(queue_sources.QueueGranularityError, match="spot_leaf"):
        asyncio.run(build(conn, entries))
    solver.assert_not_called()


@pytest.mark.integration
def test_audit_reads_once_without_shifting_a_missing_decision_to_another_hand():
    from src.training.queue_sources import resolve_queue_rows

    conn = AsyncMock()
    conn.fetch.return_value = [
        dict(gtow_hand_id="b", street="turn", decision_idx=i, ev_loss_bb=loss,
             taken_code="C", best_code="F", hand_source="live")
        for i, loss in enumerate([1.2, 0.3])
    ]
    missing = dict(hand_id="a", street="turn", decision_idx=0)
    older = dict(hand_id="b", street="turn", ev_loss_bb=0.3)
    first = dict(hand_id="b", street="turn", decision_idx=0)
    rows = [{"source_hands": [missing, older]}, {"source_hands": [first, older]}]
    pairs, other = asyncio.run(resolve_queue_rows(conn, rows))
    assert pairs[0] == (missing, None)
    assert pairs[1][1]["decision_idx"] == 1
    assert [e["decision_idx"] for e, _ in other] == [0, 1]
    assert pairs[1][0]["src"] == "live"
    conn.fetch.assert_awaited_once()


@pytest.mark.integration
@pytest.mark.parametrize("concurrent_edit", [False, True])
def test_audit_reuses_shortcuts_before_transaction_and_rejects_stale_rows(monkeypatch, concurrent_edit):
    from urllib.parse import parse_qs, urlsplit
    from src.gtow import api
    from tests.regression.test_drill_hand_selector import _solution

    rows = [dict(id=i, status="cleared", spot_leaf="CO_RFI", depth_scope="short",
                 source_hands=[dict(hand_id=str(i), street="preflop")]) for i in range(2)]
    ledger = [dict(gtow_hand_id=str(i), street="preflop", decision_idx=0, spot_leaf="CO_RFI",
                   position="CO", hero_hand=cards, spot_category="RFI", eff_stack="short")
              for i, cards in enumerate(("7h2d", "8h3d"))]
    tx = AsyncMock()
    snapshot = [dict(rows[0], status="pending"), rows[1]] if concurrent_edit else rows
    conn = Mock(transaction=Mock(return_value=tx), execute=AsyncMock(),
                fetch=AsyncMock(side_effect=[rows, ledger, snapshot]))
    calls = []

    def solution(**params):
        calls.append((tx.start.await_count, params["depth"]))
        return _solution({"AA": 1.0}, hero_position="CO")

    monkeypatch.setattr(api, "get_spot_solution", solution)
    summary = asyncio.run(audit.audit_and_repair(conn, fix=True))
    assert calls and all(started == 0 for started, _ in calls)
    assert len(calls) == len(set(calls)) == len(queue_sources.depths_for_scope("short"))
    if concurrent_edit:
        assert summary["unresolved"] and not summary["committed"]
        conn.execute.assert_not_awaited()
        tx.rollback.assert_awaited_once()
    else:
        assert summary["committed"] and summary["rows_updated"] == 2
        ranges = [parse_qs(urlsplit(call.args[5]).query)["fh_groups"][0].split(",")
                  for call in conn.execute.await_args_list]
        assert "72o" in ranges[0] and "83o" not in ranges[0]
        assert "83o" in ranges[1] and "72o" not in ranges[1]
