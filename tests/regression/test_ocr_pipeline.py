"""Live paid screenshot regression checks."""
import asyncio
import json

import pytest

from tests.regression.harness import REPO_ROOT

pytestmark = [pytest.mark.ocr, pytest.mark.external]

_SNAPSHOTS_DIR = REPO_ROOT / "tests" / "snapshots"
_MANIFEST = json.loads((_SNAPSHOTS_DIR / "manifest.json").read_text())


@pytest.mark.integration
@pytest.mark.parametrize("hand_id", [
    row["hand_id"] for row in _MANIFEST if row["source_type"] == "image" and row["has_image"]
])
def test_snapshot_l1_ocr(hand_id):
    from scripts.snapshot_test import _compare_parse_fields
    from src.ocr.benchmark import read_image

    directory = _SNAPSHOTS_DIR / hand_id
    expected = json.loads((directory / "expected.json").read_text())
    hand = asyncio.run(read_image((directory / "input.jpeg").read_bytes()))
    assert hand
    assert not _compare_parse_fields(hand, expected)
