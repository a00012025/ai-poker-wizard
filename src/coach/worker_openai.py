"""Non-streaming Responses API for Workers with an injected HTTP transport."""
from src.provider_errors import LLMAPIUnavailableError


class _Record(dict):
    """Expose SDK fields without changing the serialized Responses payload."""

    def __getattr__(self, name):
        try:
            return _fields(self[name])
        except KeyError:
            raise AttributeError(name) from None


def _fields(value):
    if isinstance(value, dict):
        return _Record(value)
    if isinstance(value, list):
        return [_fields(item) for item in value]
    return value


class _Response(_Record):
    @property
    def output_text(self):
        return "".join(
            part.text for item in self.output if item.type == "message"
            for part in item.content if part.type == "output_text"
        )


class Responses:
    def __init__(self, post):
        self.post = post

    async def create(self, **kwargs):
        body = await self.post(kwargs)
        if not isinstance(body, dict) or body.get("error") or not isinstance(body.get("output"), list):
            raise LLMAPIUnavailableError("OpenAI response unavailable")
        return _Response(body)
