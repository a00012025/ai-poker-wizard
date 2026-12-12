"""Telegram follow-up controls, coaching delivery and scheduled jobs."""

import asyncio
import logging
from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest


@pytest.mark.chat_contract
@pytest.mark.parametrize("image", [False, True])
def test_invalid_hand_keeps_correction_snapshot_and_stops_coaching(image):
    from src.poker_session import PokerSession

    manager = object.__new__(PokerSession)
    manager._logger = logging.getLogger(__name__)
    manager.db = AsyncMock()
    manager.db.save_hand_returning_id.return_value = "H24"
    hand = {"hero_hand": "2s2s", "hero_position": "BB", "preflop_actions": "F-R2-F-C"}
    parsed = dict(hand, __ocr_conf__=0.87, possible_ft=True) if image else hand
    manager._parse_hand = manager._parse_hand_from_image = AsyncMock(return_value=parsed)
    manager._reparse_if_rules_invalid = AsyncMock(return_value=hand)
    warning = "重複的牌：2s"
    invalid = {"validation": {"hard": [{"code": "DUP_CARD"}], "user_warning": warning}}
    manager.analyze_parsed_hand = AsyncMock(return_value=invalid)
    manager.hand_contexts = {1: invalid}
    manager.last_hand_ids = {}
    manager.coach_parsed_hand = AsyncMock()
    manager.extract_deviations = AsyncMock()
    summary = AsyncMock()
    send = manager.send_image_message if image else manager.send_message
    result = asyncio.run(send(
        1, b"image" if image else "BB 2s2s call", refresh_token="test", send_gto_callback=summary,
    ))

    assert warning in result and "H24" in result
    assert 1 not in manager.hand_contexts
    snapshot = manager.db.save_snapshot.await_args.kwargs
    assert snapshot["parsed_json"] == hand
    assert snapshot["classifier_conf"] == (0.87 if image else None)
    assert snapshot["image_data"] == (b"image" if image else None)
    summary.assert_not_called()
    manager.coach_parsed_hand.assert_not_called()
    manager.extract_deviations.assert_not_called()


@pytest.mark.parametrize("lines,expected", [
    ([], []),
    (["FOLLOWUP：全形冒號問題？"], ["全形冒號問題？"]),
    (["- **FOLLOWUP:** 如果 CO 3-bet all-in 要跟哪些牌？"], ["如果 CO 3-bet all-in 要跟哪些牌？"]),
    (["FOLLOWUP: Turn 上對手的範圍是什麼？",
      "FOLLOWUP: 如果我在 turn 跟注，河牌來 K♣，BB 下注半池，該怎麼打？",
      "FOLLOWUP: 這手牌的 EV 如何？"],
     ["Turn 上對手的範圍是什麼？", "如果我在 turn 跟注，河牌來 K♣，BB 下注半池，該怎麼打？", "這手牌的 EV 如何？"]),
    (["FOLLOWUP: 如果河牌是空白牌怎麼打？",
      "FOLLOWUP: 77 混合 call/all-in，什麼情況選 all-in？"], []),
    (["FOLLOWUP: 如果河牌是空白牌怎麼打？",
      "FOLLOWUP: 77 為什麼混合 call/all-in，什麼情況選 all-in？",
      "FOLLOWUP: BB 在 flop 的下注範圍有哪些？"], ["BB 在 flop 的下注範圍有哪些？"]),
])
def test_followup_markers_never_leak(lines, expected):
    from src.coach.followups import extract_followups

    assert extract_followups("\n".join(["分析內容", *lines])) == ("分析內容", expected)


def _followup_bot_stub(contexts):
    from src.telegram_bot.bot import PokerWizardBot

    bot = object.__new__(PokerWizardBot)
    bot.session_manager = SimpleNamespace(
        hand_contexts=contexts,
        pending_images={}, send_message=AsyncMock(return_value=""),
    )
    return bot


