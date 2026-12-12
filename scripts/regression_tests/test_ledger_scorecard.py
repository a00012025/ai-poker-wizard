"""Session windows, online loss metrics and weekly training recommendations."""

import asyncio
import json
from unittest.mock import AsyncMock, MagicMock

import pytest

from src import coach_data_tools


def test_session_concurrency_sliding_window_matches_naive_semantics():
    from datetime import datetime, timedelta, timezone

    from ledger_sessions import WINDOW, _max_concurrent_tables

    t0 = datetime(2026, 6, 1, 12, 0, tzinfo=timezone.utc)
    hands = [
        {"played_at": t0 + timedelta(minutes=0), "tournament_id": "A"},
        {"played_at": t0 + timedelta(minutes=4), "tournament_id": "B"},
        {"played_at": t0 + timedelta(minutes=8), "tournament_id": "A"},
        {"played_at": t0 + timedelta(minutes=16), "tournament_id": "C"},
        {"played_at": t0 + timedelta(minutes=35), "tournament_id": "D"},
        {"played_at": t0 + timedelta(minutes=36), "tournament_id": None},
    ]
    expected = 1
    for h in hands:
        cc = {g["tournament_id"] for g in hands
              if g["tournament_id"] and abs((g["played_at"] - h["played_at"]).total_seconds())
              <= WINDOW.total_seconds()}
        expected = max(expected, len(cc) or 1)
    assert _max_concurrent_tables(hands) == expected


def test_session_clustering():
    from datetime import datetime, timedelta, timezone

    from ledger_sessions import cluster_sessions
    t0 = datetime(2026, 6, 1, 12, 0, tzinfo=timezone.utc)
    mk = lambda i, mins, t: {"gtow_hand_id": f"h{i}",
                             "played_at": t0 + timedelta(minutes=mins),
                             "tournament_id": t}
    hands = [mk(1, 0, "A"), mk(2, 5, "B"), mk(3, 10, "A"),   # session 1: A+B overlap
             mk(4, 200, "C"), mk(5, 210, "C")]               # gap 190min -> session 2
    ss = cluster_sessions(hands)
    assert len(ss) == 2
    assert ss[0]["hands_count"] == 3
    assert ss[0]["max_concurrent_tables"] == 2
    assert sorted(ss[0]["tournaments"]) == ["A", "B"]
    assert ss[1]["max_concurrent_tables"] == 1


@pytest.mark.integration
def test_training_plan_keeps_week_and_queue_identity():
    from scorecard import compute_training_plan, render_html, weekly_tg_payload

    row = {"spot_leaf": "MP_vs3bet_IP", "spot_category": "vs3bet", "avg_ev": 0.135,
           "n": 67, "hero_cat": "MP", "villain_cat": "SB", "ip_oop": "IP", "hero_pos": "HJ"}
    url = "https://app.gtowizard.com/practice/trainer?fh_actions=vs3bet"
    spot = {"row": row, "url": url, "samples": [], "fragile": True}
    weekly = [{"week": "2026-W27", "n": 100, "per100": 2.5, "total_bb": 2.5},
              {"week": "2026-W28", "n": 120, "per100": 2.0, "total_bb": 2.4}]
    plan = compute_training_plan("2026-W28", weekly, [spot], [], None, {})
    assert plan["delta"] == -0.50
    assert plan["focus"][0]["spot_leaf"] == row["spot_leaf"]
    assert plan["focus"][0]["drill_url"] == url
    html = render_html(plan)
    assert "13.50 bb/100" in html and "<script src" not in html

    plan["focus"][0]["queue_id"] = 91
    plan["drill_queue"] = [dict(row, id=1, drill_url=url, n_sources=2, total_ev_loss_bb=2.4)]
    payload = weekly_tg_payload("2026-W28", plan)
    callbacks = {b.get("callback_data") for buttons in payload["buttons"] for b in buttons}
    assert {"qdet:1:0:plan", "qsrc:1"} <= callbacks
    assert not {"qdet:91:0:plan", "qsrc:91"} & callbacks
    assert "120 手" in payload["html"] and "100 手" in payload["html"]
    assert "http" not in payload["html"]

    # A live prescription cannot make last week's online volume current.
    empty = compute_training_plan("2026-W29", weekly, [dict(spot, source="live")], [], None, {})
    assert not empty["has_current_week_data"]
    assert (empty["hands"], empty["previous_hands"]) == (0, 120)


