"""Read an original benchmark image through the live hand parser."""
from contextlib import aclosing


async def read_image(image_bytes: bytes, user_text: str = "") -> dict | None:
    from src.poker_session import PokerSession

    mime_type = "image/png" if image_bytes.startswith(b"\x89PNG") else "image/jpeg"
    async with aclosing(PokerSession(db=None)) as session:
        return await session._parse_hand_from_image(
            0, image_bytes, mime_type, user_text=user_text, usage_acc={})
