"""Telegram follow-up controls, coaching delivery and scheduled jobs."""

import asyncio
import logging
from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest


@pytest.mark.chat_contract
@pytest.mark.parametrize("text,pending", [
    ("正在打這手，現在要不要跟？", True),
    ("正在打这一把，帮我看 BB 防守", True),
    ("這手進行中，該跟嗎？", True),
    ("手牌還在進行中，SB 全下我該跟嗎？", True),
    ("I am currently in a hand, should I call?", True),
    ("I'm still in this hand. Should I call?", True),
    ("我正在玩德州撲克，BTN 20bb AsKs 能推嗎？", True),
    ("我正在玩德州扑克，BTN 20bb AsKs 能推吗？", True),
    ("我還在玩德撲，BB 20bb 面對全下能跟嗎？", True),
    ("I'm playing this hand right now. Should I call?", True),
    ("昨晚我正在玩德州撲克，拿 AsKs 跟了，請複盤。", False),
    ("我沒有正在玩德州撲克，請分析昨晚這手。", False),
    ("我還在玩電動，幫我看一下昨天的手牌。", False),
    ("我在玩德州撲克的時候會緊張，請複盤昨天的牌。", False),
    ("I'm not playing this hand right now. Can you review it?", False),
    ("I'm playing this hand in the replay. Can you review it?", False),
    ("昨晚我在打牌，BB 拿 AsKs 面對全下，我跟注，請複盤。", False),
    ("昨天，我在打錦標賽，泡沫期被淘汰，想看看那手。", False),
    ("我在打這手牌的時候，覺得能跟注，請複盤。", False),
    ("昨天我在打牌，現在要不要跟？", True),
    ("昨天我在打牌，現在跟還是棄？", True),
    ("昨天\n我在打牌，請快說要不要跟。", True),
    ("昨天複盤完了，我在打牌，BB 要不要跟？", True),
    ("請複盤昨天的牌。這手進行中，該跟嗎？", True),
])
def test_past_context_does_not_override_an_active_hand(text, pending):
    from src.post_session.eligibility import in_play

    assert in_play(text) is pending


@pytest.mark.chat_contract
@pytest.mark.parametrize("image", [False, True])
def test_pending_decision_stops_before_solving_or_reading_the_image(image, offline_session):
    session = offline_session
    session.hand_contexts[1] = {"hand": {"hero_hand": "AhKh"}}
    session.analyze_parsed_hand = AsyncMock(return_value={})
    session._parse_hand_from_image = AsyncMock(return_value=None)
    summary = AsyncMock()
    send = session.send_image_message if image else session.send_message
    inputs = {"user_text": "現在輪到我，用 single size"}
    if image:
        inputs["image_bytes"] = b"image"
    reply = asyncio.run(send(1, **inputs, refresh_token="test", send_gto_callback=summary))
    assert "完成牌局" in reply
    session.analyze_parsed_hand.assert_not_awaited()
    session._parse_hand_from_image.assert_not_awaited()
    summary.assert_not_awaited()


@pytest.mark.chat_contract
@pytest.mark.parametrize("question", [
    "你好", "上週哪個位置損失最多？", "想學量化保護下注的原理，可以給我一段教材嗎？",
    "把這句「single size」翻譯成中文", "不談上一手，想學 single size 是什麼？",
    "不談上一手，請用 solver 查 BTN 20bb 的開池範圍。",
])
def test_standalone_study_does_not_restore_the_last_hand_or_parse_it(question, offline_session):
    session = offline_session
    session.db = AsyncMock()
    session.db.get_last_hand.return_value = None
    session.client.generate_text = AsyncMock(side_effect=AssertionError("parsed a non-hand"))
    session._openai_response = AsyncMock(return_value=SimpleNamespace(output=[], output_text="summary"))
    reply = asyncio.run(session.send_message(1, question, refresh_token="test"))
    assert reply
    assert session.histories[1][0] == ("user", question)
    session.db.get_last_hand.assert_not_awaited()
    session.client.generate_text.assert_not_awaited()


