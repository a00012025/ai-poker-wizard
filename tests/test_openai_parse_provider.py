"""Offline contracts for OpenAI text and screenshot request bodies."""
import asyncio
from unittest.mock import AsyncMock

import pytest

from src.openai_parse_provider import OpenAIParseProvider


@pytest.mark.parametrize("image,model,effort", [(False, "gpt-6-luna", "high"), (True, "gpt-6.1-terra", "low")])
def test_parser_sends_json_request_with_configured_model(image, model, effort):
    client = AsyncMock()
    provider = OpenAIParseProvider(client)
    options = dict(model=model, reasoning_effort=effort)
    prompt = "read hero cards"
    if image:
        request = provider.generate_image(b"card-image", "image/png", prompt, **options)
        payload = [{"role": "user", "content": [
            {"type": "input_text", "text": prompt},
            {"type": "input_image", "image_url": "data:image/png;base64,Y2FyZC1pbWFnZQ==", "detail": "high"},
        ]}]
    else:
        request = provider.generate_text(prompt, **options)
        payload = prompt

    assert asyncio.run(request) is client.responses.create.return_value
    client.responses.create.assert_awaited_once_with(
        model=model, input=payload, reasoning={"effort": effort},
        text={"format": {"type": "json_object"}}, max_output_tokens=6000,
        **({"store": False} if image else {}),
    )
