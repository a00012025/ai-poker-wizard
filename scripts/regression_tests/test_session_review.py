"""Regression tests for the session 復盤 renderer (scripts/session_review.py).

Pure-function tests on render_tg — no DB, no network. Guards the North Star
invariants that live in the message shape: EV-weighted single-session facts,
no trend verdict / no percentile, deliberate per-item enqueue (no 全部排入),
and Telegram-safe callback_data.
"""
import asyncio
import logging
from unittest.mock import AsyncMock, MagicMock, Mock
from datetime import datetime, timezone
from types import SimpleNamespace
from zoneinfo import ZoneInfo

from regression_tests.harness import assert_eq, assert_in, assert_not_in, assert_true

import session_review as sr

TPE = ZoneInfo("Asia/Taipei")

import pytest

pytestmark = pytest.mark.telegram


def _sample(empty: bool = False) -> dict:
    return {
        "session_id": 42,
        "started_at": datetime(2026, 7, 14, 20, 14, tzinfo=TPE),
        "ended_at": datetime(2026, 7, 14, 23, 47, tzinfo=TPE),
        "n_hands": 283,
        "n_decisions": 95,
        "per100": 1.9,
        "total_bb": 14.2,
        "n_lossy": 0 if empty else 11,
        "top_spots": [] if empty else [
            {"desc": "turn OOP 面對下注", "total_ev": 6.1, "n": 3,
             "drill_url": "https://app.gtowizard.com/practice?x=1", "enqueue_item": {}},
            {"desc": "翻前 vsOpen 3bet 位", "total_ev": 4.4, "n": 2,
             "drill_url": None, "enqueue_item": {}},
        ],
        "top_decisions": [] if empty else [
            {"combo": "Q☘️J☘️", "position": "HJ", "depth": 30.125,
             "boards": "", "desc": "MP flat 後面對 squeeze（對手 BB，你 IP）",
             "street_lines": [
                 "翻前: LJ Raise, HJ Call, BB Raise",
             ],
             "action_line": "Call→應Fold", "ev_loss": 0.76,
             "line_frequency": 0.0087, "rare_line": True,
             "ref_hand_id": "online-hand-1",
             "exact_url": "https://app.gtowizard.com/analyze/v4/hands/table?filters=x",
             "study_url": "https://app.gtowizard.com/solutions?history_spot=3",
             "drill_url": "https://app.gtowizard.com/practice?d=1", "enqueue_item": {}},
            {"combo": "T♠️9♠️", "position": "CO", "depth": 25.0,
             "boards": "8h7c2d5sQc", "desc": "SRP 底池（HU），Hero CO 對 BB、處於 IP，轉牌首動",
             "street_lines": [
                 "Flop 8♥️7☘️2🔷: BB Check, Hero Bet 33%, BB Call",
                 "Turn 5♠️: BB Check",
             ],
             "action_line": "Raise→應Call", "ev_loss": 3.4,
             "ref_hand_id": "online-hand-2",
             "exact_url": "https://app.gtowizard.com/a",
             "study_url": "https://app.gtowizard.com/solutions?history_spot=7",
             "drill_url": None, "enqueue_item": {}},
            {"combo": "A♥️Q🔷", "position": "UTG+1", "depth": 40.0,
             "boards": "KsJd4c9h", "desc": "面對 3bet fold",
             "action_line": "Fold→應Call", "ev_loss": 2.6,
             "ref_hand_id": "online-hand-3",
             "exact_url": "https://app.gtowizard.com/b", "study_url": None,
             "drill_url": None, "enqueue_item": {}},
        ] + [
            {"combo": f"A{i}♠", "position": "BTN", "depth": 20.0,
             "boards": "", "desc": "vsOpen", "action_line": "Fold→應Raise",
             "ev_loss": 1.0 + i / 10, "ref_hand_id": f"online-hand-{i}",
             "exact_url": f"https://app.gtowizard.com/{i}", "study_url": None,
             "drill_url": None, "enqueue_item": {}}
            for i in range(4, 11)
        ],
        "honesty": {"discarded_n": 6, "low_conf_n": 3},
        "empty": empty,
    }


def _all_buttons(rows):
    return [b for row in rows for b in row]


def test_session_review_renders_normalized_utc_in_taipei_time():
    d = _sample()
    d["started_at"] = datetime(2026, 7, 20, 11, 0, tzinfo=timezone.utc)
    d["ended_at"] = datetime(2026, 7, 20, 13, 4, tzinfo=timezone.utc)
    html = sr.render_tg(d)["html"]
    assert_in("7/20 19:00–21:04", html)
    assert_not_in("7/20 11:00", html)


def test_session_review_action_line_shows_recommended_action():
    assert_eq(sr.action_line("C", "F"), "Call→應Fold")
    assert_eq(sr.action_line("R2.5", "C"), "Raise→應Call")


