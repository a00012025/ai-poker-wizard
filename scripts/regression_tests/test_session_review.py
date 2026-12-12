"""Regression tests for the session 復盤 renderer (scripts/session_review.py).

Pure-function tests on render_tg — no DB, no network. Guards the North Star
invariants that live in the message shape: EV-weighted single-session facts,
no trend verdict / no percentile, deliberate per-item enqueue (no 全部排入),
and Telegram-safe callback_data.
"""
import asyncio
import logging
import threading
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


def test_session_review_decision_depth_prefers_solver_effective_stack():
    assert_eq(sr._decision_display_depth({
        "preflop_depth_bb": 50.832, "played_depth_bb": 50.832, "solver_depth_bb": 12.0,
    }), 12.0)
    assert_eq(sr.depth_label(sr._decision_display_depth({
        "preflop_depth_bb": 50.832, "played_depth_bb": 50.832, "solver_depth_bb": 12.0,
    })), "有效 12bb")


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


def test_online_session_coach_uses_enriched_verified_teaching_path():
    """The review Coach button must use the same grounded initial-coach path
    as normal hand analysis, including response-node enrichment while the
    per-user GTOW token is still bound.
    """
    from telegram_bot.bot import PokerWizardBot
    import analyze_hand

    captured = {}
    worker_threads = []

    class SessionManager:
        def __init__(self):
            self.hand_contexts = {}
            self.pending_images = {}

        async def analyze_parsed_hand(self, chat_id, hand, **kwargs):
            captured["analyze_kwargs"] = kwargs
            worker_threads.append(threading.get_ident())
            context = {"text": "已驗證 solver 事實", "hand": hand, "validation": {}}
            context["_teaching_digest"] = {"enriched": True}
            self.hand_contexts[chat_id] = context
            return context

        async def coach_parsed_hand(
                self, chat_id, context, *, hand_description, user_text,
                source_instruction, **kwargs):
            captured["hand_description"] = hand_description
            captured["source_instruction"] = source_instruction
            captured["verified_context"] = context
            captured["user_text"] = user_text
            captured["kwargs"] = kwargs
            response = "教練文字\nFOLLOWUP: 為什麼？"
            clean, followups = ("教練文字", ["為什麼？"])
            self.hand_contexts[chat_id]["followup_questions"] = followups
            return clean

    bot = PokerWizardBot.__new__(PokerWizardBot)
    bot.session_manager = SessionManager()
    main_thread = threading.get_ident()
    result = asyncio.run(bot._analyze_online_parsed_hand(
        10, 20, "online-hand-1",
        {"hero_position": "CO", "hero_hand": "AsKs",
         "effective_bb": 30, "players_at_table": 8,
         "preflop_actions": "F-F-R2", "streets": []},
        None, "refresh-token"))

    assert_in("教練文字", result)
    assert_in("Hero CO A♠️K♠️", captured["hand_description"])
    assert_in("不要重新解析或改寫動作", captured["source_instruction"])
    assert_eq(captured["verified_context"]["_teaching_digest"], {"enriched": True})
    assert_in("online-hand-1", captured["user_text"])
    assert_eq(captured["analyze_kwargs"], {"user_id": 20, "refresh_token": "refresh-token"})
    assert_eq(bot.session_manager.hand_contexts[10]["followup_questions"], ["為什麼？"])


def test_online_session_coach_acks_before_cache_rebuild_and_survives_expired_ack():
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

    old_resolve, old_compute = sr.resolve_session_key, sr.compute
    sr.resolve_session_key, sr.compute = fake_resolve, fake_compute
    try:
        try:
            asyncio.run(bot.handle_live_button(update, context))
        except StopAfterRebuild:
            pass
        else:
            raise AssertionError("cold-cache rebuild sentinel was not reached")
    finally:
        sr.resolve_session_key, sr.compute = old_resolve, old_compute

    assert_eq(events, ["answer", "resolve", "compute"])


def test_recent_online_sessions_are_newest_first_and_bounded():
    class Conn:
        async def fetch(self, sql, *args):
            assert_in("FROM ledger_sessions", sql)
            assert_in("ORDER BY ended_at DESC", sql)
            assert_in("LIMIT $1", sql)
            assert_eq(args, (8,))
            return [{
                "id": 42,
                "started_at": datetime(2026, 7, 14, 12, 14, tzinfo=timezone.utc),
                "ended_at": datetime(2026, 7, 14, 15, 47, tzinfo=timezone.utc),
                "duration_min": 213,
                "tournaments": ["t1", "t2"],
                "max_concurrent_tables": 2,
                "hands_count": 283,
            }]

    sessions = asyncio.run(sr.list_recent_sessions(Conn(), 8))
    assert_eq(len(sessions), 1)
    assert_eq(sessions[0]["id"], 42)
    assert_eq(sessions[0]["hands_count"], 283)