@pytest.mark.chat_contract
@pytest.mark.parametrize("image", [False, True])
def test_invalid_hand_keeps_correction_snapshot_and_stops_coaching(image, offline_session):
    manager = offline_session
    manager.db = AsyncMock()
    manager.db.save_hand_returning_id.return_value = "H24"
    hand = {"hero_hand": "2s2s", "hero_position": "BB", "preflop_actions": "F-R2-F-C"}
    parsed = dict(hand, possible_ft=True) if image else hand
    manager._parse_hand = manager._parse_hand_from_image = AsyncMock(return_value=parsed)
    manager._reparse_if_rules_invalid = AsyncMock(return_value=hand)
    warning = "重複的牌：2s"
    invalid = {"validation": {"hard": [{"code": "DUP_CARD"}], "user_warning": warning}}
    manager.analyze_parsed_hand = AsyncMock(return_value=invalid)
    manager.hand_contexts = {1: invalid}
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
    assert snapshot["coaching_text"] == warning
    assert "classifier_conf" not in snapshot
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
      "FOLLOWUP: 77 混合 call/all-in，什麼情況選 all-in？"],
     ["如果河牌是空白牌怎麼打？", "77 混合 call/all-in，什麼情況選 all-in？"]),
])
def test_followup_markers_never_leak(lines, expected):
    from src.coach.followups import extract_followups

    assert extract_followups("\n".join(["分析內容", *lines])) == ("分析內容", expected)


def _followup_bot_stub(contexts):
    from src.telegram_bot.bot import PokerWizardBot

    from src.poker_session import PokerSession

    session = object.__new__(PokerSession)
    session.hand_contexts, session.pending_images, session.histories = contexts, {}, {}
    session.send_message = AsyncMock(return_value="")
    return PokerWizardBot(session)


@pytest.mark.telegram
@pytest.mark.parametrize("leaked", [False, True])
def test_followups_recover_or_reuse_full_questions(leaked):
    questions = ["如果 CO 3-bet all-in，我們應該用哪些牌跟注，哪些牌改成 4-bet all-in？",
                 "BB 在 flop 面對這個 all-in 的跟注範圍是什麼？", "沒有成牌怎麼辦？"]
    ctx = {
        "hand": {"hero_position": "HJ", "no_hero_hand": not leaked},
        "followup_questions": ["stale"] if leaked else questions,
        "_followup_sent": leaked,
    }
    response = "分析文字"
    if leaked:
        response += "".join(f"\nFOLLOWUP: {q}" for q in questions)
    clean, markup = _followup_bot_stub({5: ctx})._finalize_followups(5, response)
    assert clean == "分析文字"
    assert [(button["callback_data"], button["text"]) for button, in markup["inline_keyboard"]] == [
        (f"fq:{i}", question) for i, question in enumerate(questions)
    ]
    assert ctx["_followup_buttons"]["0"] == questions[0]


@pytest.mark.integration
@pytest.mark.telegram
def test_resilient_status_skips_duplicate_edits():
    from src.telegram_bot.delivery import _ResilientStatus

    message = AsyncMock()
    status = _ResilientStatus(message)
    for _ in range(2):
        asyncio.run(status.edit_text("⏳ 判斷牌型..."))
    message.edit_text.assert_awaited_once()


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
@pytest.mark.parametrize("url", ["https://app.gtowizard.com/solutions?x=1", None])
def test_gto_link_lives_on_summary_card_not_coaching(url):
    ctx = {"hand": {"hero_position": "BB", "hero_hand": "85s"},
           "followup_questions": ["BB 在 turn 的 check-raise 範圍是什麼？"]}
    bot = _followup_bot_stub({7: ctx})
    bot._build_gto_solution_url = lambda _: url
    summary = bot._build_gto_link_markup(7)
    if url:
        assert [button["url"] for button, in summary["inline_keyboard"]] == [url]
    else:
        assert summary is None
    coach = bot._build_followup_markup(7)
    assert all(button.get("url") is None for row in coach["inline_keyboard"] for button in row)