@pytest.mark.parametrize("n,loss", [(0, None), (12, 13.5)])
def test_readback_uses_only_post_prescription_decisions(n, loss):
    from scorecard import prev_focus_readback

    key = "MP_vs3bet_IP"
    result, = prev_focus_readback([{"spot_leaf": key, "per100": 20.0}],
                                  {key: {"n": n, "per100": loss}})
    assert (result["spot_leaf"], result["n"], result["current_per100"]) == (key, n, loss)


@pytest.mark.integration
def test_weekly_focus_only_binds_drills_admitted_by_queue_gates():
    from scorecard import bind_focus_queue_items

    focus = [{"spot_leaf": leaf, "source": source, "drill_url": "https://example/drill"}
             for leaf, source in [("admitted", "online"), ("noise", "live"), ("small", "online")]]
    conn = AsyncMock()
    conn.fetchrow.side_effect = [{"id": 91}, None, None]
    assert asyncio.run(bind_focus_queue_items(conn, focus)) == [91]
    assert [r.get("queue_id") for r in focus] == [91, None, None]
    assert [c.args[1:] for c in conn.fetchrow.await_args_list] == [
        (r["spot_leaf"], "all") for r in focus]
    assert "status IN ('pending','prescribed')" in conn.fetchrow.await_args.args[0]
    conn.execute.assert_not_awaited()


@pytest.mark.integration
def test_scorecard_html_analyze_links_filter_exact_hand_ids():
    """Regression: date-range links opened an empty GTOW Analyze table.
    Weekly HTML must use the same exact hand_id__in filter as the queue source
    submenu for both focus samples and the expensive-hand list."""
    from urllib.parse import parse_qs, urlsplit

    from scorecard import exact_analyze_url, render_html

    url = exact_analyze_url(["hand-focus-1", "hand-focus-2"])
    query = parse_qs(urlsplit(url).query)
    assert json.loads(query["filters"][0]) == {
        "hand_id__in": ["hand-focus-1", "hand-focus-2"],
    }
    assert query["preselectGamemode"] == ["TOURNAMENT"]
    html = render_html({
        "window": "2026-W32", "weekly_series": [], "per100": 1.0,
        "n": 2, "hands": 2, "delta": 0.0, "leaderboard": [],
        "readback": [], "focus": [], "honesty": {},
        "top_hands": [{"gtow_hand_id": "hand-top-1", "hero_hand": "Kh2c",
                       "position": "BB", "boards": "Qc9c7c6cAc",
                       "total_ev_loss_bb": 3.1}],
    })
    assert "hand_id__in" in html
    assert "hand-top-1" in html
    assert "在 Hand Analyzer 看這手" in html
    assert "played_at__range" not in html


def test_action_bias_only_surfaces_a_robust_dominant_direction():
    """A direction is a sparse EV-backed coaching label, never filler text."""
    from action_bias import classify_action_bias, dominant_action_bias

    assert classify_action_bias("F", "C") == "overfold"
    assert classify_action_bias("F", "RAI") == "overfold"
    assert classify_action_bias("C", "F") == "overcall"
    assert classify_action_bias("R8", "C") == "overraise"
    assert classify_action_bias("C", "R12") == "too_passive"
    assert classify_action_bias("X", "R3.2") == "too_passive"
    assert classify_action_bias("R5", "R12") is None  # sizing is not guessed

    mp = ([{"taken_code": "F", "best_code": "C", "ev_loss_bb": 1.0}] * 9
          + [{"taken_code": "F", "best_code": "RAI", "ev_loss_bb": 3.69}]
          + [{"taken_code": "RAI", "best_code": "C", "ev_loss_bb": 2.45}])
    bias = dominant_action_bias(mp)
    assert bias["direction"] == "overfold"
    assert bias["label"] == "棄牌過多"
    assert bias["n"] == 10
    assert round(bias["ev_loss_bb"], 2) == 12.69
    assert round(bias["share"], 3) == 0.838

    # A 50/50 split and a one-hand outlier produce no user-visible label.
    mixed = ([{"taken_code": "F", "best_code": "C", "ev_loss_bb": 1.0}] * 5
             + [{"taken_code": "C", "best_code": "F", "ev_loss_bb": 1.0}] * 5)
    assert dominant_action_bias(mixed) is None
    outlier = ([{"taken_code": "F", "best_code": "C", "ev_loss_bb": 0.2}] * 4
               + [{"taken_code": "F", "best_code": "C", "ev_loss_bb": 9.0}]
               + [{"taken_code": "C", "best_code": "F", "ev_loss_bb": 0.2}])
    assert dominant_action_bias(outlier) is None


