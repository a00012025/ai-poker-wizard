"""When Telegram sends a document, trust its MIME type before its suffix."""

import pytest

from src.telegram_bot.uploads import _is_image_document


@pytest.mark.telegram
@pytest.mark.parametrize("mime,filename,image", [
    ("IMAGE/PNG", "no-suffix", True),
    ("image/heic", "IMG.HEIC", True),
    ("image/gif", "animated.jpg", False),
    ("application/zip", "hands.zip", False),
    ("text/plain", "history.png", False),
    (None, "notes.txt", False),
    *[(None, f"photo.{ext}", True) for ext in ("png", "jpg", "jpeg", "webp", "heic", "heif")],
])
def test_document_image_routing(mime, filename, image):
    assert _is_image_document(mime, filename) is image