@pytest.mark.telegram
def test_finalize_followups_recovers_leaked_lines():
    """Leaked lines must replace an already sent question set."""
    ctx = {
        # Initial analysis already emitted its button set on this hand.
        "hand": {"hero_position": "BB", "hero_hand": "JJ"},
        "_followup_sent": True,
    }
    bot = _followup_bot_stub({5: ctx})

    response = (
        "JJ 在這裡用來抓詐唬，66 用來詐唬。\n\n"
        "FOLLOWUP: BB 在 flop 面對這個 all-in 的跟注範圍是什麼？\n"
        "FOLLOWUP: 如果 Hero 在 flop 跟注，turn 9s，BB 下注半池，該怎麼打？\n"
        "FOLLOWUP: 為什麼像 KJs 這種頂對，跟注頻率遠高於 all-in？"
    )
    clean, markup = bot._finalize_followups(5, response)

    assert "FOLLOWUP" not in clean, "leaked FOLLOWUP lines must be stripped from visible text"
    assert markup is not None, "recovered followups should re-render as buttons"
    assert len(markup.inline_keyboard) == 3, "three recovered questions → three buttons"
    assert markup.inline_keyboard[0][0].callback_data == "fq:0", (
        "buttons use short callback IDs, not Chinese text"
    )
    assert "flop" in markup.inline_keyboard[0][0].text, "button shows the recovered question text"


@pytest.mark.telegram
def test_finalize_followups_noop_when_already_clean():
    """Already-extracted responses pass through unchanged, keeping prior followups."""
    ctx = {
        "hand": {"hero_position": "CO", "hero_hand": "AKs"},
        "followup_questions": ["問題一？", "問題二？", "問題三？"],
    }
    bot = _followup_bot_stub({9: ctx})

    response = "乾淨的分析文字，沒有任何 followup 標記。"
    clean, markup = bot._finalize_followups(9, response)

    assert clean == response, "clean text is unchanged"
    assert markup is not None, "existing followups still render buttons"
    assert len(markup.inline_keyboard) == 3, "three stored questions → three buttons"


@pytest.mark.integration
@pytest.mark.telegram
def test_resilient_status_skips_duplicate_edits():
    from src.telegram_bot.delivery import _ResilientStatus

    message = AsyncMock()
    status = _ResilientStatus(message)
    for _ in range(2):
        asyncio.run(status.edit_text("⏳ 判斷牌型..."))
    message.edit_text.assert_awaited_once()


@pytest.mark.telegram
def test_followup_markup_for_no_hero_uses_callback_ids():
    """Telegram follow-ups: no-hero range spots still get buttons without truncating callback data."""
    long_q = "如果 CO 3-bet all-in，我們應該用哪些牌跟注，哪些牌改成 4-bet all-in？"
    ctx = {
        "hand": {
            "hero_position": "HJ",
            "hero_hand": "AA",
            "no_hero_hand": True,
        },
        "followup_questions": [long_q],
    }
    bot = _followup_bot_stub({123: ctx})

    markup = bot._build_followup_markup(123)

    assert markup is not None, "no-hero range analysis should still render follow-up buttons"
    button = markup.inline_keyboard[0][0]
    assert button.text == long_q, "button text should show the full question"
    assert button.callback_data == "fq:0", "callback_data should be an ID, not truncated Chinese text"
    assert ctx["_followup_buttons"]["0"] == long_q, "full question should be stored in context"


@pytest.mark.integration
@pytest.mark.telegram
@pytest.mark.chat_contract
def test_followup_button_marks_question_as_authoritative_followup():
    """H3865. An explicit button must bypass hand parsing."""
    question = "HJ ATo 採取 Limp 後，面對 BTN all-in 的 exact combo 策略是什麼？"
    bot = _followup_bot_stub({42: {"_followup_buttons": {"0": question}}})
    bot.log = logging.getLogger(__name__)
    bot._get_user_refresh_token = AsyncMock(return_value="token")
    update = SimpleNamespace(
        callback_query=AsyncMock(data="fq:0"), effective_chat=SimpleNamespace(id=42),
        effective_user=SimpleNamespace(id=7),
    )
    asyncio.run(bot.handle_followup_button(update, SimpleNamespace(bot=AsyncMock())))
    send = bot.session_manager.send_message
    send.assert_awaited_once()
    assert send.await_args.args[:2] == (42, question)
    assert send.await_args.kwargs["force_followup"] is True


