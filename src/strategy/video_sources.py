"""Source checks for the curated pilot. The input archive stays read-only."""
import json
import re
from pathlib import Path

from src.strategy.video_index import SOURCES, VIDEOS

_TIMESTAMP = re.compile(r"^\s*\(?(?:(\d+):)?(\d{1,2}):([0-5]\d)\s*[:–—-]?\s+(.+?)\)?\s*$")


def youtube_chapters(page: str):
    """Prefer the author's timeline even when the player omits a marker."""
    for match in re.finditer(r'"shortDescription":\s*', page):
        try:
            description, _ = json.JSONDecoder().raw_decode(page, match.end())
        except ValueError:
            continue
        chapters = {}
        for line in description.splitlines():
            if found := _TIMESTAMP.match(line):
                h, m, s, name = found.groups()
                chapters[(int(h or 0) * 60 + int(m)) * 60 + int(s)] = name
        if len(chapters) >= 2:
            return "description", sorted(chapters.items())
    if re.search(r'"key":\s*"AUTO_CHAPTERS"', page):
        chapters = {}
        for match in re.finditer(r'"chapterRenderer":\s*', page):
            try:
                data, _ = json.JSONDecoder().raw_decode(page, match.end())
                chapters[int(data["timeRangeStartMillis"]) // 1000] = data["title"]["simpleText"]
            except (ValueError, KeyError, TypeError):
                continue
        if chapters:
            return "auto", sorted(chapters.items())
    return "missing", []


def audit_archive(root: Path):
    """Join by provider ID rather than a filename or release date."""
    files = {}
    for path in root.glob("*/metadata.json"):
        item = json.loads(path.read_text())
        url = ("https://www.youtube.com/watch?v=" + item["video_id"]
               if item["provider"] == "Youtube" else item["source_url"])
        files[url] = (path.parent, item)
    for date, (title, url, duration, _) in SOURCES.items():
        folder, item = files[url]
        if item["name"] != title or not (folder / item["video_file"]).is_file():
            raise ValueError(f"Media mismatch for {date}")
        english, = (folder / name for name in item["subtitle_files"] if name.endswith(".en.vtt"))
        starts = [int(h)*3600 + int(m)*60 + int(s) for h,m,s in re.findall(
            r"(?m)^(\d+):(\d+):(\d+)\.\d+ -->", english.read_text(encoding="utf-8-sig"))]
        if not starts or max(starts) > duration + 5:
            raise ValueError(f"Check English caption timing for {date}")
        for clip in VIDEOS:
            if clip["date"] == date and not any(clip["start_sec"] <= t < clip["end_sec"] for t in starts):
                raise ValueError(f"No English captions for {clip['key']}")
        yield date, url, len(starts)