@pytest.mark.integration
def test_session_review_postflop_bet_not_raise_with_size():
    detail = {
        "game_analysis": {"game_points": [
            {"real_game": {"current_street": {"type": "FLOP"}},
             "real_game_action": {"position": "BB", "code": "X", "display_name": "CHECK"},
             "solved_game_action": {"position": "BB", "code": "X", "display_name": "CHECK"},
             "analysis_solved": {"available_actions": []}},
            {"real_game": {"current_street": {"type": "FLOP"}},
             "real_game_action": {"position": "HJ", "code": "R1.8", "display_name": "BET",
                                  "betsize_by_pot": "0.333"},
             "solved_game_action": {"position": "HJ", "code": "R1.8", "display_name": "BET",
                                    "betsize_by_pot": "0.333"},
             "analysis_solved": {"available_actions": [
                 {"selected": True, "action": {"position": "HJ", "code": "R1.8",
                                               "display_name": "BET", "betsize_by_pot": "0.333"},
                  "correctness": "WRONG_MOVE", "ev": "1"},
                 {"selected": False, "action": {"position": "HJ", "code": "X",
                                                "display_name": "CHECK"},
                  "correctness": "BEST_MOVE", "ev": "2"},
             ]}},
        ]}
    }
    old_loader = sr._load_detail
    try:
        sr._load_detail = lambda _p: detail
        ctx = sr.decision_action_context({
            "raw_path": "unused", "street": "flop", "decision_idx": 0,
            "hero_pos": "HJ", "boards": "Qs9s8c"})
    finally:
        sr._load_detail = old_loader
    assert_in("Flop Q♠️9♠️8☘️: BB Check", ctx["street_line"])
    assert_eq(ctx["action_line"], "Bet 33%→應Check")


@pytest.mark.integration
def test_session_review_turn_first_to_act_keeps_turn_card_and_action_line():
    detail = {
        "game_analysis": {"game_points": [
            {"real_game": {"current_street": {"type": "FLOP"}},
             "real_game_action": {"position": "BB", "code": "X", "display_name": "CHECK"},
             "solved_game_action": {"position": "BB", "code": "X", "display_name": "CHECK"},
             "analysis_solved": {"available_actions": []}},
            {"real_game": {"current_street": {"type": "FLOP"}},
             "real_game_action": {"position": "LP", "code": "R1.1", "display_name": "BET",
                                  "betsize_by_pot": "0.333"},
             "solved_game_action": {"position": "LP", "code": "R1.1", "display_name": "BET",
                                    "betsize_by_pot": "0.333"},
             "analysis_solved": {"available_actions": []}},
            {"real_game": {"current_street": {"type": "FLOP"}},
             "real_game_action": {"position": "BB", "code": "C", "display_name": "CALL"},
             "solved_game_action": {"position": "BB", "code": "C", "display_name": "CALL"},
             "analysis_solved": {"available_actions": []}},
            {"real_game": {"current_street": {"type": "TURN"}},
             "real_game_action": {"position": "BB", "code": "X", "display_name": "CHECK"},
             "solved_game_action": {"position": "BB", "code": "X", "display_name": "CHECK"},
             "analysis_solved": {"available_actions": [
                 {"selected": True, "action": {"position": "BB", "code": "R2.5",
                                               "display_name": "RAISE"},
                  "correctness": "WRONG_MOVE", "ev": "1"},
                 {"selected": False, "action": {"position": "BB", "code": "X",
                                                "display_name": "CHECK"},
                  "correctness": "BEST_MOVE", "ev": "2"},
             ]}},
        ]}
    }
    old_loader = sr._load_detail
    try:
        sr._load_detail = lambda _p: detail
        ctx = sr.decision_action_context({
            "raw_path": "unused", "street": "turn", "decision_idx": 0,
            "hero_pos": "BB", "boards": "6s5d4h5h"})
    finally:
        sr._load_detail = old_loader
    assert_eq(ctx["street_lines"], [
        "Flop 6♠️5🔷4♥️: Hero Check, LP Bet 33%, Hero Call",
        "Turn 5♥️: Hero 首動",
    ])
    assert_eq(ctx["action_line"], "Raise→應Check")


@pytest.mark.integration
def test_refresh_review_uses_each_decisions_own_depth(monkeypatch):
    """The early low-frequency branch and the worst decision can use different trees."""
    import queue_feed

    row = {"id": 1, "ref_hand_id": "h1", "hero_pos": "HJ",
           "source_hands": [{"street": "turn", "decision_idx": 0}]}
    decisions = [
        {"street": "flop", "decision_idx": 0, "solver_depth_bb": 12, "taken_freq": .03},
        {"street": "turn", "decision_idx": 0, "solver_depth_bb": 25, "ev_loss_bb": 8,
         "spot_category": "turn", "spot_leaf": "turn:SRP:BBvLP:IP:first_to_act"},
    ]
    conn = AsyncMock()
    conn.fetch.side_effect = [[row], decisions]
    monkeypatch.setattr(queue_feed, "_study_solution_link", lambda decision: {
        "url": f"{decision['worst_street']}/{decision['solver_depth_bb']}",
    })
    asyncio.run(queue_feed.refresh_review_links(conn))
    assert conn.execute.await_args.args[2:5] == ("turn/25", "flop/12", "flop")