@pytest.mark.integration
def test_scorecard_bias_label_is_compact_and_omitted_when_absent():
    from scorecard import compute_training_plan, render_html, weekly_tg_html

    row = {"spot_leaf": "MP_vs3bet_IP", "spot_category": "vs3bet",
           "diagnosis_key": "MP_vs3bet", "diagnosis_level": "parent",
           "representative_leaf": "MP_vs3bet_IP", "avg_ev": 0.1499,
           "shrunk_avg_ev": 0.12, "n": 101, "hero_cat": "MP",
           "villain_cat": "SB", "ip_oop": "IP", "hero_pos": "HJ",
           "action_bias": {"direction": "overfold", "label": "棄牌過多",
                           "n": 10, "ev_loss_bb": 12.69, "share": 0.838}}
    spot = {"row": row, "url": "https://app.gtowizard.com/practice/trainer?a=1",
            "samples": [], "restrict": None, "fragile": False}
    honesty = {"excluded_n": 0, "discarded_n": 0, "chipev_share": 1.0,
               "total": 101, "depth_snap_n": 0, "low_confidence_n": 0}
    data = compute_training_plan("2026-W29", [], [spot], [], None, honesty)
    assert data["focus"][0]["action_bias"]["label"] == "棄牌過多"
    data["drill_queue"] = [{
        "id": 1, "kind": "drill", "track": "online",
        "spot_leaf": row["spot_leaf"], "spot_category": row["spot_category"],
        "label": "Hero HJ 對 SB、處於 IP，被 3bet",
        "n_sources": 10, "total_ev_loss_bb": 12.69,
        "bias_direction": "overfold", "bias_n": 10,
        "bias_ev_loss_bb": 12.69,
    }]
    msg = weekly_tg_html("2026-W29", data)
    html = render_html(data)
    for report in (msg, html):
        assert all(value in report for value in ("棄牌過多", "10 手", "12.69"))
        assert "方向混合" not in report

    no_bias = dict(row)
    no_bias.pop("action_bias")
    quiet = compute_training_plan("2026-W29", [], [{**spot, "row": no_bias}], [], None, honesty)
    quiet["drill_queue"] = []
    quiet_rendered = weekly_tg_html("2026-W29", quiet) + render_html(quiet)
    assert "明顯傾向" not in quiet_rendered and "方向混合" not in quiet_rendered


def test_weekly_scorecard_progress_is_sample_aware_without_one_week_verdicts():
    """Readback hides noise below 10 decisions, then gives an early direction
    without claiming the spot is learned (§14)."""
    from scorecard import weekly_tg_html

    base = {"per100": 0.95, "delta": -1.36, "focus": [], "leaderboard": [],
            "drill_queue": [],
            "honesty": {"discarded_n": 10, "chipev_share": 1.0}}
    msg = weekly_tg_html("2026-W29", {**base, "readback": [
        {"spot_leaf": "river:SRP:SBvBB:OOP:[b-c]:vs_bet",
         "label": "SRP 河牌 OOP 面對下注", "prescribed_per100": 101.4,
         "current_per100": 0.0, "n": 10, "note": "unused"},
        {"spot_leaf": "turn:3bet:LPvEP:IP:[b-c]:vs_bet",
         "label": "3bet 底池轉牌 IP 面對下注", "prescribed_per100": 38.7,
         "current_per100": None, "n": 0, "note": "unused"},
    ]})
    assert "1.36 bb/100" in msg and "0.0 bb/100" in msg
    assert "10 次" in msg and "38.7" not in msg
    assert "初步" in msg and "更多實戰樣本" in msg
    assert "有進步" not in msg and "還在漏" not in msg


def test_build_drill_url_pins_position():
    """Precise drill URL pins fh_hero/fh_opponent/fh_rel_positions/fh_actions
    (params verified live 2026-07-09; see skill gtow-trainer-drill)."""
    from gtow_trainer_url import build_drill_url
    # preflop vsOpen: exact hero + opener category positions
    u = build_drill_url("vsOpen", "preflop", 20, ["BTN"], opponent_positions=["UTG", "UTG+1"])
    assert "fh_actions=vsSRP" in u
    assert "fh_hero=BTN" in u
    assert "fh_opponent=UTG%2CUTG%2B1" in u
    assert "fh_start_spot=preflop" in u
    squeeze = build_drill_url("vsRaiseCall", "preflop", 20, ["BB"])
    assert "fh_actions=possibleSqueeze" in squeeze


