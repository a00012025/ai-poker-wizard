import asyncio
import logging
from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest

pytestmark = pytest.mark.chat_contract


class FakeStatus:
    def __init__(self):
        self.deleted = False
        self.edits = []

    async def edit_text(self, text, **kwargs):
        self.edits.append(text)

    async def delete(self):
        self.deleted = True


class NoopTyping:
    def __init__(self, chat):
        self.chat = chat

    async def __aenter__(self):
        return self

    async def __aexit__(self, *args):
        return None


def _bot(session_manager):
    from src.telegram_bot.bot import PokerWizardBot

    bot = object.__new__(PokerWizardBot)
    bot.session_manager = session_manager
    bot.log = logging.getLogger("test_chat_adapter_contract")
    bot._user_locks = {}
    return bot


def test_history_checkpoint_restores_only_user_visible_turns():
    from src.gemini_session import GeminiSessionManager

    session = object.__new__(GeminiSessionManager)
    session.histories = {42: ["visible"]}
    checkpoint = session.history_checkpoint(42)
    session.histories[42].append("not delivered")

    session.restore_history(42, checkpoint)

    assert session.histories[42] == ["visible"]


def test_reply_timeout_propagates_after_retries(monkeypatch):
    import src.telegram_bot.bot as bot_module

    class Message:
        async def reply_text(self, *args, **kwargs):
            raise bot_module.telegram.error.TimedOut("telegram unavailable")

    async def no_sleep(delay):
        return None

    monkeypatch.setattr(bot_module.asyncio, "sleep", no_sleep)

    with pytest.raises(bot_module.telegram.error.TimedOut):
        asyncio.run(
            bot_module._send_reply(
                Message(), "answer", logging.getLogger("test"), "test"
            )
        )


def test_same_chat_is_serialized_while_different_chats_can_progress():
    bot = _bot(SimpleNamespace())
    events = []

    async def run_case():
        first_entered = asyncio.Event()
        release_first = asyncio.Event()

        async def first():
            async with bot._user_lock(1):
                events.append("first-enter")
                first_entered.set()
                await release_first.wait()
                events.append("first-exit")

        async def same_chat():
            await first_entered.wait()
            async with bot._user_lock(1):
                events.append("same-chat")

        async def other_chat():
            await first_entered.wait()
            async with bot._user_lock(2):
                events.append("other-chat")
                release_first.set()

        await asyncio.wait_for(asyncio.gather(first(), same_chat(), other_chat()), timeout=5)

    asyncio.run(run_case())

    assert bot._user_lock(1) is bot._user_lock(1)
    assert bot._user_lock(1) is not bot._user_lock(2)
    assert events == ["first-enter", "other-chat", "first-exit", "same-chat"]


def _followup(send, deliver=None):
    from src.gemini_session import GeminiSessionManager

    session = object.__new__(GeminiSessionManager)
    session.histories = {42: ["old"]}
    session.hand_contexts = {42: {"_followup_buttons": {"0": "question"}}}
    session.send_message = send
    bot = _bot(session)
    bot._get_user_refresh_token = AsyncMock(return_value="r")
    bot._finalize_followups = lambda chat_id, response: (response, None)
    bot._send_pending_range_images = AsyncMock()
    query = SimpleNamespace(
        data="fq:0", answer=AsyncMock(), edit_message_reply_markup=AsyncMock()
    )
    update = SimpleNamespace(
        callback_query=query,
        effective_chat=SimpleNamespace(id=42),
        effective_user=SimpleNamespace(id=7),
    )
    context = SimpleNamespace(
        bot=SimpleNamespace(
            send_message=deliver or AsyncMock(return_value=FakeStatus())
        )
    )
    return session, lambda: bot.handle_followup_button(update, context)


@pytest.mark.integration
def test_duplicate_followup_callback_runs_model_once():
    started, release = asyncio.Event(), asyncio.Event()

    async def answer(*args, **kwargs):
        started.set()
        await release.wait()
        return "answer"

    send = AsyncMock(side_effect=answer)
    _, click = _followup(send)

    async def run_case():
        first = asyncio.create_task(click())
        await started.wait()
        second = asyncio.create_task(click())
        await asyncio.sleep(0)
        release.set()
        await asyncio.gather(first, second)

    asyncio.run(run_case())
    send.assert_awaited_once()