def test_recent_online_sessions_payload_uses_stable_resend_keys():
    from telegram_bot.bot import _recent_online_sessions_payload

    session = {
        "id": 42,
        "started_at": datetime(2026, 7, 14, 12, 14, tzinfo=timezone.utc),
        "ended_at": datetime(2026, 7, 14, 15, 47, tzinfo=timezone.utc),
        "duration_min": 213,
        "tournaments": ["t1", "t2"],
        "max_concurrent_tables": 2,
        "hands_count": 283,
    }
    html, buttons = _recent_online_sessions_payload([session])
    stable_key = sr.session_callback_key(session)

    assert_in("最近線上 Sessions", html)
    assert_in("7/14 20:14–23:47", html)
    assert_in("283 手", html)
    assert_in("2 桌", html)
    assert_eq(buttons[0][0]["callback_data"], f"ors:{stable_key}")
    assert_not_in(":42", buttons[0][0]["callback_data"])


def test_online_sessions_command_lists_resend_buttons():
    from telegram_bot.bot import PokerWizardBot

    class Pool:
        async def fetch(self, _sql, *_args):
            return [{
                "id": 42,
                "started_at": datetime(2026, 7, 14, 12, 14,
                                       tzinfo=timezone.utc),
                "ended_at": datetime(2026, 7, 14, 15, 47,
                                     tzinfo=timezone.utc),
                "duration_min": 213,
                "tournaments": ["t1", "t2"],
                "max_concurrent_tables": 2,
                "hands_count": 283,
            }]

    class Message:
        text = "/sessions"
        sent = []

        async def reply_text(self, *args, **kwargs):
            self.sent.append((args, kwargs))

    bot = object.__new__(PokerWizardBot)
    bot.admin_chat_id = 556028753
    bot.db = SimpleNamespace(pool=Pool())
    bot.log = logging.getLogger("test-online-sessions-command")
    bot._user_label = lambda _update: "owner"
    update = SimpleNamespace(
        effective_user=SimpleNamespace(id=556028753),
        effective_chat=SimpleNamespace(id=99),
        message=Message(),
    )
    asyncio.run(bot.online_sessions_command(update, SimpleNamespace()))

    html = update.message.sent[0][0][0]
    assert_in("最近線上 Sessions", html)
    assert_in("283 手", html)
    markup = update.message.sent[0][1]["reply_markup"].to_dict()
    buttons = [b for row in markup["inline_keyboard"] for b in row]
    assert_true(any(b.get("callback_data", "").startswith("ors:")
                    for b in buttons))


def test_recent_online_session_button_sends_fresh_summary():
    from telegram_bot.bot import PokerWizardBot

    session = {
        "id": 42,
        "started_at": datetime(2026, 7, 14, 12, 14, tzinfo=timezone.utc),
        "ended_at": datetime(2026, 7, 14, 15, 47, tzinfo=timezone.utc),
        "duration_min": 213,
        "tournaments": ["t1"],
        "max_concurrent_tables": 1,
        "hands_count": 283,
    }
    data = _sample()
    stable_key = sr.session_callback_key(session)
    captured = {}

    async def fake_resolve(_conn, key):
        assert_eq(key, stable_key)
        return session

    async def fake_compute(_conn, resolved, user_id=None):
        assert_eq(resolved, session)
        captured["compute_user_id"] = user_id
        return data

    class Query:
        data = f"ors:{stable_key}"
        answers = []

        async def answer(self, text=None):
            self.answers.append(text)

    class TgBot:
        async def send_message(self, *args, **kwargs):
            captured["send"] = (args, kwargs)

    old_resolve, old_compute = sr.resolve_session_key, sr.compute
    sr.resolve_session_key, sr.compute = fake_resolve, fake_compute
    try:
        bot = object.__new__(PokerWizardBot)
        bot.admin_chat_id = 556028753
        bot.db = SimpleNamespace(pool=object())
        bot.log = logging.getLogger("test-online-session-resend")
        context = SimpleNamespace(
            bot=TgBot(), application=SimpleNamespace(bot_data={}))
        update = SimpleNamespace(
            callback_query=Query(),
            effective_user=SimpleNamespace(id=556028753),
            effective_chat=SimpleNamespace(id=99),
        )
        asyncio.run(bot.handle_live_button(update, context))
    finally:
        sr.resolve_session_key, sr.compute = old_resolve, old_compute

    assert_eq(captured["compute_user_id"], 556028753)
    assert_eq(update.callback_query.answers, [None])
    assert_eq(captured["send"][0][0], 99)
    assert_in("這場復盤", captured["send"][0][1])
    assert_true(stable_key in context.application.bot_data["srev"])


