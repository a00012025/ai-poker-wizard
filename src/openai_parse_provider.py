"""OpenAI adapter for text and image hand extraction."""

import asyncio
import base64
import json
import re


class OpenAIParseProvider:
    """Keep provider request shapes outside the deterministic parse logic."""

    def __init__(self, client):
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
            store=False,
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
    try:
        from openai import APIConnectionError, APITimeoutError, APIStatusError
    except ModuleNotFoundError as exc:
        if exc.name != "openai":
            raise
        return isinstance(error, (ConnectionError, TimeoutError))

    return isinstance(error, (APIConnectionError, APITimeoutError)) or (
        isinstance(error, APIStatusError)
        and error.status_code in (429, 500, 502, 503, 504)
    )


def accumulate_usage(acc: dict, response):
    """Record each API call, even if the provider omits usage."""
    usage = getattr(response, "usage", None)
    input_detail = getattr(usage, "input_tokens_details", None)
    output_detail = getattr(usage, "output_tokens_details", None)
    for key, value in (
        ("prompt_tokens", getattr(usage, "input_tokens", 0)),
        ("completion_tokens", getattr(usage, "output_tokens", 0)),
        ("cached_tokens", getattr(input_detail, "cached_tokens", 0)),
        ("thinking_tokens", getattr(output_detail, "reasoning_tokens", 0)),
        ("total_tokens", getattr(usage, "total_tokens", 0)),
        ("api_calls", 1),
    ):
        acc[key] = acc.get(key, 0) + (value or 0)


async def read_image_json(generate_image, image, mime, prompt, *, logger, usage_acc=None, timeout=300, attempts=3):
    for attempt in range(attempts):
        try:
            response = await asyncio.wait_for(
                generate_image(image, mime, prompt),
                timeout=timeout,
            )
            break
        except Exception as exc:
            if attempt + 1 == attempts or not is_retryable_provider_error(exc):
                raise
            logger.warning("Retrying image parse: %s", exc)
            await asyncio.sleep(2**attempt)
    if usage_acc is not None:
        accumulate_usage(usage_acc, response)
    return response_json(response, logger)


def response_json(response, logger) -> dict:
    text = response.output_text or ""
    match = re.search(r"```json\s*(.*?)\s*```", text, re.DOTALL)
    try:
        result = json.loads(match.group(1) if match else text)
        return result if isinstance(result, dict) else {}
    except json.JSONDecodeError as exc:
        logger.warning("Invalid parser JSON: %s", exc)
        return {}