@pytest.mark.integration
def test_failed_followup_callback_can_be_retried():
    send = AsyncMock(side_effect=[RuntimeError("temporary"), "answer"])
    deliver = AsyncMock(return_value=FakeStatus())
    _, click = _followup(send, deliver)

    async def retry():
        await click()
        await click()

    asyncio.run(retry())
    assert send.await_count == 2
    sent = [
        call.args[1] if len(call.args) > 1 else call.kwargs["text"]
        for call in deliver.await_args_list
    ]
    assert sent[-1] == "answer"


@pytest.mark.integration
def test_range_images_send_initial_then_latest_tool_image_once(monkeypatch):
    import range_image

    sent = []

    class Chat:
        async def send_photo(self, *, photo, caption):
            sent.append((photo, caption))

    context = {
        "hand": {"hero_position": "HJ", "no_hero_hand": True},
        "hero_spots": [
            {"street": "flop", "solver_hero_pos": "HJ", "params": {}},
            {"street": "turn", "solver_hero_pos": "HJ", "params": {}},
        ],
        "solutions": [None, {"solution": True}],
    }
    session = SimpleNamespace(
        hand_contexts={42: context},
        pending_images={42: [(b"old", "old"), (b"new", "new")]},
    )
    bot = _bot(session)
    monkeypatch.setattr(
        range_image, "generate_range_grid", lambda *args, **kwargs: b"auto"
    )
    update = SimpleNamespace(effective_chat=Chat())

    asyncio.run(bot._send_pending_range_images(update, 42, "test"))
    asyncio.run(bot._send_pending_range_images(update, 42, "test"))

    assert sent == [(b"auto", "📊 HJ Turn"), (b"new", "new")]
    assert context["_range_img_sent"] is True
    assert 42 not in session.pending_images


@pytest.mark.integration
def test_failed_range_image_remains_queued_for_retry():
    class Chat:
        def __init__(self):
            self.calls = 0
            self.sent = []

        async def send_photo(self, *, photo, caption):
            self.calls += 1
            if self.calls == 1:
                raise RuntimeError("telegram unavailable")
            self.sent.append((photo, caption))

    chat = Chat()
    session = SimpleNamespace(
        hand_contexts={42: {"hand": {}}},
        pending_images={42: [(b"range", "caption")]},
    )
    bot = _bot(session)
    update = SimpleNamespace(effective_chat=chat)

    asyncio.run(bot._send_pending_range_images(update, 42, "test"))
    assert session.pending_images[42] == [(b"range", "caption")]

    asyncio.run(bot._send_pending_range_images(update, 42, "test"))
    assert chat.sent == [(b"range", "caption")]
    assert 42 not in session.pending_images


@pytest.fixture
def chat(monkeypatch):
    import src.telegram_bot.bot as bot_module
    from src.gemini_session import GeminiSessionManager

    session = object.__new__(GeminiSessionManager)
    session.db = None
    session.last_hand_ids = {}
    session.hand_contexts = {}
    session.histories = {42: ["old"]}
    bot = _bot(session)
    bot.db = None
    bot._live_resend_pending = {}
    bot._live_pending = set()
    bot._find_hh_hand = AsyncMock(return_value=None)
    bot._get_user_refresh_token = AsyncMock(return_value="r")
    bot._finalize_followups = lambda chat_id, response, **kwargs: (response, None)
    bot._build_gto_link_markup = lambda *args: None
    bot._build_followup_markup = lambda *args, **kwargs: None
    bot._send_pending_range_images = AsyncMock()
    update = SimpleNamespace(
        effective_chat=SimpleNamespace(id=42),
        effective_user=SimpleNamespace(id=7, username="user", first_name="User"),
        message=SimpleNamespace(text="question", chat=object(), reply_text=AsyncMock()),
    )
    status = FakeStatus()
    monkeypatch.setattr(bot_module, "_TypingLoop", NoopTyping)
    monkeypatch.setattr(bot_module, "_send_status", AsyncMock(return_value=status))
    return bot, update, status


