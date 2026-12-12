"""Known solver limitations must reach the user on every narrator path."""

import asyncio
import logging
from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest


@pytest.mark.integration
@pytest.mark.parametrize("path", ["draft", "repair", "fallback", "deterministic"])
@pytest.mark.parametrize("already_present", [False, True])
@pytest.mark.parametrize("warning_prefix", ["", "⚠ "])
def test_coaching_delivers_known_caveat_and_records_visible_answer(
    monkeypatch, path, already_present, warning_prefix,
):
    from src.poker_session import PokerSession
    from src.coach import initial as initial_coaching

    caveat = warning_prefix + "多人底池簡化為單挑，這裡只能作近似參考。"
    digest = {"caveats": [caveat]}
    body = "River 的決策值得重新檢視。"
    visible_caveat = caveat if warning_prefix else f"⚠ {caveat}"
    accepted = f"{visible_caveat}\n\n{body}" if already_present else body
    retry = path in {"repair", "fallback"}
    final = "rejected repair" if path == "fallback" else accepted
    drafts = ["unsupported draft", final] if retry else [final]
    outcomes = iter([False, path == "repair"] if retry else [True])
    manager = PokerSession.__new__(PokerSession)
    manager._openai_coach_client = None if path == "deterministic" else object()
    manager._logger = logging.getLogger(__name__)
    manager._call_openai_narrator = AsyncMock(side_effect=drafts)
    monkeypatch.setattr(initial_coaching, "audit_draft", lambda *args, **kwargs: SimpleNamespace(
        ok=next(outcomes), violations=["unsupported fact"],
    ))
    monkeypatch.setattr(initial_coaching, "render_fallback", lambda digest: accepted)

    answer = asyncio.run(manager._verified_initial_coaching(
        1, "prompt", {"_teaching_digest": digest}, "my hand",
    ))

    assert answer.count(caveat) == 1
    assert "⚠ ⚠" not in answer
    assert body in answer
    assert manager.histories[1][-1].parts[0].text == answer
    assert len(manager.histories[1]) == 2
    if path == "deterministic":
        manager._call_openai_narrator.assert_not_awaited()