@pytest.mark.telegram
def test_gto_link_lives_on_summary_card_not_coaching():
    """"Open in GTO Wizard" button rides the 📋 summary card, not the coaching reply."""
    ctx = {
        "hand": {"hero_position": "BB", "hero_hand": "85s"},
        "followup_questions": ["BB 在 turn 的 check-raise 範圍是什麼？"],
    }
    bot = _followup_bot_stub({7: ctx})
    # Avoid the network resolver — pin the deep-link URL.
    bot._build_gto_solution_url = lambda c: "https://app.gtowizard.com/solutions?x=1"

    # Summary card: a single GTO Wizard link button, no follow-up buttons.
    link_markup = bot._build_gto_link_markup(7)
    assert link_markup is not None, "summary card should carry the GTO link"
    assert len(link_markup.inline_keyboard) == 1, "summary card has exactly one button row"
    btn = link_markup.inline_keyboard[0][0]
    assert "GTO Wizard" in btn.text
    assert btn.url == "https://app.gtowizard.com/solutions?x=1"

    # Coaching reply (image flow): follow-up buttons only, no GTO link.
    coach_markup = bot._build_followup_markup(7, include_gto_link=False)
    assert coach_markup is not None, "coaching reply still renders follow-up buttons"
    texts = [b.text for row in coach_markup.inline_keyboard for b in row]
    assert all("GTO Wizard" not in t for t in texts), "coaching reply must NOT carry the GTO Wizard link"


@pytest.mark.telegram
def test_gto_link_markup_none_without_url():
    """No deep-link buildable → no summary-card button (graceful)."""
    ctx = {"hand": {"hero_position": "BB", "hero_hand": "85s"}}
    bot = _followup_bot_stub({9: ctx})
    bot._build_gto_solution_url = lambda c: None
    assert bot._build_gto_link_markup(9) is None, "no URL → no markup, never raises"


@pytest.mark.integration
@pytest.mark.chat_contract
@pytest.mark.parametrize("cards,actions,text", [
    ("Ah7h", "R2-C-C", "Eff 25bb hj Ah7h ..."),
    ("", "R2", "HJ 開牌範圍是什麼"),
])
def test_text_split_flow_only_sends_card_for_concrete_hands(monkeypatch, cards, actions, text):
    from unittest.mock import AsyncMock
    from src.poker_session import PokerSession

    hand = {
        "hero_position": "HJ", "hero_hand": cards, "no_hero_hand": not cards,
        "preflop_actions": actions, "effective_bb": 25,
        "streets": [{"board": "TdJhQc", "actions": [{"position": "HJ", "action": "X"}]}],
    }
    context = {
        "text": "FULL GTO TEXT", "text_compact": "GTO CARD",
        "no_hero_hand": not cards, "hand": hand,
    }
    monkeypatch.setattr("src.solver.analyze_hand.analyze_hand_full", lambda _: context)
    session = object.__new__(PokerSession)
    session._logger = logging.getLogger(__name__)
    session.hand_contexts = {}
    session.histories = {}
    session.last_hand_ids = {}
    session.pending_images = {}
    session.db = None
    session.model = session.parse_model = "test"
    session._parse_hand = AsyncMock(return_value=hand)
    session.coach_parsed_hand = AsyncMock(return_value="COACHING REPLY")
    for name in ("_save_usage", "_save_snapshot", "extract_deviations", "_update_snapshot_coaching"):
        setattr(session, name, AsyncMock(return_value=None))
    session._setup_user_token = session._clear_user_token = lambda *a, **k: None

    send = AsyncMock()
    result = asyncio.run(session.send_message(999, text, refresh_token="x", send_gto_callback=send))
    assert "COACHING REPLY" in result
    if cards:
        send.assert_awaited_once()
        assert context["text_compact"] in send.await_args.args[0]
    else:
        send.assert_not_called()


