import json
from pathlib import Path

import pytest

from src.study.videos import study_videos


@pytest.mark.integration
def test_published_lesson_clips_follow_search_index():
    asset = Path(__file__).resolve().parents[1] / "cloudflare/study-videos.json"
    assert json.loads(asset.read_text()) == study_videos(), "run uv run python -m scripts.study_videos"
