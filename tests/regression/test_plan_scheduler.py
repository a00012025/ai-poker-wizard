"""Weekly plan freshness, reserved seats and backlog scheduling."""

from datetime import datetime, timedelta, timezone
from unittest.mock import Mock

import pytest
from src.training.plan_scheduler import (
    FOCUS_RELAPSE_MIN_N,
    RELAPSE_MIN_N,
    classify_freshness,
    focus_cooldown_blocked,
    resolve_track,
    select_weekly_slate,
    track_ev_loss,
)

NOW = datetime(2026, 7, 29, 12, 0, tzinfo=timezone.utc)


def _row(row_id, **kw):
    return {
        "id": row_id, "kind": "drill", "source": "online", "track": "online",
        "spot_leaf": f"leaf_{row_id}", "total_ev_loss_bb": 1.0, "surfaced_count": 0,
        **kw,
    }


def _surfaced(row_id, weeks_ago=1, **kw):
    return _row(row_id, surfaced_count=1,
                last_surfaced_at=NOW - timedelta(weeks=weeks_ago), **kw)


@pytest.mark.parametrize("row,expected", [
    (_row(1), "fresh"),
    (_surfaced(1, new_evidence_n=RELAPSE_MIN_N - 1), "backlog"),
    (_surfaced(1, new_evidence_n=RELAPSE_MIN_N), "relapse"),
    (_surfaced(1, kind="review", new_evidence_n=99), "backlog"),
])
def test_freshness_relapse_requires_new_evidence_for_a_drill(row, expected):
    assert classify_freshness(row) == expected


@pytest.mark.parametrize("kind,track,n,reserved", [
    ("drill", "live", 4, 2),
    ("review", "online", 1, 1),
    ("drill", "live", 1, 1),
])
def test_slate_reserves_seats_even_against_larger_online_drills(kind, track, n, reserved):
    rows = [_row(i, total_ev_loss_bb=10 - i) for i in range(6)]
    rows.extend(_row(100 + i, track=track, kind=kind, total_ev_loss_bb=0.15)
                for i in range(n))
    picked = select_weekly_slate(rows)["picked"]
    assert len(picked) == 5
    assert sum(row["id"] >= 100 for row in picked) == reserved


@pytest.mark.parametrize("fresh,backlogs,expected", [
    (6, [], [1, 2, 3, 4, 5]),
    (4, [], [1, 2, 3, 4]),
    (0, [10, 11], [11]),
    (1, [10, 11, 12, 13, 14, 15], [1, 15]),
    (5, [10], [1, 2, 10, 3, 4]),
])
def test_one_track_rotates_oldest_without_padding(fresh, backlogs, expected):
    rows = [_row(i, total_ev_loss_bb=10 - i) for i in range(1, fresh + 1)]
    rows.extend(_surfaced(i, weeks_ago=i - 9, total_ev_loss_bb=32 - i) for i in backlogs)
    slate = select_weekly_slate(rows)
    assert [row["id"] for row in slate["picked"]] == expected
    assert slate["backlog_total"] == len(backlogs)


def test_stale_reviews_share_one_backlog_seat_per_track():
    rows = [_row(1), _row(2)]
    for i, track in enumerate(["online", "live"]):
        rows.extend(_surfaced(67 + i * 2 + j, kind="review", track=track, weeks_ago=j + 1)
                    for j in range(2))
    picked = select_weekly_slate(rows)["picked"]
    assert {row["id"] for row in picked if row["bucket"] == "backlog"} == {68, 70}


@pytest.mark.parametrize("origin,sources,expected", [
    ("manual", ["live", "live"], "live"),
    ("manual", ["online", "online"], "online"),
    ("online", ["live", "live", "online"], "live"),
    ("live", [], "live"),
])
def test_track_uses_ledger_majority_before_queue_origin(origin, sources, expected):
    mapping = {f"h{i}": src for i, src in enumerate(sources)}
    row = {"source": origin, "source_hands": [{"hand_id": k} for k in mapping or ["gone"]]}
    assert resolve_track(row, mapping) == expected


def test_mixed_queue_row_ranks_on_its_track_ev_only():
    row = {"total_ev_loss_bb": 7.2, "source_hands": [
        {"hand_id": hand, "street": "preflop", "decision_idx": 0, "ev_loss_bb": ev, "src": src}
        for hand, ev, src in [("o1", 4.0, "online"), ("o2", 3.0, "online"),
                              ("l1", 0.2, "live"), ("l1", 0.2, "manual")]
    ]}
    sources = {"o1": "online", "o2": "online", "l1": "live"}
    assert track_ev_loss(row, sources, "online") == 7.0
    assert track_ev_loss(row, sources, "live") == 0.2


