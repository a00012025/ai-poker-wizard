"""Source checks for the video library. The input archive stays read-only."""
import json
import re
from collections import defaultdict
from pathlib import Path

from src.strategy.video_index import SOURCES, TRANSCRIBED, VIDEOS
from src.strategy.video_knowledge import KNOWLEDGE
from src.strategy.video_library import lessons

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


def audit_captions(path: Path, duration: int, spans: list[tuple[int, int]]) -> int:
    if not path.name.endswith(".en.vtt"):
        raise ValueError(f"Expected English captions for {path.name}")

    def timestamp(text):
        h, m, s = text.split(":")
        return int(h) * 3600 + int(m) * 60 + float(s)

    cues = [(timestamp(a), timestamp(b)) for a, b in re.findall(
        r"(?m)^(\d+:\d+:\d+\.\d+)\s+-->\s+(\d+:\d+:\d+\.\d+)", path.read_text(encoding="utf-8-sig"),
    )]
    if not cues or max(b for _, b in cues) > duration + 5:
        raise ValueError(f"Check caption timing for {path.name}")
    for start, end in spans:
        if not 0 <= start < end <= duration or not any(a < end and b > start for a, b in cues):
            raise ValueError(f"No English captions for span {start}–{end} in {path.name}")
    return len(cues)


def audit_archive(root: Path, local_english: Path | None = None):
    """Join by provider ID rather than a filename or release date."""
    files = {}
    for path in root.glob("*/metadata.json"):
        item = json.loads(path.read_text())
        url = ("https://www.youtube.com/watch?v=" + item["video_id"]
               if item["provider"] == "Youtube" else item["source_url"])
        files[url] = (path.parent, item)
    spans = defaultdict(list)
    for clip in VIDEOS:
        for point in KNOWLEDGE[clip["key"]]:
            spans[clip["date"]].append((point["at_sec"], clip["end_sec"]))
    for lesson in lessons():
        spans[lesson["date"]].append((lesson["at_sec"], lesson["end_sec"]))
    for date, (title, url, duration, _) in SOURCES.items():
        folder, item = files[url]
        if item["name"] != title or not (folder / item["video_file"]).is_file():
            raise ValueError(f"Media mismatch for {date}")
        if date in TRANSCRIBED:
            if local_english is None:
                raise ValueError("Supply --local-english with the locally transcribed English sidecars.")
            english = local_english / f"{date}.en.vtt"
        else:
            english, = (folder / name for name in item["subtitle_files"] if name.endswith(".en.vtt"))
        yield date, url, audit_captions(english, duration, spans[date])
