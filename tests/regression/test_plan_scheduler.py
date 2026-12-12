"""Weekly plan freshness, reserved seats and backlog scheduling."""

from datetime import datetime, timedelta, timezone
from unittest.mock import AsyncMock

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


def test_focus_history_is_not_truncated_before_the_90_day_window():
    """Cooldown history query must not cap rows before the 90-day window."""
    import asyncio

    from src.ledger.scorecard import focus_history

    conn = AsyncMock()
    conn.fetch.return_value = []
    asyncio.run(focus_history(conn))
    assert "LIMIT" not in conn.fetch.await_args.args[0].upper()


# ── GTOW pass predicate ──────────────────────────────────────────────────────
@pytest.mark.integration
def test_drill_completion_matches_telegram_at_both_thresholds():
    from types import SimpleNamespace

    from src.training.drill_service import AttemptStats, DrillStats
    from src.training.plan_scheduler import drill_attempt_passed

    from src.telegram_bot.queue_views import _queue_drill_detail_payload

    item = {"id": 1, "spot_leaf": "BB_vsOpen_MP", "drill_url": "https://example.org"}
    binding = SimpleNamespace(name="BB", created=False)
    for hands, score, passed in [(30, .90, True), (29, .99, False), (80, .89, False)]:
        attempt = AttemptStats(total_hands=hands, gto_score=score)
        html, _ = _queue_drill_detail_payload(item, binding, DrillStats(), attempt)
        assert drill_attempt_passed(item, attempt) is passed
        assert ("✅" in html) is passed
    item.update(gtow_target_hands=80, gtow_target_score=.89)
    attempt = AttemptStats(total_hands=80, gto_score=.89)
    html, _ = _queue_drill_detail_payload(item, binding, DrillStats(), attempt)
    assert drill_attempt_passed(item, attempt) and "✅" in html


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


def test_ordered_queue_ranks_the_merged_plan_by_current_ev_loss():
    """The one recommendation list is globally EV ordered after the scheduler
    has already protected two of five seats for selective live evidence."""
    from src.ledger.scorecard import ordered_queue, weekly_tg_payload

    d = {"per100": 1.0, "delta": 0.0, "weekly_series": [], "focus": [],
         "leaderboard": [], "readback": [], "honesty": {},
         "drill_queue": [
             {"id": 9, "kind": "drill", "track": "live", "label": "live spot",
              "spot_leaf": "l", "drill_url": "https://x/practice/trainer?a=1",
              "n_sources": 1, "total_ev_loss_bb": 0.2, "surfaced_count": 0},
             {"id": 8, "kind": "drill", "track": "online", "label": "online spot",
              "spot_leaf": "o", "drill_url": "https://x/practice/trainer?b=1",
              "n_sources": 4, "total_ev_loss_bb": 4.5,
              "week_n_sources": 1, "week_total_ev_loss_bb": 0.7,
              "week_analyze_url": "https://app.gtowizard.com/analyze?hand_id__in=h1",
              "surfaced_count": 0},
         ]}
    assert [q["id"] for q in ordered_queue(d)] == [8, 9]
    payload = weekly_tg_payload("2026-W31", d)
    flat = [b for row in payload["buttons"] for b in row]
    assert any(b.get("callback_data") == "qdet:8:0:plan" and "1" in b["text"]
                    for b in flat), "item 1 must be the online row"
    assert any(b.get("url", "").endswith("hand_id__in=h1") for b in flat)
    assert "1 手" in payload["html"]
    assert "EV 損失合計 0.7 bb" in payload["html"]
    assert "EV 損失合計 4.5 bb" not in payload["html"]


def test_ordered_queue_does_not_group_a_lower_ev_online_item_ahead_of_live():
    from src.ledger.scorecard import ordered_queue

    rows = [
        {"id": 1, "track": "online", "total_ev_loss_bb": 0.4},
        {"id": 2, "track": "live", "total_ev_loss_bb": 2.1},
        {"id": 3, "track": "online", "week_total_ev_loss_bb": 1.2,
         "total_ev_loss_bb": 9.0},
    ]
    assert [q["id"] for q in ordered_queue({"drill_queue": rows})] == [2, 3, 1]