@pytest.mark.parametrize("weeks,n,loss,blocked", [
    (1, 3, 0.0, True),
    (9, 4, 0.0, True),
    (4, FOCUS_RELAPSE_MIN_N - 1, 6.0, True),
    (4, FOCUS_RELAPSE_MIN_N, 6.0, False),
    (None, 0, None, False),
])
def test_focus_returns_only_after_cooldown_and_fresh_losses(weeks, n, loss, blocked):
    prescribed = NOW - timedelta(weeks=weeks) if weeks else None
    assert focus_cooldown_blocked(
        "river:SRP:OOP:vs_bet", prescribed_at=prescribed, now=NOW,
        post_n=n, post_per100=loss, global_per100=1.88,
    ) is blocked


@pytest.mark.parametrize("hands,score,passed", [(30, .90, True), (29, .99, False), (80, .89, False)])
def test_drill_completion_requires_both_targets(hands, score, passed):
    from src.training.drill_service import AttemptStats
    from src.training.plan_scheduler import drill_attempt_passed

    assert drill_attempt_passed({}, AttemptStats(total_hands=hands, gto_score=score)) is passed


@pytest.mark.integration
def test_telegram_uses_custom_drill_thresholds():
    from types import SimpleNamespace
    from src.training.drill_service import AttemptStats, DrillStats
    from src.telegram_bot.queue_views import _queue_drill_detail_payload

    item = dict(id=1, spot_leaf="BB_vsOpen_MP", drill_url="https://example.org",
                gtow_target_hands=80, gtow_target_score=.89)
    binding = SimpleNamespace(name="BB", created=False)
    for hands, score, passed in [(80, .89, True), (30, .9, False), (80, .88, False)]:
        attempt = AttemptStats(total_hands=hands, gto_score=score)
        html, _ = _queue_drill_detail_payload(item, binding, DrillStats(), attempt)
        assert ("✅" in html) is passed


# ── scorecard wiring ─────────────────────────────────────────────────────────
def _spot(key, avg_ev=0.05, n=40):
    return {"row": {"spot_leaf": key, "diagnosis_key": key,
                    "diagnosis_level": "parent", "representative_leaf": key,
                    "spot_category": "river", "avg_ev": avg_ev, "n": n,
                    "hero_cat": "SB", "villain_cat": "BB", "ip_oop": "OOP"},
            "url": "https://app.gtowizard.com/practice/trainer?a=1",
            "samples": []}


def test_cooled_focus_key_leaves_the_focus_but_stays_on_the_leak_board():
    """Hiding a treated spot from the ranking too would misreport where EV is
    actually going — only the focus slot is withheld."""
    from src.ledger.scorecard import compute_training_plan

    spots = [_spot("river:SRP:OOP:vs_bet", 1.0), _spot("flop:SRP:IP:vs_bet", 0.4)]
    plan = compute_training_plan(
        "2026-W31", [{"per100": 1.0, "n": 100}], spots, [], None, {},
        focus_k=1, focus_exclude={"river:SRP:OOP:vs_bet"})
    assert [f["diagnosis_key"] for f in plan["focus"]] == ["flop:SRP:IP:vs_bet"]
    assert "river:SRP:OOP:vs_bet" in [r["spot_leaf"] for r in plan["leaderboard"]]


def test_ordered_queue_deduplicates_legacy_focus_and_preserves_live_seats():
    from src.ledger.scorecard_render import ordered_queue

    queue = [_row(i, total_ev_loss_bb=10-i) for i in range(1, 6)]
    queue.append(_row(10, track="live", total_ev_loss_bb=0.2))
    focus = [dict(queue_id=91, source="live", spot_leaf="live-focus", n=1, per100=180),
             dict(queue_id=92, spot_leaf="leaf_1", n=30, per100=10, shrunk_per100=5)]
    rows = ordered_queue(dict(focus=focus, drill_queue=queue))
    assert [q["id"] for q in rows] == [1, 2, 3, 91, 10]
    assert sum(q["spot_leaf"] == "leaf_1" for q in rows) == 1


def test_weekly_ev_takes_priority_over_source_and_lifetime_loss():
    from src.ledger.scorecard_render import ordered_queue

    queue = [_row(1, total_ev_loss_bb=.4), _row(2, track="live", total_ev_loss_bb=2.1),
             _row(3, week_total_ev_loss_bb=1.2, total_ev_loss_bb=9.0)]
    assert [q["id"] for q in ordered_queue(dict(drill_queue=queue))] == [2, 3, 1]