@pytest.mark.integration
def test_scheduled_jobs_days_and_times(monkeypatch):
    import asyncio
    from datetime import datetime, timedelta
    from types import SimpleNamespace
    from unittest.mock import AsyncMock
    from zoneinfo import ZoneInfo

    from telegram.ext import JobQueue
    from src import main

    monkeypatch.delenv("SUPABASE_CONN", raising=False)
    monkeypatch.setenv("OCR_ENABLED", "false")
    monkeypatch.setattr(main, "db", SimpleNamespace(pool=object()))
    queue = JobQueue()
    monkeypatch.setenv("ADMIN_CHAT_ID", "42")
    bot = AsyncMock()
    asyncio.run(main.post_init(SimpleNamespace(job_queue=queue, bot=bot)))
    public, owner = bot.set_my_commands.await_args_list
    assert "lives" not in {cmd.command for cmd in public.args[0]}
    assert "lives" in {cmd.command for cmd in owner.args[0]}
    assert owner.kwargs["scope"].chat_id == 42

    tz = ZoneInfo("Asia/Taipei")
    now = datetime(2026, 5, 13, 12, tzinfo=tz)  # Wednesday
    daily = {j.name: j for j in queue.jobs() if j.name != "ingest_request_poller"}
    assert set(daily) == {"daily_ledger_ingest", "weekly_scorecard"}
    for name, callback, day, hour, interval in [
        ("daily_ledger_ingest", main._daily_ledger_ingest_job, 14, 5, 1),
        ("weekly_scorecard", main._weekly_scorecard_job, 17, 21, 7),
    ]:
        job = daily[name]
        assert job.callback is callback
        first = job.trigger.get_next_fire_time(None, now)
        assert first == datetime(2026, 5, day, hour, tzinfo=tz)
        for _ in range(7 // interval):
            following = job.trigger.get_next_fire_time(first, first)
            assert following == first + timedelta(days=interval)
            first = following


@pytest.mark.parametrize("raw,expected", [
    ("這手要彩池控制", "這手要控制底池"),
    ("建議控制彩池", "建議控制底池"),
    ("彩池 12bb", "底池 12bb"),
    ("池底 12bb", "底池 12bb"),
    ("這是純唬牌", "這是純詐唬"),
    ("用 c-bet 施壓", "用 cbet 施壓"),
    ("C-Bet 30%", "cbet 30%"),
    ("牌面 Ad♠️8h♥️2c☘️，手牌 Jh♥️Ts♠️", "牌面 A🔷8♥️2☘️，手牌 J♥️T♠️"),
    ("彩池控制讓對手唬牌 c-bet", "控制底池讓對手詐唬 cbet"),
])
def test_normalization_preserves_suit_codes_and_is_idempotent(raw, expected):
    from src.coach.prompts import _normalize_terms

    assert _normalize_terms(raw) == _normalize_terms(expected) == expected


def test_ambiguous_poker_terms_pass_through():
    from src.coach.prompts import _normalize_terms

    for text in ("放棄這條線", "精彩的一手", "底池 8bb", "看牌面很濕",
                 "river 很危險", "他的 range 很寬", "equity 不夠", "cbet 兩次", ""):
        assert _normalize_terms(text) == text


def _queue_drill_row(**over):
    """A minimal pending drill-queue Record-shaped dict for _queue_payload."""
    base = dict(
        kind="drill", id=1, label=None,
        spot_leaf="flop:3bet:EPvSB:IP:vs_bet",
        spot_category="flop:3bet:EPvSB:IP",
        status="pending", n_sources=1, added_by="auto",
        total_ev_loss_bb=0.0, ref_hand_id="h", drill_url=None,
        review_anchor_url=None, review_anchor_street=None,
        hero_cat=None, villain_cat=None, ip_oop="IP", hero_pos="EP",
        bias_direction=None, bias_n=None, bias_ev_loss_bb=None, bias_share=None)
    base.update(over)
    return base


@pytest.mark.telegram
def test_queue_payload_marks_manual_add():
    """A manually-added drill (added_by='manual', threshold-free) renders a
    「（手動加入）」 tag so a genuine 0.0bb non-leak spot isn't misread as a
    miscalculation; auto-detected leaks stay untagged."""
    from src.telegram_bot.queue_views import _queue_payload

    manual = _queue_drill_row(id=77, added_by="manual", total_ev_loss_bb=0.0)
    auto = _queue_drill_row(id=39, added_by="auto",
                            total_ev_loss_bb=9.9, n_sources=5)
    html, _ = _queue_payload([manual, auto], total=2)
    lines = html.split("\n")
    manual_line = next(l for l in lines if "累計損失 0.0bb" in l)
    auto_line = next(l for l in lines if "累計損失 9.9bb" in l)
    assert "（手動加入）" in manual_line, "manual add must be tagged"
    assert "（手動加入）" not in auto_line, "auto leak must stay untagged"


@pytest.mark.integration
@pytest.mark.chat_contract
def test_solution_switch_replays_original_hand_without_rewriting_grade(monkeypatch):
    from src.poker_session import PokerSession

    hand = {"hero_position": "BTN", "hero_hand": "Ah7h", "effective_bb": 25,
            "preflop_actions": "F-F-R2-F-F-C-F-F", "players_at_table": 8}
    seen = []

    def solve(parsed):
        mode = parsed.get("solution_size", "multi")
        seen.append((mode, parsed["preflop_actions"]))
        return {"hand": dict(parsed, preflop_actions="F-F-R2.1-F-F-C-F-F"),
                "solution_size": mode, "text": "GTO", "text_compact": "GTO"}

    monkeypatch.setattr("src.solver.analyze_hand.analyze_hand_full", solve)
    session = object.__new__(PokerSession)
    session._logger = logging.getLogger(__name__)
    session.hand_contexts, session.pending_images, session.last_hand_ids = {}, {}, {}
    session.coach_narrator_model = "test"
    session._run_followup_chat = AsyncMock(return_value="追問")
    session._setup_user_token = session._clear_user_token = lambda *_: None
    session._parse_hand = AsyncMock(return_value=None)
    session._parse_hand_from_image = AsyncMock(return_value=hand.copy())
    session.coach_parsed_hand = AsyncMock(return_value="分析")
    session._save_usage = AsyncMock()
    extract = AsyncMock()
    monkeypatch.setattr("src.hands.deviation_extract.extract_deviations", extract)
    session.db = AsyncMock()
    session.db.save_hand_returning_id.return_value = "H25"

    async def review():
        await session.send_image_message(1, b"image", user_text="用 single size 分析", refresh_token="test")
        await asyncio.sleep(0)
        extract.assert_not_awaited()
        await session.send_message(1, "改回 multi size", refresh_token="test")
        await session.send_message(1, "這手換成 single size 看看", refresh_token="test")
        assert session.hand_contexts[1]["hand_id"] == "H25"
        assert session.hand_contexts[1]["solution_size"] == "single"
        session.db.save_hand_returning_id.assert_awaited_once()
        session.db.save_snapshot.assert_awaited_once()
        session.db.update_snapshot_coaching.assert_awaited_once()
        session._parse_hand_from_image.assert_awaited_once()
        session._parse_hand.return_value = hand.copy()
        session._reparse_if_rules_invalid = AsyncMock(return_value=hand.copy())
        await session.send_message(1, "25bb LJ open 2 BTN Ah7h call", refresh_token="test")
        session._parse_hand.assert_awaited_once()

    asyncio.run(review())
    assert seen == [(mode, hand["preflop_actions"]) for mode in ("single", "multi", "single", "multi")]


@pytest.mark.telegram
@pytest.mark.chat_contract
def test_solution_button_belongs_to_one_analysis():
    hand = {"hero_position": "BTN", "hero_hand": "Ah7h", "players_at_table": 8}
    ctx = {"hand": hand, "original_hand": hand, "solution_size": "multi"}
    bot = _followup_bot_stub({42: ctx})
    bot.log = logging.getLogger(__name__)
    bot._get_user_refresh_token = AsyncMock(return_value="token")
    keyboard = bot._build_followup_markup(42).inline_keyboard
    button = next(b for row in keyboard for b in row if "Single Size" in b.text)
    update = SimpleNamespace(callback_query=AsyncMock(data=button.callback_data),
                             effective_chat=SimpleNamespace(id=42), effective_user=SimpleNamespace(id=7))
    context = SimpleNamespace(bot=AsyncMock())
    asyncio.run(bot.handle_followup_button(update, context))
    send = bot.session_manager.send_message
    assert "Single Size" in send.await_args.args[1]
    bot.session_manager.hand_contexts[42] = {"hand": hand, "solution_size": "multi"}
    asyncio.run(bot.handle_followup_button(update, context))
    send.assert_awaited_once()


@pytest.mark.parametrize("request_text, expected", [
    ("25bb LJ open 2 BTN call，用 Single Size 解", "single"),
    ("用 single 分析這手", "single"),
    ("改回 multi size", "multi"),
    ("這手換成單一尺寸", "single"),
    ("single raised pot 怎麼打？", None),
    ("single size 和 multi size 的差別？", None),
])
def test_requested_solution_size(request_text, expected):
    from src.hands.parsing import requested_solution_size

    assert requested_solution_size(request_text) == expected


@pytest.mark.integration
@pytest.mark.chat_contract
@pytest.mark.parametrize("source,request_text,expected", [
    ("text", "25bb BTN has 25bb BB has 50bb", "single"),
    ("text", "25bb BTN has 25bb BB has 50bb 用 Multi Size", "multi"),
    ("image", "", "multi"),
])
def test_only_free_text_selects_single_automatically(source, request_text, expected):
    from src.poker_session import PokerSession

    session = object.__new__(PokerSession)
    session._logger = logging.getLogger(__name__)
    session.hand_contexts = {}
    session.db = None
    session._save_usage = session._save_snapshot = session.extract_deviations = AsyncMock()
    hand = {"hero_position": "BTN", "hero_hand": "Ah7h", "effective_bb": 25,
            "preflop_actions": "F-F-F-F-F-R2-F-C", "players_at_table": 8,
            "player_stacks": [None, None, None, None, None, 25, None, 50]}
    session._parse_hand = session._parse_hand_from_image = AsyncMock(return_value=hand)
    session._reparse_if_rules_invalid = AsyncMock(return_value=hand)
    session.analyze_parsed_hand = AsyncMock(return_value={"hand": hand})
    session.coach_parsed_hand = AsyncMock(return_value="分析")
    if source == "text":
        asyncio.run(session.send_message(1, request_text, refresh_token="test"))
    else:
        asyncio.run(session.send_image_message(1, b"image", user_text=request_text, refresh_token="test"))
    assert session.analyze_parsed_hand.await_args.args[1].get("solution_size", "multi") == expected


@pytest.mark.telegram
def test_unbound_size_button_has_callback_message_for_token_gate():
    bot = _followup_bot_stub({})
    message = AsyncMock()
    bot.db = None
    update = SimpleNamespace(
        message=None, callback_query=SimpleNamespace(message=message), effective_user=SimpleNamespace(id=7),
    )
    handle = AsyncMock()
    asyncio.run(bot._handle_authenticated(update, None, handle))
    handle.assert_not_awaited()
    assert "/pair" in message.reply_text.await_args.args[0]
