import asyncio
import json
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


def _bot(session_manager):
    from src.telegram_bot.bot import PokerWizardBot

    bot = object.__new__(PokerWizardBot)
    bot.session_manager = session_manager
    bot.log = logging.getLogger("test_chat_adapter_contract")
    return bot


def test_reply_timeout_propagates_after_retries(monkeypatch):
    from src.telegram_bot.delivery import _send_reply

    send = AsyncMock(side_effect=TimeoutError("telegram unavailable"))
    monkeypatch.setattr(asyncio, "sleep", AsyncMock())
    with pytest.raises(TimeoutError):
        asyncio.run(_send_reply(send, "answer", logging.getLogger("test"), "test"))
    assert send.await_count == 4


def _followup(send, deliver=None, remove=None, markup=None):
    from src.poker_session import PokerSession

    session = object.__new__(PokerSession)
    session.histories = {42: ["old"]}
    session.hand_contexts = {42: {"_followup_buttons": {"0": "question"}}}
    session.send_message = send
    bot = _bot(session)
    bot._get_user_refresh_token = AsyncMock(return_value="r")
    bot._send_pending_range_images = AsyncMock()
    query = SimpleNamespace(
        data="fq:0", answer=AsyncMock(), edit_message_reply_markup=remove or AsyncMock(),
        message=SimpleNamespace(reply_markup=markup),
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
@pytest.mark.parametrize("flow", ["range", "preflop", "pending"])
def test_range_images_retry_only_missing_charts(monkeypatch, flow):
    from src.solver import range_image

    pending = {}
    context = {}
    if flow == "preflop":
        context = {
            "hand": {"hero_position": "UTG+1", "hero_hand": "AKo"},
            "hero_spots": [{"street": "preflop", "header": f"【{name}】"}
                           for name in ("Preflop", "Preflop — Facing 3-bet")],
            "solutions": [b"open", b"versus-three-bet"],
        }
        expected = [(b"open", "📊 UTG+1 Preflop"), (b"versus-three-bet", "📊 UTG+1 Preflop — Facing 3-bet")]
    elif flow == "range":
        context = {
            "hand": {"hero_position": "HJ", "no_hero_hand": True},
            "hero_spots": [{"street": "flop"}, {"street": "turn"}],
            "solutions": [None, b"auto"],
        }
        pending[42] = [(b"old", "old"), (b"new", "new")]
        expected = [(b"auto", "📊 HJ Turn"), (b"new", "new")]
    else:
        pending[42] = [(b"range", "caption")]
        expected = list(pending[42])

    sent = []
    fail_once = True

    async def send_photo(*, photo, caption):
        nonlocal fail_once
        if fail_once and photo == expected[-1][0]:
            fail_once = False
            raise RuntimeError("telegram unavailable")
        sent.append((photo, caption))

    async def send_album(photos):
        nonlocal fail_once
        assert photos == expected
        if fail_once:
            fail_once = False
            raise RuntimeError("telegram unavailable")
        sent.extend(photos)

    def render(solution, position, *, title):
        assert position == context["hand"]["hero_position"]
        return solution

    monkeypatch.setattr(range_image, "generate_range_grid", render)
    bot = _bot(SimpleNamespace(hand_contexts={42: context}, pending_images=pending))
    chat = SimpleNamespace(id=42, send_photo=send_photo, send_album=send_album)
    update = SimpleNamespace(effective_chat=chat)
    for attempt in range(3):
        asyncio.run(bot._send_pending_range_images(update, 42, "test"))
        assert sent == (expected if attempt else expected[:-1] if flow == "range" else [])
    assert 42 not in pending


@pytest.mark.integration
@pytest.mark.parametrize("retry", [False, True])
@pytest.mark.parametrize("requester", [42, 73])
def test_only_authorized_new_chart_request_supersedes_previous_image(monkeypatch, retry, requester):
    from src.coach.session_tools import coach_mcp
    from src.post_session.live_gtow import LiveGTOW

    def solve(self, owner, spot):
        if spot.effective_bb == 35:
            return {"status": "no_solution"}
        return {"status": "ok", "position": "CO", "resolved_depth_bb": 25,
                "street": "preflop", "png": b"CO 25bb"}

    monkeypatch.setenv("APW_ALLOWED_TELEGRAM_ID", "42")
    monkeypatch.setattr(LiveGTOW, "range_chart", solve)
    session = SimpleNamespace(hand_contexts={}, coach_charts={}, pending_images={})
    bot = _bot(session)
    chat = SimpleNamespace(id=42, send_photo=AsyncMock())
    update = SimpleNamespace(effective_chat=chat)

    async def request_chart(tools, user_id, depth):
        spot = {"first_in_position": "CO", "effective_bb": depth}
        result = await tools.call_tool(user_id, "query_range_chart", {"spot": spot})
        return json.loads(result)["status"]

    async def run():
        tools = coach_mcp(session, chat_id=42)
        assert await request_chart(tools, 42, 25) == "ok"
        if retry:
            chat.send_photo.side_effect = TimeoutError
            await bot._send_pending_range_images(update, 42, "test")
            chat.send_photo.assert_awaited_once()
            chat.send_photo = AsyncMock()
            tools = coach_mcp(session, chat_id=42)
        status = await request_chart(tools, requester, 35)
        assert status == ("no_solution" if requester == 42 else "unavailable")
        await bot._send_pending_range_images(update, 42, "test")

    asyncio.run(run())
    sent = [call.kwargs["photo"] for call in chat.send_photo.await_args_list]
    assert sent == ([] if requester == 42 else [b"CO 25bb"])


@pytest.mark.integration
@pytest.mark.parametrize("failure", ["no_solution", "tool_error"])
def test_failed_chart_lookup_cannot_substitute_an_unsent_automatic_grid(monkeypatch, failure):
    from src.coach.session_tools import coach_mcp
    from src.post_session.live_gtow import LiveGTOW

    def solve(self, owner, spot):
        if failure == "tool_error":
            raise TimeoutError
        return {"status": "no_solution"}

    monkeypatch.setenv("APW_ALLOWED_TELEGRAM_ID", "42")
    monkeypatch.setattr(LiveGTOW, "range_chart", solve)
    previous = {
        "hand": {"hero_position": "CO"}, "hero_spots": [{"street": "preflop"}],
        "solutions": [{"players_info": [{"player": {"position": "CO"}}]}],
    }
    session = SimpleNamespace(hand_contexts={42: previous}, coach_charts={}, pending_images={})
    bot = _bot(session)
    chat = SimpleNamespace(id=42, send_photo=AsyncMock())
    update = SimpleNamespace(effective_chat=chat)

    async def run():
        tools = coach_mcp(session, chat_id=42)
        spot = {"first_in_position": "BTN", "effective_bb": 35}
        result = await tools.call_tool(42, "query_range_chart", {"spot": spot})
        assert json.loads(result)["status"] == failure
        await bot._send_pending_range_images(update, 42, "failed")
        await bot._send_pending_range_images(update, 42, "retry")
        chat.send_photo.assert_not_awaited()

        # A new coaching turn can still resume automatic delivery.
        coach_mcp(session, chat_id=42)
        await bot._send_pending_range_images(update, 42, "next")
        chat.send_photo.assert_awaited_once()
        assert "CO" in chat.send_photo.await_args.kwargs["caption"]

    asyncio.run(run())


@pytest.mark.parametrize("recipient", [None, 43, -100])
def test_pending_charts_require_matching_telegram_chat(recipient):
    bot = _bot(SimpleNamespace(hand_contexts={}, pending_images={42: [(b"chart", "CO")]}))
    chat = SimpleNamespace(send_photo=AsyncMock())
    if recipient is not None:
        chat.id = recipient
    asyncio.run(bot._send_pending_range_images(SimpleNamespace(effective_chat=chat), 42, "test"))
    chat.send_photo.assert_not_awaited()
    assert 42 in bot.session_manager.pending_images


@pytest.fixture
def chat(monkeypatch):
    import src.telegram_bot.bot as bot_module
    from src.poker_session import PokerSession

    session = object.__new__(PokerSession)
    session.db = None
    session.last_hand_ids = {}
    session.hand_contexts = {}
    session.histories = {42: ["old"]}
    bot = _bot(session)
    bot._live_resend_pending = {}
    bot._live_pending = set()
    bot._find_hh_hand = AsyncMock(return_value=None)
    bot.db = AsyncMock()
    bot.db.get_user_gto_token.return_value = "r"
    bot._build_gto_link_markup = lambda *args: None
    bot._build_followup_markup = lambda *args, **kwargs: None
    bot._send_pending_range_images = AsyncMock()
    update = SimpleNamespace(
        effective_chat=SimpleNamespace(id=42),
        effective_user=SimpleNamespace(id=7, username="user", first_name="User"),
        message=SimpleNamespace(text="question", chat=object(), reply_text=AsyncMock()),
    )
    status = FakeStatus()
    from contextlib import nullcontext
    monkeypatch.setattr(bot_module, "_TypingLoop", lambda _: nullcontext())
    monkeypatch.setattr(bot_module, "_send_status", AsyncMock(return_value=status))
    return bot, update, status


@pytest.mark.parametrize("text", [
    "想學 TM5600279272 河牌為什麼該跟注，請附影片。",
    "想學 9272 的河牌決策，請附影片。",
    "想把 TM5600279272 的手牌翻譯成英文。",
    "想把 5600279272 的手牌翻譯成英文。",
    "不談上一手，幫我分析 TM5600279272 的河牌。",
])
@pytest.mark.integration
def test_uploaded_hand_is_still_resolved_when_asking_for_a_lesson(chat, text):
    bot, update, _ = chat
    hand = {"hand_id": "TM5600279272", "hero_position": "BTN", "hero_hand": "AhKd"}
    update.message.text = text
    del bot._find_hh_hand
    bot.db.find_hand.return_value = hand
    bot._analyze_hh_hand = AsyncMock()
    bot._run_analysis_reply = AsyncMock()
    asyncio.run(bot._handle_message_inner(update, SimpleNamespace()))
    assert bot._analyze_hh_hand.await_args.args[1] == hand
    bot._run_analysis_reply.assert_not_awaited()


def test_pending_action_never_enters_history_lookup_or_delivery_buttons(chat):
    bot, update, _ = chat
    update.message.text = "現在輪到我，快幫我查這手"
    asyncio.run(bot._handle_message_inner(update, SimpleNamespace()))
    bot._find_hh_hand.assert_not_awaited()
    assert "完成牌局" in update.message.reply_text.await_args.args[0]
    assert not update.message.reply_text.await_args.kwargs.get("reply_markup")
    bot._send_pending_range_images.assert_not_awaited()


@pytest.mark.parametrize("source", ["image", "text", "hh"])
@pytest.mark.integration
def test_delivery_failure_restores_history(chat, monkeypatch, source):
    import src.telegram_bot.bot as bot_module

    bot, update, status = chat
    session = bot.session_manager

    async def answer(*args, **kwargs):
        session.histories[42].append("invisible answer")
        return "answer"

    send = AsyncMock(side_effect=answer)
    failure = AsyncMock(side_effect=RuntimeError("telegram send failed"))
    monkeypatch.setattr(bot_module, "_send_reply", failure)
    if source == "image":
        session.send_image_message = send
        asyncio.run(
            bot._run_analysis_reply(
                update,
                label="test",
                user_id=7,
                user_text="",
                image_bytes=b"image",
                mime_type="image/jpeg",
                status_msg=status,
                refresh_token="r",
                t0=0,
            )
        )
        assert any("telegram send failed" in text for text in status.edits)
        assert not status.deleted
    elif source == "text":
        session.send_message = send
        asyncio.run(bot._handle_message_inner(update, SimpleNamespace()))
        failure.assert_awaited()
        assert not status.deleted
    else:
        session.analyze_parsed_hand = AsyncMock(return_value={})
        session.coach_parsed_hand = send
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
@pytest.mark.parametrize("cancelled", [False, True])
def test_followup_delivery_failure_restores_history_and_allows_retry(cancelled):
    offline = True

    async def answer(*args, **kwargs):
        session.histories[42].append("followup")
        return "answer"

    async def deliver(chat_id, text, **kwargs):
        if text == "answer" and offline:
            if cancelled:
                raise asyncio.CancelledError()
            raise RuntimeError("telegram send failed")
        return FakeStatus()

    session, click = _followup(answer, deliver)
    if cancelled:
        with pytest.raises(asyncio.CancelledError):
            asyncio.run(click())
    else:
        asyncio.run(click())
    assert session.histories[42] == ["old"]
    offline = False
    asyncio.run(click())
    asyncio.run(click())
    assert session.histories[42] == ["old", "followup"]


@pytest.mark.integration
def test_text_parse_llm_api_failure_gets_stable_user_message(chat):
    from openai import RateLimitError
    from httpx import Request, Response

    bot, update, status = chat
    update.message.text = "Eff 30bb hero btn QdQc"
    bot.session_manager.send_message = AsyncMock(
        side_effect=RateLimitError("quota", response=Response(429, request=Request("POST", "https://test.invalid")), body=None)
    )
    asyncio.run(bot.handle_message(update, SimpleNamespace()))
    bot.db.get_user_gto_token.assert_awaited_once_with(7)
    assert status.edits[-1] == "❌ LLM API 暫時無法使用，請稍後再試。"


@pytest.mark.integration
def test_long_history_answer_places_actions_only_on_last_chunk(chat):
    bot, update, _ = chat
    markup = object()
    bot._build_followup_markup = lambda *args, **kwargs: markup
    bot.session_manager.analyze_parsed_hand = AsyncMock(return_value={})
    bot.session_manager.coach_parsed_hand = AsyncMock(return_value="A" * 4096 + "\nB")
    hand = {"hand_id": "TM1", "effective_bb": 50, "hero_position": "BTN",
            "hero_hand": "AsKs", "preflop_actions": []}

    asyncio.run(bot._analyze_hh_hand(update, hand, "question"))

    replies = update.message.reply_text.await_args_list
    assert [call.kwargs["reply_markup"] for call in replies] == [None, markup]


@pytest.mark.integration
@pytest.mark.parametrize("source", ["photo", "document", "unpaired"])
def test_upload_checks_token_before_downloading_and_preserves_image(chat, source):
    bot, update, _ = chat
    bot.db.get_user_gto_token.return_value = None if source == "unpaired" else "token"
    bot.session_manager.send_image_message = AsyncMock(return_value="answer")
    image = SimpleNamespace(file_name="hand.heic", mime_type="image/heic", download=AsyncMock(return_value=b"image"))
    update.message.caption = "hand"
    update.message.document = image if source == "document" else None
    update.message.photo = [] if source == "document" else [object(), image]

    asyncio.run(bot.handle_upload(update, SimpleNamespace()))

    bot.db.get_user_gto_token.assert_awaited_once_with(7)
    if source == "unpaired":
        image.download.assert_not_awaited()
        bot.session_manager.send_image_message.assert_not_awaited()
        return
    sent = bot.session_manager.send_image_message.await_args.kwargs
    assert sent["image_bytes"] == b"image"
    assert sent["mime_type"] == ("image/jpeg" if source == "photo" else "image/heic")
    assert sent["user_text"] == "hand"
    assert update.message.reply_text.await_args.args[0] == "answer"


@pytest.mark.integration
def test_binding_unavailable_without_database(chat):
    bot, update, _ = chat
    bot.db = None
    update.effective_chat.type = "private"
    asyncio.run(bot.settoken_command(update, SimpleNamespace(args=["eyJrefresh"])))
    assert "不可用" in update.message.reply_text.await_args.args[0]



@pytest.mark.integration
def test_logout_revokes_only_callers_credentials(chat):
    bot, update, _ = chat
    asyncio.run(bot.logout_command(update, SimpleNamespace()))
    bot.db.logout_gtow_user.assert_awaited_once_with(update.effective_user.id)


@pytest.mark.integration
def test_shared_chat_cannot_consume_owners_pending_live_upload(chat):
    bot, update, _ = chat
    bot.admin_chat_id = 99
    bot._live_pending.add(42)
    bot._process_live_batch = AsyncMock()
    bot.session_manager.send_message = AsyncMock(return_value="answer")
    asyncio.run(bot.handle_message(update, SimpleNamespace()))
    bot._process_live_batch.assert_not_awaited()
    assert 42 in bot._live_pending


def test_clear_discards_pending_hand_artifacts(chat):
    bot, _, _ = chat
    session = bot.session_manager
    session.pending_images = {42: [("old", "caption")], 77: [("other", "caption")]}
    session.last_hand_ids = {42: "old", 77: "other"}
    session.clear_session(42)
    assert set(session.pending_images) == set(session.last_hand_ids) == {77}


@pytest.mark.integration
@pytest.mark.parametrize("blocked", ["upsert_user", "log_message"])
def test_first_text_status_does_not_wait_for_analytics(chat, blocked):
    from src.telegram_bot import bot as bot_module

    bot, update, status = chat
    bot.session_manager.send_message = AsyncMock(return_value="answer")
    sent = asyncio.Event()

    async def write(*args):
        await sent.wait()

    async def receive(*args):
        sent.set()
        return status

    getattr(bot.db, blocked).side_effect = write
    bot_module._send_status.side_effect = receive
    asyncio.run(asyncio.wait_for(bot.handle_message(update, SimpleNamespace()), 3))
    bot.db.upsert_user.assert_awaited_once_with(7, "user", "User")
    bot.db.log_message.assert_awaited_once_with(42, "text")


@pytest.mark.integration
def test_followup_question_visible_while_keyboard_removal_pending():
    sent = asyncio.Event()

    async def remove(**kw):
        await sent.wait()

    async def send(*args, **kw):
        sent.set()
        return FakeStatus()

    _, click = _followup(AsyncMock(return_value="answer"), send, remove)
    asyncio.run(asyncio.wait_for(click(), 3))
    assert sent.is_set()


@pytest.mark.integration
@pytest.mark.parametrize("route", ["text", "photo", "document", "unpaired"])
def test_response_can_complete_while_profile_write_is_pending(chat, route):
    bot, update, _ = chat
    delivered = asyncio.Event()

    async def record(*args):
        await delivered.wait()

    async def send(text, **options):
        if text == "answer" or route == "unpaired":
            delivered.set()
        return FakeStatus()

    bot.db.upsert_user.side_effect = record
    update.message.reply_text.side_effect = send
    bot.session_manager.send_image_message = AsyncMock(return_value="answer")
    bot.session_manager.send_message = AsyncMock(return_value="answer")
    if route in {"photo", "document"}:
        image = SimpleNamespace(file_name="test.png", mime_type="image/png", download=AsyncMock(return_value=b"image"))
        update.message.caption = ""
        update.message.photo = [image] if route == "photo" else []
        update.message.document = image if route == "document" else None
        turn = bot.handle_upload(update, None)
    else:
        if route == "unpaired":
            bot.db.get_user_gto_token.return_value = None
        turn = bot.handle_message(update, None)
    asyncio.run(asyncio.wait_for(turn, 3))
    assert delivered.is_set()
    bot.db.upsert_user.assert_awaited_once_with(7, "user", "User")
    if route in {"photo", "document", "text"}:
        bot.db.log_message.assert_awaited_once_with(42, route)
    else:
        bot.db.log_message.assert_not_awaited()


@pytest.mark.parametrize("query, show", [
    ("泡沫期 BB 防守", False),
    ("有沒有泡沫期 BB 防守的教學？", True),
    ("昨天賽後想研究泡沫期 BB 防守", True),
    ("我在打的這手還有十秒，泡沫期 BB 防守", False),
    ("大盲被 cover 泡沫期這手我該怎麼打？", False),
])
def test_no_hand_requires_study_intent(query, show):
    from src.coach.video import lesson_for_turn

    assert bool(lesson_for_turn(query, None)) is show


@pytest.mark.integration
def test_verified_video_source_follows_the_answer_and_retains_followup_buttons():
    from src.telegram_bot.delivery import _send_reply

    send = AsyncMock()
    url = "https://www.youtube.com/watch?v=dJoqBaRrZxg&t=418s"
    text = "先選 Close decisions。\n\n原片 · GTO Trainer Secrets · 06:58–07:34\n" + url
    current = {"inline_keyboard": [[{"text": "追問", "callback_data": "fq:1"}]]}
    asyncio.run(_send_reply(send, text, logging.getLogger(), "test", current))
    sent = send.await_args
    assert url not in sent.args[0] and "06:58" in sent.args[0]
    buttons = sent.kwargs["reply_markup"]["inline_keyboard"]
    assert buttons[0] == current["inline_keyboard"][0] and buttons[-1][0]["url"] == url
    assert len(buttons) == 2


@pytest.mark.integration
def test_using_a_followup_only_removes_actions_and_keeps_the_reference():
    button = {"text": "原片備查", "url": "https://www.youtube.com/watch?v=dJoqBaRrZxg&t=418s"}
    markup = {"inline_keyboard": [[{"text": "追問", "callback_data": "fq:0"}], [button]]}
    remove = AsyncMock()
    _, click = _followup(AsyncMock(return_value="回答"), remove=remove, markup=markup)
    asyncio.run(click())
    assert remove.await_args.kwargs["reply_markup"] == {"inline_keyboard": [[button]]}


@pytest.mark.integration
@pytest.mark.parametrize("explicit", [False, True])
def test_single_hand_requires_inline_live_command_even_after_live_prompt(chat, explicit):
    bot, update, _ = chat
    update.effective_user.id = 42
    update.message.thread = None
    bot._live_pending.add(42)
    bot.session_manager.send_message = AsyncMock(return_value="answer")
    hand = ("icm near bubble hero +1 has 37bb btn has 45bb. "
            "hero +1 r2 AQo btn r6.5 hero r14 btn all in hero fold")
    update.message.text = ("/live " if explicit else "") + hand
    if explicit:
        asyncio.run(bot.command_handlers()["live"](update, SimpleNamespace()))
        assert bot.live_job["blocks"] == [hand]
        bot.session_manager.send_message.assert_not_awaited()
    else:
        asyncio.run(bot.handle_message(update, SimpleNamespace()))
        assert not getattr(bot, "live_job", None)
        assert bot.session_manager.send_message.await_args.args == (42, hand)
    assert 42 not in bot._live_pending


@pytest.mark.integration
def test_range_retry_skips_an_already_delivered_full_album(monkeypatch):
    from src.solver import range_image
    from src.telegram_bot.delivery import _initial_range_charts

    images = [bytes([i]) for i in range(11)]
    ctx = {"hand": {"hero_position": "CO"}, "hero_spots": [{"street": "preflop"}] * 11,
           "solutions": images}
    monkeypatch.setattr(range_image, "generate_range_grid", lambda data, *a, **kw: data)
    chat = SimpleNamespace(send_album=AsyncMock(), send_photo=AsyncMock(side_effect=[TimeoutError, None]))
    with pytest.raises(TimeoutError):
        asyncio.run(_initial_range_charts(ctx, chat, None))
    asyncio.run(_initial_range_charts(ctx, chat, None))
    chat.send_album.assert_awaited_once()
    assert [png for png, _ in chat.send_album.await_args.args[0]] == images[:10]
    assert [call.kwargs["photo"] for call in chat.send_photo.await_args_list] == images[10:] * 2