@pytest.mark.integration
@pytest.mark.chat_contract
@pytest.mark.parametrize("cards,actions,text", [
    ("Ah7h", "R2-C-C", "Eff 25bb hj Ah7h ..."),
    ("", "R2", "HJ 開牌範圍是什麼"),
])
def test_text_split_flow_only_sends_card_for_concrete_hands(monkeypatch, offline_session, cards, actions, text):
    from unittest.mock import AsyncMock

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
    offline_session._parse_hand = AsyncMock(return_value=hand)
    offline_session.coach_parsed_hand = AsyncMock(return_value="COACHING REPLY")
    offline_session.extract_deviations = AsyncMock()

    send = AsyncMock()
    result = asyncio.run(offline_session.send_message(999, text, refresh_token="x", send_gto_callback=send))
    assert "COACHING REPLY" in result
    if cards:
        send.assert_awaited_once()
        assert context["text_compact"] in send.await_args.args[0]
    else:
        send.assert_not_called()


@pytest.mark.integration
def test_explicit_command_registration_limits_owner_menu():
    from copy import deepcopy
    from src import main

    menus = {("default", None): [{"command": "report", "description": "Old menu"}]}
    writes = []

    profile = {"description": ""}

    def telegram(method, *, scope=None, commands=None, description=None):
        if method == "getMyDescription":
            return profile.copy()
        if method == "setMyDescription":
            writes.append(method)
            profile["description"] = description
            return True
        scope = scope or {"type": "default"}
        key = (scope["type"], scope.get("chat_id"))
        if method == "getMyCommands":
            return deepcopy(menus.get(key, []))
        writes.append(key)
        if method == "deleteMyCommands":
            menus.pop(key, None)
        else:
            assert method == "setMyCommands"
            menus[key] = deepcopy(commands)
        return True

    private = ("all_private_chats", None)
    owner = ("chat", 42)
    main.register_commands(telegram, "42")
    assert set(menus) == {private, owner}
    base = {cmd["command"] for cmd in menus[private]}
    extended = {cmd["command"] for cmd in menus[owner]}
    assert "/start" in profile["description"]
    assert base == {"start", "help", "clear", "pair", "devices", "revoke", "logout", "live", "lives",
                    "sessions", "review", "queue", "plan", "today", "training", "drill",
                    "drills", "ingest", "fullingest", "schedule"}
    assert extended == base | {"report"}
    assert "settoken" not in extended

    writes.clear()
    main.register_commands(telegram, "42")
    assert not writes

    menus[owner][0]["description"] = "Obsolete text"
    main.register_commands(telegram, "42")
    assert writes == [owner]
    assert menus[owner][0] == menus[private][0]


