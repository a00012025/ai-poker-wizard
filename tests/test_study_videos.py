import json
from pathlib import Path

import pytest

from src.study.videos import study_videos


@pytest.mark.integration
def test_published_lesson_clips_follow_search_index():
    asset = Path(__file__).resolve().parents[1] / "cloudflare/study-videos.json"
    assert json.loads(asset.read_text()) == study_videos(), "run uv run python -m scripts.study_videos"


@pytest.mark.integration
@pytest.mark.parametrize(
    "lesson,at_sec",
    [
        ("bubble-blind-switch", 283),
        ("core-pko", 549),
        ("core-rfi-lojack-fours", 848),
        ("core-middle-deep-overpair", 2385),
    ],
)
def test_youtube_reference_lands_on_explanation_not_chapter_intro(lesson, at_sec):
    from urllib.parse import parse_qs, urlsplit

    clip = study_videos()[lesson]
    assert clip["at_sec"] == at_sec
    assert parse_qs(urlsplit(clip["reference_url"]).query)["t"] == [f"{at_sec}s"]