@pytest.mark.integration
def test_session_review_study_url_binds_user_token_and_fails_closed():
    """Study links use per-user auth and never fall back to approximate nodes."""
    import gto_api
    import gto_credentials

    calls = []
    old_builder = sr.qf._study_solution_link
    old_credentials = gto_credentials.get_user_credentials
    old_set = gto_api.set_user_token
    old_clear = gto_api.clear_user_token
    try:
        gto_credentials.get_user_credentials = lambda user_id: SimpleNamespace(
            access_token="access", client_id="client")
        gto_api.set_user_token = lambda token, client_id, user_id: calls.append(
            ("set", token, client_id, user_id))
        gto_api.clear_user_token = lambda: calls.append(("clear",))
        sr.qf._study_solution_link = lambda _row: {
            "url": "https://app.gtowizard.com/solutions?history_spot=3",
            "line_frequency": 0.0087, "rare_line": True,
        }
        link = sr._decision_study_link({}, user_id=123)
        sr.qf._study_solution_link = lambda _row: None
        missing = sr._decision_study_link({}, user_id=None)
    finally:
        sr.qf._study_solution_link = old_builder
        gto_credentials.get_user_credentials = old_credentials
        gto_api.set_user_token = old_set
        gto_api.clear_user_token = old_clear
    assert_in("/solutions?", link["url"])
    assert_true(link["rare_line"])
    assert_eq(calls, [("set", "access", "client", 123), ("clear",)])
    assert_eq(missing, None)


def test_session_review_compacts_preflop_history():
    assert_eq(
        sr._format_street_history("preflop", [
            {"position": "UTG", "code": "F"},
            {"position": "LJ", "code": "F"},
        ], "CO", ""),
        "翻前: Fold to Hero")
    assert_eq(
        sr._format_street_history("preflop", [
            {"position": "UTG", "code": "F"},
            {"position": "UTG+1", "code": "F"},
            {"position": "LJ", "code": "F"},
            {"position": "HJ", "code": "R2"},
            {"position": "CO", "code": "C"},
            {"position": "BTN", "code": "F"},
            {"position": "SB", "code": "F"},
        ], "BB", ""),
        "翻前: HJ Raise, CO Call")


def test_session_review_full_message():
    assert_eq(sr.TOP_DECISIONS, 10)
    assert_in("LIMIT 10", sr._TOP_DECISIONS_SQL)
    out = sr.render_tg(_sample())
    html = out["html"]
    # header + span + core numbers
    assert_in("這場復盤", html)
    assert_in("7/14 20:14–23:47", html)
    assert_in("283", html)          # hands
    assert_in("1.9 bb/100", html)   # per100
    assert_in("14.2 bb", html)      # total loss
    # top spot + concrete decision rows surfaced
    assert_in("EV Loss 最多的情境", html)
    assert_in("turn OOP 面對下注", html)
    assert_in("6.1 bb", html)
    assert_in("最值得回看的 10 個決策", html)
    assert_in("🔟 A10♠ BTN 有效 20bb｜vsOpen", html)
    assert_in("Q☘️J☘️", html)
    assert_in("HJ 有效 30bb", html)
    assert_in("MP flat 後面對 squeeze", html)
    assert_in("1️⃣ Q☘️J☘️ HJ 有效 30bb｜MP flat 後面對 squeeze", html)
    assert_in("翻前: LJ Raise, HJ Call, BB Raise｜<b>Call→應Fold</b>", html)
    assert_in("Call→應Fold", html)
    assert_in("−<b>0.76bb</b>", html)
    assert_in("GTO 只走 <b>0.87%</b>", html)
    assert_in("EV loss 仍是這手的實際條件式損失", html)
    assert_in("T♠️9♠️", html)
    assert_in("Flop 8♥️7☘️2🔷: BB Check, Hero Bet 33%, BB Call", html)
    assert_in("Turn 5♠️: BB Check｜<b>Raise→應Call</b>", html)
    # honesty caveat with session-scoped counts
    assert_in("limp 6 手未計", html)
    assert_in("3 個低信心未計", html)


def test_session_review_no_trend_no_percentile():
    """North Star §2.1/§7-490: single session is descriptive, never a verdict,
    never a percentile baseline."""
    html = sr.render_tg(_sample())["html"]
    assert_not_in("進步/退步", html)
    assert_not_in("百分位", html)          # no percentile machinery
    assert_not_in("比上週", html)          # no weekly trend comparison