@pytest.mark.parametrize("raw,expected", [
    ("這手要彩池控制", "這手要控制底池"),
    ("建議控制彩池", "建議控制底池"),
    ("彩池 12bb", "底池 12bb"),
    ("池底 12bb", "底池 12bb"),
    ("這是純唬牌", "這是純詐唬"),
    ("哪些詐唬牌被擋住？", "哪些詐唬牌被擋住？"),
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


@pytest.mark.integration
@pytest.mark.chat_contract
def test_solution_switch_replays_original_hand_without_rewriting_grade(monkeypatch, offline_session):

    hand = {"hero_position": "BTN", "hero_hand": "Ah7h", "effective_bb": 25,
            "preflop_actions": "F-F-R2-F-F-C-F-F", "players_at_table": 8}
    seen = []

    def solve(parsed):
        mode = parsed.get("solution_size", "multi")
        seen.append((mode, parsed["preflop_actions"]))
        return {"hand": dict(parsed, preflop_actions="F-F-R2.1-F-F-C-F-F"),
                "solution_size": mode, "text": "GTO", "text_compact": "GTO"}

    monkeypatch.setattr("src.solver.analyze_hand.analyze_hand_full", solve)
    offline_session._run_followup_chat = AsyncMock(return_value="追問")
    offline_session._parse_hand = AsyncMock(return_value=None)
    offline_session._parse_hand_from_image = AsyncMock(return_value=hand.copy())
    offline_session.coach_parsed_hand = AsyncMock(return_value="分析")
    extract = AsyncMock()
    monkeypatch.setattr("src.hands.deviation_extract.extract_deviations", extract)
    offline_session.db = AsyncMock()
    offline_session.db.save_hand_returning_id.return_value = "H25"

    async def review():
        await offline_session.send_image_message(1, b"image", user_text="用 single size 分析", refresh_token="test")
        offline_session.db.save_snapshot.assert_awaited_once()
        extract.assert_not_awaited()
        await offline_session.send_message(1, "改回 multi size", refresh_token="test")
        await offline_session.send_message(1, "這手換成 single size 看看", refresh_token="test")
        assert offline_session.hand_contexts[1]["hand_id"] == "H25"
        assert offline_session.hand_contexts[1]["solution_size"] == "single"
        offline_session.db.save_hand_returning_id.assert_awaited_once()
        offline_session.db.save_snapshot.assert_awaited_once()
        assert offline_session.db.save_snapshot.await_args.kwargs["coaching_text"] == "分析"
        offline_session._parse_hand_from_image.assert_awaited_once()
        offline_session._parse_hand.return_value = hand.copy()
        offline_session._reparse_if_rules_invalid = AsyncMock(return_value=hand.copy())
        await offline_session.send_message(1, "25bb LJ open 2 BTN Ah7h call", refresh_token="test")
        offline_session._parse_hand.assert_awaited_once()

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
    keyboard = bot._build_followup_markup(42)["inline_keyboard"]
    button = next(b for row in keyboard for b in row if "Single Size" in b["text"])
    update = SimpleNamespace(callback_query=AsyncMock(data=button["callback_data"]),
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
def test_only_free_text_selects_single_automatically(offline_session, source, request_text, expected):

    offline_session.extract_deviations = AsyncMock()
    hand = {"hero_position": "BTN", "hero_hand": "Ah7h", "effective_bb": 25,
            "preflop_actions": "F-F-F-F-F-R2-F-C", "players_at_table": 8,
            "player_stacks": [None, None, None, None, None, 25, None, 50]}
    offline_session._parse_hand = offline_session._parse_hand_from_image = AsyncMock(return_value=hand)
    offline_session._reparse_if_rules_invalid = AsyncMock(return_value=hand)
    offline_session.analyze_parsed_hand = AsyncMock(return_value={"hand": hand})
    offline_session.coach_parsed_hand = AsyncMock(return_value="分析")
    if source == "text":
        asyncio.run(offline_session.send_message(1, request_text, refresh_token="test"))
    else:
        asyncio.run(offline_session.send_image_message(1, b"image", user_text=request_text, refresh_token="test"))
    assert offline_session.analyze_parsed_hand.await_args.args[1].get("solution_size", "multi") == expected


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


@pytest.mark.integration
def test_icm_range_ignores_impossible_off_table_shove():
    from src.hands.parsing import parse_structured_icm_range_query

    assert parse_structured_icm_range_query(
        "ICM FT stack 30/10/8 hero BTN open range, UTG all-in"
    ) is None


@pytest.mark.integration
@pytest.mark.chat_contract
def test_missing_snapshot_is_looked_up_once_per_message(offline_session):
    db = offline_session.db = AsyncMock()
    db.get_last_hand.return_value = None
    offline_session._parse_hand = AsyncMock(return_value=None)
    offline_session._run_followup_chat = AsyncMock(return_value="reply")
    assert asyncio.run(offline_session.send_message(1, "剛才那手怎麼打？", refresh_token="test")) == "reply"
    db.get_last_hand.assert_awaited_once_with(1)


@pytest.mark.chat_contract
@pytest.mark.integration
def test_unavailable_tree_after_parsing_returns_solver_reason(offline_session):
    from src.solver.tree_policy import UnsupportedSolutionSize
    from tests.regression.solver_hands import hand

    parsed = hand("BTN", 25, "F-F-F-F-F-R2-F-C", hero_hand="Ah7h")
    offline_session._parse_hand = AsyncMock(return_value=parsed)
    offline_session.analyze_parsed_hand = AsyncMock(side_effect=UnsupportedSolutionSize("ZERO_RANGE"))
    assert asyncio.run(offline_session.send_message(1, "25bb BTN Ah7h open 2 BB call", refresh_token="x")) == "ZERO_RANGE"


@pytest.mark.telegram
def test_hand_without_model_questions_has_no_canned_followup_buttons():
    ctx = {"hand": {"hero_position": "CO", "hero_hand": "AsJs"}}
    assert _followup_bot_stub({5: ctx})._build_followup_markup(5) is None