@pytest.mark.parametrize("category,street", [
    ("flop", "flop"), ("vsCold4bet", "preflop"), ("bogus", "preflop"),
])
def test_no_approximate_shortcut_for_unsupported_drills(category, street):
    from gtow_trainer_url import SpotNotSupportedError, build_drill_url
    with pytest.raises(SpotNotSupportedError):
        build_drill_url(category, street, 30, ["BB"], opponent_positions=["SB"],
                        rel_position="IP", pot_type="SRP")


@pytest.mark.integration
def test_postflop_leaderboard_uses_exact_source_hand_custom_trainer():
    """River/turn/flop focus can open a faithful GTOW Custom Trainer URL."""
    from spot_leaderboard import drill_url_for_item, sample_sql
    row = {"spot_leaf": "river:SRP:SBvBB:OOP:[b-c|x-b-c]:vs_bet",
           "spot_category": "river", "hero_pos": "SB", "hero_cat": "SB",
           "villain_cat": "BB", "ip_oop": "OOP"}
    sample = {"gtow_hand_id": "h1", "street": "river", "decision_idx": 1}
    expected = "https://app.gtowizard.com/practice/trainer?fh_start_spot=custom_spot"
    seen = []
    got = drill_url_for_item(row, [35], [sample],
                             exact_builder=lambda d: seen.append(d) or expected)
    assert got == expected
    assert seen[0]["decision_idx"] == 1
    sql = sample_sql(None)
    assert "d.decision_idx" in sql
    assert "h.raw_path" in sql
    assert "h.preflop_depth_bb" in sql
    assert "d.solver_depth_bb" in sql


@pytest.mark.integration
def test_summary_and_exclusions_cover_the_same_online_player_group():
    import sqlite3
    from contextlib import closing

    from ledger_service import query_ledger_summary

    with closing(sqlite3.connect(":memory:")) as db:
        db.row_factory = sqlite3.Row
        db.execute("""CREATE TABLE ledger_decisions (
            source, strategy_context, hero_cat, excluded, discarded, confidence,
            spot_category DEFAULT 'vs3bet', spot_leaf DEFAULT 'MP_vs3bet_IP',
            spot_parent DEFAULT 'MP_vs3bet', ev_loss_bb DEFAULT 0.5)""")
        valid = ("online", "chipev", "MP", 0, 0, 0.8)
        db.executemany("""INSERT INTO ledger_decisions
            (source, strategy_context, hero_cat, excluded, discarded, confidence)
            VALUES (?, ?, ?, ?, ?, ?)""", [valid] * 25 + [
                ("live", "chipev", "MP", 0, 0, 1),
                ("online", "icm", "MP", 0, 0, 1),
                ("online", "chipev", "MP", 0, 0, 0.79),
                ("online", "chipev", "MP", 1, 0, 1),
                ("online", "chipev", "MP", 0, 1, 1),
                ("online", "chipev", "EP", 1, 0, 1),
            ])
        def execute(sql, *args):
            return db.execute(sql, {str(i): value for i, value in enumerate(args, 1)})

        pool = MagicMock()
        conn = pool.acquire.return_value.__aenter__.return_value
        conn.fetchrow = AsyncMock(side_effect=lambda *args: execute(*args).fetchone())
        conn.fetch = AsyncMock(side_effect=lambda *args: execute(*args).fetchall())
        conn.fetchval = AsyncMock(side_effect=lambda *args: execute(*args).fetchone()[0])
        summary = asyncio.run(query_ledger_summary(pool, "vs3bet", "MP"))
    assert summary["excluded_n"] == 2
    assert summary["n"] == 25 and summary["per100"] == 50
    assert summary["top_spots"] == [{"spot": "MP_vs3bet", "n": 25, "total_bb": 12.5, "per100": 50}]


def test_hand_filters_cap_results_and_bind_the_requested_window():
    from ledger_service import _hands_sql

    sql, args = _hands_sql("vs3bet", "MP_vs3bet_IP", 1.0, 90, 20)
    assert args == [1.0, "vs3bet", "MP_vs3bet_IP", 90, 10]
    assert "d.source='online'" in sql and "d.confidence >= 0.8" in sql
    assert "make_interval(days => $4)" in sql