def test_session_review_deliberate_enqueue_only():
    """No 全部排入 batch shortcut, no skip button — adds are per-item deliberate
    (§5.10); review link points at the exact hand (owner request)."""
    out = sr.render_tg(_sample())
    labels = [b["text"] for b in _all_buttons(out["buttons"])]
    assert_true(not any("全部" in t for t in labels), f"unexpected batch button: {labels}")
    assert_true(not any("略過" in t for t in labels), f"skip button must be gone: {labels}")
    assert_true(any("排入佇列" in t for t in labels), "missing spot enqueue button")
    assert_true(any("手牌" in t for t in labels), "missing exact-hand button")
    assert_true(any("復盤" in t for t in labels), "missing GTOW Study review button")
    assert_true(any("教練" in t for t in labels), "missing coach button")
    assert_true(sum("排入佇列" in t for t in labels) >= 2, "missing enqueue buttons")
    assert_true(not any("queue" in t for t in labels), "enqueue copy should be 統一中文")
    assert_true(not any("🎯 練" in t for t in labels),
                "decision drill buttons make Telegram reply_markup too large")
    hand_btns = [b for b in _all_buttons(out["buttons"]) if "手牌" in b["text"]]
    assert_true(hand_btns and all("/analyze/" in b["url"] or b["url"].endswith(("/a", "/b", "/4", "/5", "/6", "/7", "/8", "/9", "/10"))
                                  for b in hand_btns),
                "hand buttons must retain exact Analyzer hand links")
    review_btns = [b for b in _all_buttons(out["buttons"]) if "復盤" in b["text"]]
    assert_true(review_btns and all("/solutions?" in b["url"] for b in review_btns),
                "review buttons must link directly to GTOW Study solutions")
    coach_btns = [b for b in _all_buttons(out["buttons"]) if "教練" in b["text"]]
    assert_true(coach_btns and all(b.get("callback_data", "").startswith("src2:")
                                   for b in coach_btns),
                "coach buttons must use stable online-session callbacks")


def test_session_review_callback_data_telegram_safe():
    out = sr.render_tg(_sample())
    for b in _all_buttons(out["buttons"]):
        cb = b.get("callback_data")
        if cb is not None:
            assert_true(len(cb.encode()) <= 64, f"callback_data too long: {cb}")
            assert_true(cb.split(":")[0] in {"srd2", "srv2", "src2"},
                        f"bad callback: {cb}")


def test_session_review_callback_key_survives_session_id_rebuild():
    """Callback identity must not depend on ledger_sessions.id, which is
    delete/reinserted by every ingest session rebuild."""
    before = _sample()
    after = dict(before)
    after["session_id"] = 1409
    assert_eq(sr.session_callback_key(before), sr.session_callback_key(after))
    out = sr.render_tg(before)
    callbacks = [b.get("callback_data") for b in _all_buttons(out["buttons"])
                 if b.get("callback_data")]
    assert_true(callbacks, "session review has enqueue callbacks")
    assert_true(all(":42:" not in cb for cb in callbacks),
                f"volatile session id leaked into callbacks: {callbacks}")


@pytest.mark.chat_contract
@pytest.mark.integration
def test_online_session_coach_uses_enriched_verified_teaching_path():
    from telegram_bot.bot import PokerWizardBot

    hand = {"hero_position": "CO", "hero_hand": "AsKs", "effective_bb": 30,
            "players_at_table": 8, "preflop_actions": "F-F-R2", "streets": []}
    context = {"text": "solver facts", "hand": hand, "_teaching_digest": {"enriched": True}}
    manager = SimpleNamespace(
        analyze_parsed_hand=AsyncMock(return_value=context),
        coach_parsed_hand=AsyncMock(return_value="教練文字"),
    )
    bot = object.__new__(PokerWizardBot)
    bot.session_manager = manager
    result = asyncio.run(bot._analyze_stored_hand(
        10, 20, "online-hand-1", hand, None, "refresh", source="online"))
    manager.analyze_parsed_hand.assert_awaited_once_with(10, hand, user_id=20, refresh_token="refresh")
    coach = manager.coach_parsed_hand.await_args
    assert coach.args == (10, context)
    assert "Hero CO A♠️K♠️" in coach.kwargs["hand_description"]
    assert "online-hand-1" in coach.kwargs["user_text"]
    assert "教練文字" in result


@pytest.mark.integration
def test_online_session_coach_acks_before_cache_rebuild_and_survives_expired_ack(monkeypatch):
    """A cold-cache review rebuild can outlive Telegram's callback window.

    The coach path must ACK before resolve/compute, and an already-expired ACK
    must not abort the slower chat-message flow that follows.
    """
    from telegram.error import BadRequest
    from telegram_bot.bot import PokerWizardBot

    class StopAfterRebuild(Exception):
        pass

    session = {
        "id": 42,
        "started_at": datetime(2026, 8, 11, 13, 12, tzinfo=timezone.utc),
        "ended_at": datetime(2026, 8, 11, 17, 29, tzinfo=timezone.utc),
    }
    stable_key = sr.session_callback_key(session)
    events = []

    async def fake_resolve(_conn, key):
        events.append("resolve")
        assert_eq(key, stable_key)
        return session

    async def fake_compute(_conn, resolved, user_id=None):
        events.append("compute")
        assert_eq(resolved, session)
        assert_eq(user_id, 556028753)
        raise StopAfterRebuild

    class Query:
        data = f"src2:{stable_key}:0"

        async def answer(self, text=None, **_kwargs):
            events.append("answer")
            raise BadRequest(
                "Query is too old and response timeout expired or query id is invalid")

    bot = object.__new__(PokerWizardBot)
    bot.admin_chat_id = 556028753
    bot.db = SimpleNamespace(pool=object())
    bot.log = logging.getLogger("test-session-coach-expired-ack")
    context = SimpleNamespace(application=SimpleNamespace(bot_data={}))
    update = SimpleNamespace(
        callback_query=Query(),
        effective_user=SimpleNamespace(id=556028753),
        effective_chat=SimpleNamespace(id=99),
    )

    monkeypatch.setattr(sr, "resolve_session_key", fake_resolve)
    monkeypatch.setattr(sr, "compute", fake_compute)
    with pytest.raises(StopAfterRebuild):
        asyncio.run(bot.handle_live_button(update, context))
    assert events == ["answer", "resolve", "compute"]


