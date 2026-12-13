import pytest

from src.live import flow

from .examples import _mk_result

pytestmark = [pytest.mark.telegram, pytest.mark.integration]


@pytest.mark.parametrize("chat_id", [99, 100])
def test_missing_review_alert_stays_in_session_chat(callback, chat_id):
    bot, update, context, click = callback
    result = _mk_result(2)
    result["hands"][1].update(review_url=None, decisions=[
        {"street": "turn", "ungraded_reason": "offrange"},
    ])
    flow.load_session.return_value = {"chat_id": chat_id, "result": result}
    bot._live_resend_pending = {}

    click("lvwhy:42:1")

    update.callback_query.answer.assert_awaited_once()
    answer = update.callback_query.answer.await_args
    if chat_id == update.effective_chat.id:
        assert answer.kwargs["show_alert"]
        assert all(v in answer.args[0] for v in ("H2", "turn", "範圍外"))
    else:
        assert "範圍外" not in answer.args[0]
    assert not bot._live_resend_pending
    context.bot.send_message.assert_not_awaited()