def test_ordered_queue_merges_legacy_focus_without_duplicate_spots():
    from src.ledger.scorecard import ordered_queue

    data = {
        "focus": [
            {"queue_id": 91, "source": "live", "spot_leaf": "live-focus",
             "spot_category": "turn", "desc": "live focus", "n": 1,
             "per100": 180.0, "shrunk_per100": 180.0, "samples": []},
            {"queue_id": 92, "source": "online", "spot_leaf": "same-spot",
             "spot_category": "flop", "desc": "duplicate", "n": 30,
             "per100": 10.0, "shrunk_per100": 5.0, "samples": []},
        ],
        "drill_queue": [
            {"id": 7, "kind": "drill", "track": "online",
             "spot_leaf": "same-spot", "total_ev_loss_bb": 2.0},
        ],
    }
    rows = ordered_queue(data)
    assert [q["id"] for q in rows] == [7, 91]
    assert [q["spot_leaf"] for q in rows].count("same-spot") == 1


def test_merged_recommendations_keep_two_live_seats_before_global_ev_display():
    from src.ledger.scorecard import ordered_queue

    online = [{"id": i, "track": "online", "spot_leaf": f"o{i}",
               "total_ev_loss_bb": float(10 - i)} for i in range(1, 6)]
    live = [{"id": 10 + i, "track": "live", "spot_leaf": f"l{i}",
             "total_ev_loss_bb": 0.2 - i * 0.01} for i in range(2)]
    rows = ordered_queue({"drill_queue": online + live})
    assert len(rows) == 5
    assert sum(q["track"] == "live" for q in rows) == 2
    assert [q["id"] for q in rows[:3]] == [1, 2, 3]


def test_weekly_focus_reserves_one_live_seat_without_mixing_sources():
    from src.ledger.scorecard import weekly_focus_candidates

    online = [{"row": {"diagnosis_key": "online-1", "total_ev": 1.0}},
              {"row": {"diagnosis_key": "online-2", "total_ev": 0.8}}]
    live = [{"row": {"diagnosis_key": "live-1", "total_ev": 0.2}}]
    picked = weekly_focus_candidates(online, live)
    assert [item["row"]["diagnosis_key"] for item in picked] == ["live-1", "online-1"]
    assert [item["source"] for item in picked] == ["live", "online"]
    assert [item["row"]["diagnosis_key"]
               for item in weekly_focus_candidates(online, [])] == ["online-1", "online-2"]
    assert [item["row"]["diagnosis_key"]
               for item in weekly_focus_candidates(
                   online, [{"row": {"diagnosis_key": "noise",
                                      "total_ev": 0.01}}])] == ["online-1", "online-2"]


@pytest.mark.integration
def test_weekly_slate_excludes_reviews_from_before_this_week(monkeypatch):
    import asyncio
    from datetime import datetime, timezone

    from src.training import plan_scheduler
    from src.ledger.scorecard import fetch_drill_queue

    rows = [
        {"id": 1, "kind": "drill", "spot_leaf": "fresh-line",
         "spot_category": "turn", "source": "online", "surfaced_count": 0,
         "total_ev_loss_bb": 2.0, "source_hands": []},
        {"id": 2, "kind": "review", "spot_leaf": "old-line",
         "spot_category": "river", "source": "online", "surfaced_count": 0,
         "total_ev_loss_bb": 9.0, "ref_hand_id": "old-hand", "source_hands": []},
    ]

    class Conn:
        async def fetch(self, sql, *_args):
            if "FROM ledger_decisions" in sql:
                return [{"hand_id": "fresh-hand", "street": "turn",
                         "decision_idx": 1, "ev_loss_bb": 0.6}]
            return rows

        async def fetchval(self, sql, *_args):
            return 0 if "FROM ledger_hands" in sql else 2

    monkeypatch.setattr(plan_scheduler, "annotate_rows", AsyncMock(
        return_value=[dict(row, track="online", new_evidence_n=0) for row in rows]))
    result = asyncio.run(fetch_drill_queue(
        Conn(), since=datetime(2026, 8, 3, tzinfo=timezone.utc)))
    assert [row["id"] for row in result["picked"]] == [1]
    assert result["picked"][0]["week_n_sources"] == 1
    assert result["picked"][0]["week_total_ev_loss_bb"] == 0.6
    from urllib.parse import unquote
    analyze_url = unquote(result["picked"][0]["week_analyze_url"])
    assert '"hand_id__in":["fresh-hand"]' in analyze_url


def test_backlog_remaining_counts_only_what_is_not_shown():
    from src.ledger.scorecard import backlog_remaining

    d = {"queue_backlog_total": 6,
         "drill_queue": [{"bucket": "backlog"}, {"bucket": "fresh"}]}
    assert backlog_remaining(d) == 5