@pytest.mark.integration
def test_sessions_command_lists_recent_sessions_and_resends_fresh_summary(monkeypatch):
    from telegram_bot.bot import PokerWizardBot

    session = {
        "id": 42,
        "started_at": datetime(2026, 7, 14, 12, 14, tzinfo=timezone.utc),
        "ended_at": datetime(2026, 7, 14, 15, 47, tzinfo=timezone.utc),
        "duration_min": 213, "tournaments": ["t1", "t2"],
        "max_concurrent_tables": 2, "hands_count": 283,
    }
    pool = SimpleNamespace(fetch=AsyncMock(return_value=[session]))
    bot = object.__new__(PokerWizardBot)
    bot.admin_chat_id = 556028753
    bot.db = SimpleNamespace(pool=pool)
    bot.log = logging.getLogger("test-online-sessions")
    bot._user_label = lambda _: "owner"
    update = SimpleNamespace(
        effective_user=SimpleNamespace(id=bot.admin_chat_id),
        effective_chat=SimpleNamespace(id=99),
        message=SimpleNamespace(text="/sessions", reply_text=AsyncMock()),
    )
    context = SimpleNamespace(bot=AsyncMock(), application=SimpleNamespace(bot_data={}))
    asyncio.run(bot.online_sessions_command(update, context))

    sql, limit = pool.fetch.await_args.args
    assert "ORDER BY ended_at DESC" in sql and "LIMIT $1" in sql and limit == 8
    reply = update.message.reply_text.await_args
    html = reply.args[0]
    assert "7/14 20:14–23:47" in html and "283 手" in html and "2 桌" in html
    key = sr.session_callback_key(session)
    button = reply.kwargs["reply_markup"].inline_keyboard[0][0]
    assert button.callback_data == f"ors:{key}"
    assert ":42" not in button.callback_data

    update.callback_query = SimpleNamespace(data=button.callback_data, answer=AsyncMock())
    resolve = AsyncMock(return_value=session)
    compute = AsyncMock(return_value=_sample())
    monkeypatch.setattr(sr, "resolve_session_key", resolve)
    monkeypatch.setattr(sr, "compute", compute)
    asyncio.run(bot.handle_live_button(update, context))
    resolve.assert_awaited_once_with(pool, key)
    compute.assert_awaited_once_with(pool, session, user_id=bot.admin_chat_id)
    update.callback_query.answer.assert_awaited_once()
    chat_id, summary = context.bot.send_message.await_args.args
    assert chat_id == 99 and "這場復盤" in summary
    assert key in context.application.bot_data["srev"]


@pytest.mark.integration
def test_session_review_top_decisions_use_one_joined_query_without_dead_drill_work(monkeypatch):
    """Top-N rendering must not issue metadata/source N+1 queries.

    Hand metadata is joined into the ranked query, and decision rows only need
    Analyze/Study links; their queue payload already stores the Analyze URL.
    """
    calls = []

    class Conn:
        async def fetch(self, sql, *args):
            calls.append((sql, args))
            return [{
                "ref_hand_id": "hand-1", "street": "preflop", "decision_idx": 0,
                "spot_leaf": "BB_vsRaiseCall_OOP", "spot_category": "vsOpen",
                "hero_cat": "BB", "villain_cat": "BTN", "ip_oop": "OOP",
                "hero_pos": "BB", "ev_loss_bb": 0.419, "approx_flags": [],
                "played_at": datetime(2026, 8, 8, 12, 0, tzinfo=timezone.utc),
                "taken_code": "AI", "best_code": "C", "correctness": "BLUNDER",
                "pot_type": "Preflop", "eff_stack": "15_25", "gametype": "MTTGeneral",
                "played_depth_bb": 50.832, "solver_depth_bb": 12.0,
                "hero_hand": "7d7c", "boards": "", "raw_path": "detail.json.gz",
                "preflop_depth_bb": 50.832,
                "source_hands": [{"hand_id": "hand-1", "street": "preflop",
                                  "decision_idx": 0, "ev_loss_bb": 0.419,
                                  "taken_code": "AI", "best_code": "C",
                                  "src": "online"}],
            }]

        async def fetchrow(self, *_args):
            raise AssertionError("top decisions must not issue per-row fetchrow queries")

    drill = AsyncMock()
    monkeypatch.setattr(sr.qf, "queue_drill_url_from_sources", drill)
    monkeypatch.setattr(sr.qf, "gtow_analyze_hands_urls", lambda _: [("https://example/analyze", [])])
    monkeypatch.setattr(sr.qf, "review_label", lambda _: "review")
    monkeypatch.setattr(sr, "decision_action_context", lambda _: {
        "action_line": "All-in→應Call", "street_lines": [], "is_real_hu": False})
    monkeypatch.setattr(sr, "_decision_study_link", lambda *_: {
        "url": "https://example/study", "rare_line": False, "line_frequency": 0.25})
    out = asyncio.run(sr._decision_items(Conn(), 42, user_id=7))
    drill.assert_not_called()

    assert_eq(len(calls), 1)
    assert_eq(calls[0][1], (42,))
    assert_in("JOIN ledger_hands h", calls[0][0])
    assert_in("h.hero_hand", calls[0][0])
    assert out[0]["depth"] == 12.0
    assert_eq(out[0]["combo"], "7🔷7☘️")
    assert_eq(out[0]["drill_url"], None)
    assert_eq(out[0]["enqueue_item"]["drill_url"], "https://example/analyze")