@pytest.mark.integration
def test_leaderboard_sql_time_window():
    """§2.2: the leaderboard SQL takes an optional window — an unwindowed
    (cumulative) board cannot show recent form or the treatment effect."""
    from datetime import datetime, timezone

    from spot_leaderboard import band_sql, leader_sql, sample_sql
    t = datetime(2026, 4, 1, tzinfo=timezone.utc)
    assert "played_at >= $3" in leader_sql(t)
    assert "played_at >=" not in leader_sql(None)
    assert "d.played_at >= $2" in sample_sql(t)
    assert "played_at >=" not in sample_sql(None)
    assert "played_at >= $2" in band_sql(t)
    assert "played_at >=" not in band_sql(None)
    for sql in (leader_sql(t), sample_sql(t), band_sql(t)):
        assert "source='online'" in sql
    for sql in (leader_sql(t, "live"), sample_sql(t, "live"), band_sql(t, "live")):
        assert "source='live'" in sql
    from scorecard import READBACK_WINDOW_SQL, top_hands_sql
    assert "played_at >= $1" in top_hands_sql(t)
    assert "played_at >=" not in top_hands_sql(None)
    assert "played_at >= $2" in READBACK_WINDOW_SQL
    assert "source=$3" in READBACK_WINDOW_SQL


def test_scorecard_fails_closed_until_hierarchy_backfill_ready():
    from scorecard import TRAINING_READINESS_SQL, training_readiness
    assert "spot_parent IS NOT NULL" in TRAINING_READINESS_SQL
    assert "played_depth_bb IS NOT NULL" in TRAINING_READINESS_SQL
    assert TRAINING_READINESS_SQL.count("spot_leaf IS NOT NULL") == 1, (
        "null-leaf honest rows belong to eligible but not ready"
    )
    assert training_readiness({"eligible": 100, "ready": 100})[0]
    ok, note = training_readiness({"eligible": 100, "ready": 90})
    assert not ok
    assert "90/100" in note


def test_ledger_tool_declarations_wired():
    """Training-loop tools are exposed only through provider-neutral specs."""
    from coach_tools import coach_tool_specs

    restricted = {"query_ledger_summary", "query_ledger_hands", "get_training_plan", "get_progress"}
    assert restricted <= {s.name for s in coach_tool_specs(True) if s.requires_db}
    assert restricted.isdisjoint(s.name for s in coach_tool_specs(False))


@pytest.mark.integration
def test_training_tool_renderers():
    """Renderers for the ledger-backed coach tools: plan shows focus + drill
    link + queue; progress shows per-week EV with n and the month-scale note,
    with NO single-week verdict language (§14.4) and NO frequency metrics."""
    plan = coach_data_tools.render_training_plan("2026-W28", {
        "headline": "本週 EV loss 2.10 bb/100 決策，較上週改善 0.30",
        "focus": [{"desc": "MP 被 3bet（對手 SB，你 IP）", "per100": 13.5,
                   "n": 67, "spot_leaf": "MP_vs3bet_IP",
                   "drill_url": "https://app.gtowizard.com/practice/trainer?x=1"}],
        "readback": [{"spot_leaf": "BTN_vsOpen_EP", "prescribed_per100": 20.0,
                      "current_per100": 15.0, "n": 12,
                      "note": "處方後實戰窗口讀數，連續 4 週才算數"}],
        "drill_queue": [{"label": "河牌 3bet pot OOP 面對下注", "spot_leaf": "x",
                         "n_sources": 2, "total_ev_loss_bb": 2.4}],
    })
    assert "2026-W28" in plan
    assert "MP 被 3bet" in plan
    assert "n=67" in plan
    assert "gtowizard.com" in plan
    assert "20.0 → 15.0" in plan
    assert "練習佇列" in plan
    prog = coach_data_tools.render_progress("vs3bet", [
        {"week": "2026-W27", "n": 210, "per100": 2.5},
        {"week": "2026-W28", "n": 190, "per100": 2.1},
    ])
    assert "2026-W28: 2.10 bb/100 (n=190)" in prog
    assert "月尺度" in prog
    for banned in ("偏離率", "✅", "⚠️ 偏離率"):
        assert banned not in prog, f"{banned!r} must not appear in progress output"