def test_session_review_top_decisions_use_one_joined_query_without_dead_drill_work():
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
                "played_depth_bb": 20.0, "solver_depth_bb": 20.0,
                "hero_hand": "7d7c", "boards": "", "raw_path": "detail.json.gz",
                "preflop_depth_bb": 20.0,
                "source_hands": [{"hand_id": "hand-1", "street": "preflop",
                                  "decision_idx": 0, "ev_loss_bb": 0.419,
                                  "taken_code": "AI", "best_code": "C",
                                  "src": "online"}],
            }]

        async def fetchrow(self, *_args):
            raise AssertionError("top decisions must not issue per-row fetchrow queries")

    async def dead_drill_builder(*_args, **_kwargs):
        raise AssertionError("decision Trainer URL is unused and must not be built")

    old_drill = sr.qf.queue_drill_url_from_sources
    old_urls = sr.qf.gtow_analyze_hands_urls
    old_label = sr.qf.review_label
    old_action = sr.decision_action_context
    old_study = sr._decision_study_link
    try:
        sr.qf.queue_drill_url_from_sources = dead_drill_builder
        sr.qf.gtow_analyze_hands_urls = lambda _ids: [("https://example/analyze", [])]
        sr.qf.review_label = lambda _row: "review"
        sr.decision_action_context = lambda _row: {
            "action_line": "All-in→應Call", "street_lines": [], "is_real_hu": False}
        sr._decision_study_link = lambda _row, _user_id=None: {
            "url": "https://example/study", "rare_line": False,
            "line_frequency": 0.25,
        }
        out = asyncio.run(sr._decision_items(Conn(), 42, user_id=7))
    finally:
        sr.qf.queue_drill_url_from_sources = old_drill
        sr.qf.gtow_analyze_hands_urls = old_urls
        sr.qf.review_label = old_label
        sr.decision_action_context = old_action
        sr._decision_study_link = old_study

    assert_eq(len(calls), 1)
    assert_eq(calls[0][1], (42,))
    assert_in("JOIN ledger_hands h", calls[0][0])
    assert_in("h.hero_hand", calls[0][0])
    assert_eq(out[0]["combo"], "7🔷7☘️")
    assert_eq(out[0]["drill_url"], None)
    assert_eq(out[0]["enqueue_item"]["drill_url"], "https://example/analyze")


def test_session_review_session_membership_index_migration_exists():
    migration = (sr.ROOT / "supabase/migrations" /
                 "20260809130000_ledger_hands_session_index.sql").read_text()
    assert_in("idx_ledger_hands_session", migration)
    assert_in("ledger_hands(session_id)", migration)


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
def test_hh_hand_analysis_uses_public_parsed_hand_boundaries(range_only):
    """HH detail coaching must consume parsed HH data through public session APIs."""
    import telegram_bot.bot as botmod
    from telegram_bot.bot import PokerWizardBot

    calls = {}

    class SessionManager:
        db = None
        last_hand_ids = {10: "H4060"}

        async def analyze_parsed_hand(self, chat_id, hand, **kwargs):
            calls["analyze"] = (chat_id, hand, kwargs)
            return {"text": "solver facts", "validation": {}}

        async def coach_parsed_hand(self, chat_id, context, **kwargs):
            calls["coach"] = (chat_id, context, kwargs)
            return "coach reply"

    class TypingLoop:
        def __init__(self, _chat):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, *_args):
            return None

    class Message:
        chat = object()

        def __init__(self):
            self.replies = []

        async def reply_text(self, text, **kwargs):
            self.replies.append((text, kwargs))

    msg = Message()
    update = SimpleNamespace(
        effective_chat=SimpleNamespace(id=10),
        effective_user=SimpleNamespace(id=20),
        message=msg,
    )
    hand = {
        "hand_id": "HH1", "gametype": "MTTGeneral", "effective_bb": 25,
        "hero_position": "CO", "hero_hand": "AsKs", "num_players": 8,
        "preflop_actions": "F-F-R2", "streets": [],
        "tournament_type": "icm", "players_at_table": 6, "no_hero_hand": range_only,
    }
    bot = PokerWizardBot.__new__(PokerWizardBot)
    bot.session_manager = SessionManager()
    bot.log = logging.getLogger("test")
    bot._user_label = lambda _update: "test-user"
    bot._get_user_refresh_token = lambda _user_id: asyncio.sleep(0, result="refresh")
    def capture_markup(_chat_id, **kwargs):
        calls["markup_kwargs"] = kwargs
        return None

    bot._build_followup_markup = capture_markup

    async def no_pending_images(*_args):
        calls["flushed"] = True

    bot._send_pending_range_images = no_pending_images
    old_typing = botmod._TypingLoop
    try:
        botmod._TypingLoop = TypingLoop
        asyncio.run(bot._analyze_hh_hand(update, hand, "user asks"))
    finally:
        botmod._TypingLoop = old_typing

    assert_eq(calls["analyze"], (
        10,
        hand,
        {"user_id": 20, "refresh_token": "refresh"},
    ))
    coach_kwargs = calls["coach"][2]
    assert_eq(calls["coach"][0], 10)
    assert_eq(calls["coach"][1]["text"], "solver facts")
    assert_eq(bot.session_manager.last_hand_ids[10], "HH1")
    assert_in("6人", coach_kwargs["hand_description"])
    if range_only:
        assert_not_in("A♠️K♠️", coach_kwargs["hand_description"])
    else:
        assert_in("Hero CO A♠️K♠️", coach_kwargs["hand_description"])
    assert_in("已解析的穩定手牌資料", coach_kwargs["source_instruction"])
    assert_eq(coach_kwargs["user_id"], 20)
    assert_eq(coach_kwargs["refresh_token"], "refresh")
    assert_eq(calls["markup_kwargs"], {"include_drill": True})
    assert_true(any("coach reply" in text for text, _kwargs in msg.replies))
    assert_true(calls["flushed"])


