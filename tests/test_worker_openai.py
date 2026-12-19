"""Replay Responses wire data through the same parser and token accounting as the SDK."""
import asyncio
import json
from unittest.mock import AsyncMock

import pytest

from src.coach.worker_openai import Responses
from src.openai_parse_provider import accumulate_usage, is_retryable_provider_error
from src.provider_errors import LLMAPIUnavailableError


def test_worker_response_preserves_tools_and_continuation_input():
    first = {"id": "resp_A", "output": [
        {"type": "reasoning", "summary": []},
        {"type": "function_call", "call_id": "fc_1", "name": "query_hand_decision",
         "arguments": '{"index":2}'},
    ]}
    last = {"id": "resp_B", "output": [
        {"type": "message", "content": [
            {"type": "refusal", "refusal": "hidden"},
            {"type": "output_text", "text": "CO "},
        ]},
        {"type": "message", "content": [{"type": "output_text", "text": "棄牌"}]},
    ], "usage": {
        "input_tokens": 21, "input_tokens_details": {"cached_tokens": 11},
        "output_tokens": 9, "output_tokens_details": {"reasoning_tokens": 5},
        "total_tokens": 30,
    }}
    post = AsyncMock(side_effect=[first, last])
    responses = Responses(post)
    response = asyncio.run(responses.create(model="offline", input="question"))
    assert response.output_text == ""
    assert json.loads(json.dumps(response)) == first
    call = response.output[1]
    assert (call.type, call.name, json.loads(call.arguments)) == (
        "function_call", "query_hand_decision", {"index": 2})
    outputs = [{"type": "function_call_output", "call_id": call.call_id, "output": "{}"}]
    answer = asyncio.run(responses.create(model="offline", previous_response_id=response.id, input=outputs))
    post.assert_awaited_with({"model": "offline", "previous_response_id": "resp_A",
                              "input": [{"type": "function_call_output", "call_id": "fc_1", "output": "{}"}]})
    assert answer.output_text == "CO 棄牌"
    usage = {}
    accumulate_usage(usage, response)
    accumulate_usage(usage, answer)
    assert usage == {"prompt_tokens": 21, "completion_tokens": 9, "thinking_tokens": 5,
                     "cached_tokens": 11, "total_tokens": 30, "api_calls": 2}


@pytest.mark.parametrize("payload", [{"error": {"message": "private"}}, {"output": None}])
def test_failed_body_cannot_be_mistaken_for_an_empty_hand(payload):
    with pytest.raises(LLMAPIUnavailableError) as exc:
        asyncio.run(Responses(AsyncMock(return_value=payload)).create(input="private"))
    assert "private" not in str(exc.value)


def test_worker_timeout_is_retryable_without_sdk(monkeypatch):
    import sys
    monkeypatch.setitem(sys.modules, "openai", None)
    assert not is_retryable_provider_error(ValueError())
    assert is_retryable_provider_error(TimeoutError())
