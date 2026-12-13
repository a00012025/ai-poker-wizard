"""Initialize real coaching sessions with a disconnected provider."""

from unittest.mock import Mock

import pytest


@pytest.fixture
def offline_session(monkeypatch):
    from src.poker_session import PokerSession

    monkeypatch.setenv("OPENAI_API_KEY", "offline")
    monkeypatch.setattr("openai.AsyncOpenAI", Mock(return_value=object()))
    return PokerSession()
