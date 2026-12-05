"""OpenAI adapter for text and image hand extraction."""

import base64


class OpenAIParseProvider:
    """Keep provider request shapes outside the deterministic parse logic."""

    def __init__(self, client=None):
        if client is None:
            from openai import AsyncOpenAI

            client = AsyncOpenAI()
        self.client = client

    async def generate_text(
        self, prompt: str, *, model: str, reasoning_effort: str,
        max_output_tokens: int = 6000,
    ):
        return await self.client.responses.create(
            model=model,
            input=prompt,
            reasoning={"effort": reasoning_effort},
            text={"format": {"type": "json_object"}},
            max_output_tokens=max_output_tokens,
        )

    async def generate_image(
        self, image_bytes: bytes, mime_type: str, prompt: str,
        *, model: str, reasoning_effort: str,
        max_output_tokens: int = 6000,
    ):
        image_url = (
            f"data:{mime_type};base64,"
            + base64.b64encode(image_bytes).decode("ascii")
        )
        return await self.client.responses.create(
            model=model,
            input=[{"role": "user", "content": [
                {"type": "input_text", "text": prompt},
                {"type": "input_image", "image_url": image_url, "detail": "high"},
            ]}],
            reasoning={"effort": reasoning_effort},
            text={"format": {"type": "json_object"}},
            max_output_tokens=max_output_tokens,
        )


def is_retryable_provider_error(error: Exception) -> bool:
    """Retry only transient network and provider failures."""
    from openai import APIConnectionError, APITimeoutError, APIStatusError

    return isinstance(error, (APIConnectionError, APITimeoutError)) or (
        isinstance(error, APIStatusError)
        and error.status_code in (429, 500, 502, 503, 504)
    )