@pytest.mark.parametrize("loss", [None, .01, .2])
def test_weekly_focus_reserves_one_live_seat_above_threshold(loss):
    from src.ledger.scorecard import weekly_focus_candidates

    online = [dict(row=dict(diagnosis_key=k, total_ev=v)) for k, v in [("a", 1), ("b", .8)]]
    live = [dict(row=dict(diagnosis_key="c", total_ev=loss))] if loss else []
    picked = weekly_focus_candidates(online, live)
    expected = [("live", "c"), ("online", "a")] if loss == .2 else [("online", "a"), ("online", "b")]
    assert [(p["source"], p["row"]["diagnosis_key"]) for p in picked] == expected


def test_weekly_payload_uses_current_totals_and_source_link():
    from src.ledger.scorecard_render import weekly_tg_payload

    item = _row(8, n_sources=4, total_ev_loss_bb=4.5, week_n_sources=1,
                week_total_ev_loss_bb=.7, week_analyze_url="https://example.org/week")
    live = _row(9, track="live", label="live spot", n_sources=1, total_ev_loss_bb=.2)
    payload = weekly_tg_payload("2026-W31", dict(per100=1., delta=0., drill_queue=[live, item]))
    buttons = [b for row in payload["buttons"] for b in row]
    assert any(b.get("callback_data") == "qdet:8:0:plan" and "1" in b["text"] for b in buttons)
    assert any(b.get("url") == item["week_analyze_url"] for b in buttons)
    assert "1 手" in payload["html"] and "0.7 bb" in payload["html"]
    assert "4.5 bb" not in payload["html"]


def test_backlog_remaining_counts_only_what_is_not_shown():
    from src.ledger.scorecard_render import backlog_remaining

    d = {"queue_backlog_total": 6,
         "drill_queue": [{"bucket": "backlog"}, {"bucket": "fresh"}]}
    assert backlog_remaining(d) == 5


@pytest.mark.integration
def test_relapse_counts_are_batched_and_keep_track_cutoff_and_duplicates(postgres):
    from src.training.plan_scheduler import annotate_rows

    async def exercise(conn):
        await conn.execute("""
            CREATE TEMP TABLE ledger_decisions (
                spot_leaf text, source text, played_at timestamptz, ev_loss_bb numeric,
                confidence real DEFAULT 1, excluded boolean DEFAULT false, discarded boolean DEFAULT false);
            INSERT INTO ledger_decisions VALUES
                ('leaf_1','online','2026-07-25',1), ('leaf_1','online','2026-07-22 12:00Z',1),
                ('leaf_1','live','2026-07-26',1), ('leaf_1','live','2026-07-27',1),
                ('leaf_1','online','2026-07-26',1);
            UPDATE ledger_decisions SET confidence=0.79 WHERE source='online' AND played_at='2026-07-26'
        """)
        db = Mock(wraps=conn)
        recent = _surfaced(1)
        rows = [recent, _surfaced(1, 2), _surfaced(1, source="live"), recent,
                _surfaced(2), _surfaced(1, kind="review")]
        assert [r["new_evidence_n"] for r in await annotate_rows(db, rows)] == [1, 2, 2, 1, 0, 0]
        assert db.fetch.call_count + db.fetchval.call_count == 1

    postgres(exercise)


@pytest.mark.integration
def test_focus_batch_uses_latest_cutoff_per_family_and_keeps_empty_keys_blocked(postgres):
    from src.training.plan_scheduler import focus_exclusions

    async def exercise(conn):
        await conn.execute("""
            CREATE TEMP TABLE ledger_hands AS
                SELECT i gtow_hand_id, CASE WHEN i = 11 THEN 'live' ELSE 'online' END source
                FROM generate_series(1, 14) i;
            CREATE TEMP TABLE ledger_decisions AS
                SELECT gtow_hand_id, 'parent'::text spot_parent,
                       CASE WHEN gtow_hand_id = 10 THEN 'rare' ELSE 'common' END spot_leaf,
                       'online'::text source, '2026-07-01 12:00Z'::timestamptz played_at,
                       0.05 ev_loss_bb, 1.0 confidence, false excluded, false discarded
                FROM ledger_hands;
            UPDATE ledger_decisions SET played_at=played_at - interval '1 day' WHERE gtow_hand_id=12;
            UPDATE ledger_decisions SET confidence=0.79 WHERE gtow_hand_id=13;
            UPDATE ledger_decisions SET excluded=true WHERE gtow_hand_id=14
        """)
        db = Mock(wraps=conn)
        cutoff = NOW - timedelta(weeks=4)
        history = [dict(diagnosis_key="parent", diagnosis_level="parent", prescribed_at=cutoff),
                   dict(spot_leaf="common", prescribed_at=cutoff),
                   dict(spot_leaf="missing", prescribed_at=cutoff)]
        history.append(dict(history[1], prescribed_at=cutoff - timedelta(weeks=1)))
        assert await focus_exclusions(db, history, NOW, 5) == {"common", "missing"}
        assert db.fetch.call_count + db.fetchrow.call_count == 1

    postgres(exercise)