@pytest.mark.integration
def test_session_review_parallelizes_independent_reads_for_runtime_pool():
    """The Telegram path passes a pool, so independent summary branches overlap."""
    started = 0
    all_started = asyncio.Event()

    async def rendezvous(result):
        nonlocal started
        started += 1
        if started == 4:
            all_started.set()
        await asyncio.wait_for(all_started.wait(), timeout=0.5)
        return result

    class Pool:
        acquire = object()  # asyncpg Pool marker used by compute()

        async def fetchrow(self, sql, *_args):
            if "discarded_n" in sql:
                return await rendezvous({"discarded_n": 0, "low_conf_n": 0})
            return await rendezvous({"n": 1, "per100": 0.0, "total_bb": 0.0,
                                     "n_lossy": 0})

    async def spots(_conn, _sid, user_id=None):
        assert_eq(user_id, 7)
        return await rendezvous([])

    async def decisions(_conn, _sid, user_id=None):
        assert_eq(user_id, 7)
        return await rendezvous([])

    old_spots, old_decisions = sr._spot_items, sr._decision_items
    sr._spot_items, sr._decision_items = spots, decisions
    try:
        data = asyncio.run(sr.compute(Pool(), {
            "id": 42,
            "started_at": datetime(2026, 8, 8, tzinfo=timezone.utc),
            "ended_at": datetime(2026, 8, 8, 1, tzinfo=timezone.utc),
            "hands_count": 1,
        }, user_id=7))
    finally:
        sr._spot_items, sr._decision_items = old_spots, old_decisions

    assert_eq(started, 4)
    assert_eq(data["n_decisions"], 1)


def test_session_review_auto_send_skips_clean_session():
    """Sync auto-append fires only when there's something to review (§7-11 依從):
    non-empty → push, clean/empty → stay silent (manual /review still works)."""
    assert_true(sr.should_auto_send(_sample()), "non-empty session should auto-push")
    assert_true(not sr.should_auto_send(_sample(empty=True)),
                "clean session must NOT auto-push")


def test_session_review_empty_session():
    out = sr.render_tg(_sample(empty=True))
    assert_in("沒有值得復盤的漏損", out["html"])
    # nothing to enqueue, no skip button → no buttons at all
    assert_eq(len(_all_buttons(out["buttons"])), 0)

def test_session_review_marks_hu_only_for_real_sb_bb_heads_up_pots():
    """HU means an actual SB-vs-BB heads-up spot, not merely two players left.

    CO/SB or BTN/BB postflop pots can have exactly two un-folded players, but
    they are still non-HU table spots and must keep the neutral label.
    """
    def gp(active_positions, hero_pos="SB"):
        return {
            "real_game_action": {"position": hero_pos, "code": "C"},
            "solved_game_action": {"position": hero_pos, "code": "C"},
            "analysis_solved": {"available_actions": [
                {"selected": True, "action": {"code": "C"}},
                {"correctness": "BEST_MOVE", "action": {"code": "F"}, "ev": 0},
            ]},
            "real_game": {
                "current_street": {"type": "FLOP"},
                "players": [
                    {"position": p, "is_folded": p not in active_positions}
                    for p in ["CO", "BTN", "SB", "BB"]
                ],
            },
        }

    sb_bb = {"game_analysis": {"game_points": [gp({"SB", "BB"}, "SB")]}}
    co_sb = {"game_analysis": {"game_points": [gp({"CO", "SB"}, "CO")]}}
    btn_bb = {"game_analysis": {"game_points": [gp({"BTN", "BB"}, "BTN")]}}
    three_way = {"game_analysis": {"game_points": [gp({"CO", "BTN", "SB"}, "CO")]}}

    assert_true(sr._is_real_hu_decision(
        sb_bb, hero_pos="SB", target_street="flop", target_idx=0))
    assert_true(not sr._is_real_hu_decision(
        co_sb, hero_pos="CO", target_street="flop", target_idx=0))
    assert_true(not sr._is_real_hu_decision(
        btn_bb, hero_pos="BTN", target_street="flop", target_idx=0))
    assert_true(not sr._is_real_hu_decision(
        three_way, hero_pos="CO", target_street="flop", target_idx=0))
    assert_eq(sr.hand_desc({
        "spot_category": "flop", "spot_leaf": "flop:SRP:SBvBB:IP:vs_raise",
        "hero_cat": "SB", "villain_cat": "BB", "ip_oop": "IP", "hero_pos": "SB",
    }, is_real_hu=True), "SRP（HU）｜Hero SB 對 BB，IP；翻牌 Hero 面對加注")
    assert_eq(sr.hand_desc({
        "spot_category": "flop", "spot_leaf": "flop:SRP:COvSB:IP:vs_raise",
        "hero_cat": "CO", "villain_cat": "SB", "ip_oop": "IP", "hero_pos": "CO",
    }, is_real_hu=False), "SRP｜Hero CO 對 SB，IP；翻牌 Hero 面對加注")


