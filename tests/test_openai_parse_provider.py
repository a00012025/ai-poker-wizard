"""Offline contract for the OpenAI hand parsing boundary."""

import pytest
import asyncio
import base64
from types import SimpleNamespace


class FakeResponses:
    def __init__(self):
        self.calls = []

    async def create(self, **kwargs):
        self.calls.append(kwargs)
        return SimpleNamespace(output_text='{"hand": {}}', usage=None)


@pytest.mark.integration
def test_text_parse_uses_configured_openai_model():
    from src.openai_parse_provider import OpenAIParseProvider

    responses = FakeResponses()
    provider = OpenAIParseProvider(client=SimpleNamespace(responses=responses))
    result = asyncio.run(provider.generate_text(
        "parse this hand", model="gpt-6-luna", reasoning_effort="high"
    ))

    assert result.output_text == '{"hand": {}}'
    assert responses.calls == [{
        "model": "gpt-6-luna",
        "input": "parse this hand",
        "reasoning": {"effort": "high"},
        "text": {"format": {"type": "json_object"}},
        "max_output_tokens": 6000,
    }]


@pytest.mark.integration
def test_image_parse_sends_image_bytes_and_prompt():
    from src.openai_parse_provider import OpenAIParseProvider

    responses = FakeResponses()
    provider = OpenAIParseProvider(client=SimpleNamespace(responses=responses))
    asyncio.run(provider.generate_image(
        b"card-image", "image/png", "read hero cards",
        model="gpt-6.1-terra", reasoning_effort="low"
    ))

    call = responses.calls[0]
    assert call["model"] == "gpt-6.1-terra"
    assert call["reasoning"] == {"effort": "low"}
    assert call["input"][0]["role"] == "user"
    content = call["input"][0]["content"]
    assert content[0] == {"type": "input_text", "text": "read hero cards"}
    assert content[1] == {
        "type": "input_image",
        "image_url": "data:image/png;base64," + base64.b64encode(b"card-image").decode(),
        "detail": "high",
    }
