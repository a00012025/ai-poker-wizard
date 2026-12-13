"""Known solver limitations follow every answer path."""

import asyncio
import logging
from unittest.mock import AsyncMock

import pytest

from src.coach.initial import verified_answer, _with_caveats
from src.coach.teaching import render_fallback


@pytest.mark.parametrize("prefix", ["", "⚠ "])
@pytest.mark.parametrize("present", [False, True])
def test_caveat_is_displayed_once(prefix, present):
    warning = "多人底池簡化為單挑"
    text = f"⚠ {warning}\n\n回答"
    assert _with_caveats(text if present else "回答", {"caveats": [prefix + warning]}) == text


@pytest.mark.parametrize("drafts,accepted", [
    (["River 的 check 和 all-in 都在 mix。"], True),
    (["JT nuts", "修復後的解釋"], True),
    (["JT nuts", "JT nuts"], False),
    ([RuntimeError("quota exhausted")], False),
    ([], False),
], ids=["draft", "repair", "failed-repair", "provider-outage", "offline"])
def test_initial_answer_preserves_caveats_and_only_retries_bad_claims(drafts, accepted):
    warning = "多人底池簡化為單挑"
    digest = {"decisions": [], "caveats": [warning]}
    generate = AsyncMock(side_effect=drafts) if drafts else None
    answer = asyncio.run(verified_answer("card", "H3835", digest, [], generate, logging.getLogger()))
    assert answer.count(warning) == 1
    assert "JT" not in answer
    if generate:
        assert generate.await_count == len(drafts)
    if accepted:
        assert answer.endswith(drafts[-1])
    else:
        assert answer == render_fallback(digest)


def test_empty_coverage_cannot_certify_no_ev_loss():
    answer = render_fallback({"decisions": [], "caveats": ["缺少決策"]})
    assert "缺少決策" in answer and "EV" not in answer