def test_history_id_next_to_chinese_keeps_prefix_and_chat_scope():
    from telegram_bot.bot import PokerWizardBot

    async def find_hand(chat_id, key):
        assert chat_id == 10
        return {"hand_id": key}

    bot = PokerWizardBot.__new__(PokerWizardBot)
    bot.hh_hands = {10: [{"hand_id": "TM14062"}]}
    bot.db = SimpleNamespace(find_hand=find_hand)
    for query in ("看h4062的策略", "H4062", "H4062翻前呢"):
        assert asyncio.run(bot._find_hh_hand(10, query)) == {"hand_id": "H4062"}
    assert asyncio.run(bot._find_hh_hand(10, "4062")) == {"hand_id": "TM14062"}
    assert asyncio.run(bot._find_hh_hand(10, "1000人")) is None


@pytest.mark.parametrize("range_only", [False, True])
@pytest.mark.chat_contract
@pytest.mark.integration
def test_hh_hand_analysis_uses_public_parsed_hand_boundaries(monkeypatch, range_only):
    import telegram_bot.bot as botmod

    monkeypatch.setattr(botmod, "_TypingLoop", MagicMock())
    update = SimpleNamespace(
        effective_chat=SimpleNamespace(id=10), effective_user=SimpleNamespace(id=20),
        message=SimpleNamespace(chat=object(), reply_text=AsyncMock()),
    )
    hand = {
        "hand_id": "HH1", "gametype": "MTTGeneral", "effective_bb": 25,
        "hero_position": "CO", "hero_hand": "AsKs", "num_players": 8,
        "preflop_actions": "F-F-R2", "streets": [],
        "tournament_type": "icm", "players_at_table": 6, "no_hero_hand": range_only,
    }
    manager = SimpleNamespace(
        db=None, last_hand_ids={10: "H4060"},
        analyze_parsed_hand=AsyncMock(return_value={"text": "solver facts", "validation": {}}),
        coach_parsed_hand=AsyncMock(return_value="coach reply"),
    )
    bot = object.__new__(botmod.PokerWizardBot)
    bot.session_manager = manager
    bot.log = logging.getLogger("test")
    bot._user_label = lambda _: "test-user"
    bot._get_user_refresh_token = AsyncMock(return_value="refresh")
    bot._build_followup_markup = Mock(return_value=None)
    bot._send_pending_range_images = AsyncMock()
    asyncio.run(bot._analyze_hh_hand(update, hand, "user asks"))

    manager.analyze_parsed_hand.assert_awaited_once_with(10, hand, user_id=20, refresh_token="refresh")
    coach = manager.coach_parsed_hand.await_args
    assert coach.args[0] == 10 and coach.args[1]["text"] == "solver facts"
    assert manager.last_hand_ids[10] == "HH1"
    description = coach.kwargs["hand_description"]
    assert "6人" in description
    assert ("A♠️K♠️" not in description) if range_only else ("Hero CO A♠️K♠️" in description)
    assert coach.kwargs["user_id"] == 20 and coach.kwargs["refresh_token"] == "refresh"
    assert bot._build_followup_markup.call_args.kwargs == {"include_drill": True}
    assert any("coach reply" in call.args[0] for call in update.message.reply_text.await_args_list)
    bot._send_pending_range_images.assert_awaited_once()


@pytest.mark.chat_contract
@pytest.mark.integration
def test_image_message_uses_public_parsed_hand_boundaries():
    from gemini_session import GeminiSessionManager

    manager = object.__new__(GeminiSessionManager)
    manager._logger = logging.getLogger("test")
    manager.db = None
    manager.image_parse_model = "image-model"
    manager.last_hand_ids, manager.hand_contexts = {}, {}
    hand = {
        "gametype": "MTTGeneral", "effective_bb": 30,
        "hero_position": "BTN", "hero_hand": "AhKh",
        "preflop_actions": "F-F-R2", "streets": [],
    }
    manager._parse_hand_from_image = AsyncMock(return_value=dict(hand))
    manager.analyze_parsed_hand = AsyncMock(return_value={
        "text": "solver facts", "text_compact": "compact facts", "validation": {},
    })
    manager.coach_parsed_hand = AsyncMock(return_value="coach text")
    manager._save_snapshot = manager._update_snapshot_coaching = AsyncMock()
    manager.extract_deviations = AsyncMock()
    send_gto, status = AsyncMock(), AsyncMock()

    result = asyncio.run(manager.send_image_message(
        10, b"image", user_text="caption", status_callback=status,
        send_gto_callback=send_gto, user_id=20, refresh_token="refresh"))

    assert "coach text" in result
    manager._parse_hand_from_image.assert_awaited_once()
    send_gto.assert_awaited_once_with("compact facts")
    status.assert_awaited()
    manager.analyze_parsed_hand.assert_awaited_once_with(10, hand, user_id=20, refresh_token="refresh")
    coach = manager.coach_parsed_hand.await_args
    assert coach.args[0] == 10 and coach.args[1]["text"] == "solver facts"
    assert "Hero BTN A♥️K♥️" in coach.kwargs["hand_description"]
    assert coach.kwargs["user_id"] == 20 and coach.kwargs["refresh_token"] == "refresh"