def test_image_message_uses_public_parsed_hand_boundaries():
    """Image entry parses once, then analyzes/coaches through public boundaries."""
    from gemini_session import GeminiSessionManager

    calls = []
    manager = GeminiSessionManager.__new__(GeminiSessionManager)
    manager._logger = logging.getLogger("test")
    manager.db = None
    manager.image_parse_model = "image-model"
    manager.last_hand_ids = {}
    manager.hand_contexts = {}

    parsed = {
        "gametype": "MTTGeneral", "effective_bb": 30,
        "hero_position": "BTN", "hero_hand": "AhKh",
        "preflop_actions": "F-F-R2", "streets": [],
    }

    async def parse_hand(chat_id, image_bytes, mime_type, **kwargs):
        calls.append(("parse", chat_id, image_bytes, mime_type, kwargs))
        return dict(parsed)

    async def analyze(chat_id, hand, **kwargs):
        calls.append(("analyze", chat_id, hand, kwargs))
        return {"text": "solver facts", "text_compact": "compact facts", "validation": {}}

    async def coach(chat_id, context, **kwargs):
        calls.append(("coach", chat_id, context, kwargs))
        return "coach text"

    async def noop(*args, **kwargs):
        calls.append(("noop", args, kwargs))

    manager._parse_hand_from_image = parse_hand
    manager.analyze_parsed_hand = analyze
    manager.coach_parsed_hand = coach
    manager._save_snapshot = noop
    manager._update_snapshot_coaching = noop
    manager.extract_deviations = noop
    manager._save_usage = noop
    manager._hard_validation_stop_message = lambda _context: None
    manager._chat = lambda *_args, **_kwargs: (_ for _ in ()).throw(
        AssertionError("image hand should not fall back to text chat"))

    statuses = []
    gto_messages = []

    async def status(text):
        statuses.append(text)

    async def send_gto(text):
        gto_messages.append(text)

    result = asyncio.run(manager.send_image_message(
        10, b"image", user_text="caption", status_callback=status,
        send_gto_callback=send_gto, user_id=20, refresh_token="refresh"))

    assert_in("coach text", result)
    assert_eq(gto_messages, ["compact facts"])
    assert_true(any("辨識完成" in text for text in statuses))
    analyze_call = next(call for call in calls if call[0] == "analyze")
    assert_eq(analyze_call[1:], (10, parsed, {"user_id": 20, "refresh_token": "refresh"}))
    coach_call = next(call for call in calls if call[0] == "coach")
    assert_eq(coach_call[1], 10)
    assert_eq(coach_call[2]["text"], "solver facts")
    assert_in("Hero BTN A♥️K♥️", coach_call[3]["hand_description"])
    assert_in("已解析的穩定手牌資料", coach_call[3]["source_instruction"])
    assert_eq(coach_call[3]["user_id"], 20)
    assert_eq(coach_call[3]["refresh_token"], "refresh")


@pytest.mark.parametrize("source,hero,line,expected", [
    ("text", "SB", "F-F-F-F-F-F-F-F", "MTTGeneral"),
    ("image", "SB", "F-F-F-F-F-F-R3-F", "MTTGeneral"),
    ("text", "BB", "F-F-F-F-F-F-C-X", "MTTGeneral"),
    ("image", "BB", "F-F-F-F-F-F-R3-F", "MTTGeneral"),
    ("text", "SB", "F-F-F-F-F-R2-F-F", "MTTMRonlyGeneral"),
    ("image", "BB", "F-F-F-F-F-R2-F-F", "MTTMRonlyGeneral"),
])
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
