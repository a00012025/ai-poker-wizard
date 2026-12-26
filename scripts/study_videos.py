"""Export the public lesson clips with uv run python -m scripts.study_videos."""

import json
from pathlib import Path

from src.study.videos import study_videos


if __name__ == "__main__":
    path = Path("cloudflare/study-videos.json")
    path.write_text(json.dumps(study_videos(), ensure_ascii=False, indent=2) + "\n")