@pytest.mark.parametrize("source", ["image", "text", "hh"])
@pytest.mark.integration
def test_delivery_failure_restores_history(chat, monkeypatch, source):
    import src.telegram_bot.bot as bot_module

    bot, update, status = chat
    session = bot.session_manager

    async def answer(*args, **kwargs):
        session.histories[42].append("invisible answer")
        return "answer"

    async def deliver(text, **kwargs):
        if text == "answer":
            raise RuntimeError("telegram send failed")

    send = AsyncMock(side_effect=answer)
    failure = AsyncMock(side_effect=RuntimeError("telegram send failed"))
    monkeypatch.setattr(bot_module, "_send_reply", failure)
    if source == "image":
        session.send_image_message = send
        asyncio.run(
            bot._run_image_analysis(
                update,
                label="test",
                user_id=7,
                caption="",
                image_bytes=b"image",
                mime_type="image/jpeg",
                status_msg=status,
                refresh_token="r",
                t0=0,
            )
        )
        assert any("telegram send failed" in text for text in status.edits)
    elif source == "text":
        session.send_message = send
        asyncio.run(bot._handle_message_inner(update, SimpleNamespace()))
        failure.assert_awaited()
    else:
        session.analyze_parsed_hand = AsyncMock(return_value={})
        session.coach_parsed_hand = send
        update.message.reply_text = deliver
        hand = {
            "hand_id": "TM1",
            "effective_bb": 50,
            "hero_position": "BTN",
            "hero_hand": "AsKs",
            "preflop_actions": [],
        }
        asyncio.run(bot._analyze_hh_hand(update, hand, "question"))

    send.assert_awaited_once()
    assert session.histories[42] == ["old"]


@pytest.mark.integration
def test_followup_delivery_failure_restores_history():
    async def answer(*args, **kwargs):
        session.histories[42].append("invisible answer")
        return "answer"

    async def deliver(chat_id, text, **kwargs):
        if text == "answer":
            raise RuntimeError("telegram send failed")
        return FakeStatus()

    session, click = _followup(answer, deliver)
    asyncio.run(click())
    assert session.histories[42] == ["old"]


@pytest.mark.integration
def test_text_parse_llm_api_failure_gets_stable_user_message(chat):
    from google.genai import errors as genai_errors

    bot, update, status = chat
    update.message.text = "Eff 30bb hero btn QdQc"
    bot.session_manager.send_message = AsyncMock(
        side_effect=genai_errors.ClientError(429, {"error": {"message": "quota"}})
    )
    asyncio.run(bot._handle_message_inner(update, SimpleNamespace()))

    assert status.edits[-1] == "❌ LLM API 暫時無法使用，請稍後再試。"


@pytest.mark.integration
def test_preflop_only_hand_sends_open_and_three_bet_range_images(monkeypatch):
    import range_image

    class Chat:
        def __init__(self):
            self.sent = []
            self.fail_once = True

        async def send_photo(self, *, photo, caption):
            if self.fail_once and photo == b"versus-three-bet":
                self.fail_once = False
                raise RuntimeError("telegram unavailable")
            self.sent.append((photo, caption))

    context = {
        "hand": {"hero_position": "UTG+1", "hero_hand": "AKo"},
        "is_icm": False,
        "hero_spots": [
            {"street": "preflop", "header": "【Preflop】", "solver_hero_pos": "UTG+1"},
            {
                "street": "preflop",
                "header": "【Preflop — Facing 3-bet】",
                "solver_hero_pos": "UTG+1",
            },
        ],
        "solutions": [{"png": b"open"}, {"png": b"versus-three-bet"}],
    }
    session = SimpleNamespace(hand_contexts={42: context}, pending_images={})
    bot = _bot(session)
    chat = Chat()
    update = SimpleNamespace(effective_chat=chat)

    def render(solution, position, *, title):
        assert position == "UTG+1"
        return solution["png"]

    monkeypatch.setattr(range_image, "generate_range_grid", render)

    async def deliver():
        await bot._send_pending_range_images(update, 42, "test")
        assert chat.sent == [(b"open", "📊 UTG+1 Preflop")]
        await bot._send_pending_range_images(update, 42, "test")
        await bot._send_pending_range_images(update, 42, "test")

    asyncio.run(deliver())

    assert chat.sent == [
        (b"open", "📊 UTG+1 Preflop"),
        (b"versus-three-bet", "📊 UTG+1 Preflop — Facing 3-bet"),
    ]
