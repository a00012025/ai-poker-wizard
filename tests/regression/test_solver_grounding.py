"""Cancelled requests release the bot."""

import asyncio
from unittest.mock import AsyncMock

import pytest


@pytest.mark.chat_contract
def test_followup_timeout_cancels_work_and_allows_retry(monkeypatch):
    from src import poker_session

    manager = object.__new__(poker_session.PokerSession)
    cancelled = asyncio.Event()

    async def stuck_chat(*args, **kwargs):
        try:
            await asyncio.Event().wait()
        finally:
            cancelled.set()

    monkeypatch.setattr(poker_session, "_FOLLOWUP_TIMEOUT_SECONDS", 0.01)
    manager._chat = stuck_chat
    with pytest.raises(asyncio.TimeoutError):
        asyncio.run(manager._run_followup_chat(1, "range question"))
    assert cancelled.is_set()
    manager._chat = AsyncMock(return_value="next answer")
    assert asyncio.run(manager._run_followup_chat(1, "next question")) == "next answer"