@pytest.mark.chat_contract
@pytest.mark.integration
def test_image_token_expiry_after_summary_still_reaches_user(monkeypatch):
    import telegram_bot.bot as adapter
    from gto_token import TokenExpiredError

    async def expired(**kwargs):
        await kwargs["send_gto_callback"]("solver summary")
        raise TokenExpiredError()

    bot = object.__new__(adapter.PokerWizardBot)
    bot.log = logging.getLogger(__name__)
    bot.session_manager = SimpleNamespace(send_image_message=expired, histories={})
    bot._build_gto_link_markup = Mock(return_value=None)
    monkeypatch.setattr(adapter, "_TypingLoop", MagicMock())
    update = SimpleNamespace(effective_chat=SimpleNamespace(id=7), message=AsyncMock())
    status = AsyncMock()
    asyncio.run(bot._run_image_analysis(
        update, label="test", user_id=7, caption="", image_bytes=b"img",
        mime_type="image/jpeg", status_msg=status, refresh_token="r", t0=0,
    ))
    status.delete.assert_awaited_once()
    assert "/settoken" in update.message.reply_text.await_args.args[0]


@pytest.mark.parametrize("source,hero,line,expected", [
    ("text", "SB", "F-F-F-F-F-F-F-F", "MTTGeneral"),
    ("image", "SB", "F-F-F-F-F-F-R3-F", "MTTGeneral"),
    ("text", "BB", "F-F-F-F-F-F-C-X", "MTTGeneral"),
    ("image", "BB", "F-F-F-F-F-F-R3-F", "MTTGeneral"),
    ("text", "SB", "F-F-F-F-F-R2-F-F", "MTTMRonlyGeneral"),
    ("image", "BB", "F-F-F-F-F-R2-F-F", "MTTMRonlyGeneral"),
])
@pytest.mark.integration
def test_text_and_image_pass_selected_solver_tree_to_coach(
    monkeypatch, source, hero, line, expected,
):
    from unittest.mock import AsyncMock
    import analyze_hand
    import gto_api
    from gemini_session import GeminiSessionManager

    manager = GeminiSessionManager.__new__(GeminiSessionManager)
    manager._logger = logging.getLogger("test")
    manager.db = None
    manager.parse_model = manager.image_parse_model = "test"
    manager.hand_contexts = {}
    manager.pending_images = {}
    manager._setup_user_token = lambda *_: None
    manager._save_snapshot = manager._update_snapshot_coaching = AsyncMock()
    manager.extract_deviations = manager._save_usage = AsyncMock()
    manager.coach_parsed_hand = AsyncMock(return_value="coach")
    is_range = source == "text" and line == "F-F-F-F-F-F-F-F"
    hand = {
        "gametype": "MTTGeneral", "players_at_table": 8, "effective_bb": 14,
        "hero_position": hero, "hero_hand": "AA" if is_range else "AsKh",
        "preflop_actions": line, "no_hero_hand": is_range, "streets": [],
    }
    manager._parse_hand = manager._parse_hand_from_image = AsyncMock(return_value=hand)
    manager._reparse_if_rules_invalid = AsyncMock(return_value=hand)
    queries = []
    for adapter in (analyze_hand, gto_api):
        monkeypatch.setattr(adapter, "get_spot_solution", lambda **p: queries.append(p))
        monkeypatch.setattr(adapter, "get_next_actions", lambda **_: {
            "next_actions": {"available_actions": []},
        })

    if source == "image":
        asyncio.run(manager.send_image_message(10, b"image", refresh_token="test"))
    else:
        message = "有效14bb sb 入池範圍策略" if is_range else f"14bb {hero} AsKh {line}"
        asyncio.run(manager.send_message(10, message, refresh_token="test"))

    manager.coach_parsed_hand.assert_awaited_once()
    context = manager.coach_parsed_hand.await_args.args[1]
    assert queries[0]["gametype"] == expected
    assert context["gametype"] == expected
    assert context["hero_spots"][0]["params"]["gametype"] == expected


@pytest.mark.parametrize("range_only, expected", [(True, ""), (False, "AA")])
def test_history_distinguishes_legacy_range_from_real_aces(range_only, expected):
    from unittest.mock import AsyncMock, MagicMock
    from database import Database

    raw = {"hero_hand": "AA", "no_hero_hand": range_only}
    snapshot = {"hand_id": "H4062", "expected_json": None, "parsed_json": raw}
    db = Database()
    db.pool = MagicMock()
    conn = db.pool.acquire.return_value.__aenter__.return_value
    conn.fetchrow = AsyncMock(side_effect=[None, snapshot, snapshot])
    assert asyncio.run(db.find_hand(10, "H4062"))["hero_hand"] == expected
    assert asyncio.run(db.get_last_hand(10))["hand"]["hero_hand"] == expected
    assert raw["hero_hand"] == "AA"
