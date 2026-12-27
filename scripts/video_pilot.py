"""Audit video sources or preview local search without the coach model."""

import argparse
import json
from pathlib import Path

from src.strategy.video_sources import audit_archive, youtube_chapters
from src.strategy.videos import video_note


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    action = parser.add_mutually_exclusive_group(required=True)
    action.add_argument("--query", help="post-session study question")
    action.add_argument("--audit", type=Path, metavar="MEDIA_ROOT")
    parser.add_argument("--local-english", type=Path, help="directory of supplemental <source key>.en.vtt files")
    parser.add_argument("--youtube", action="store_true", help="also fetch public chapter markers")
    args = parser.parse_args()
    if args.query is not None:
        print(*(video_note(args.query) or ("沒有合適的片段。",)), sep="\n")
        return

    for date, url, cues in audit_archive(args.audit, args.local_english):
        row = dict(date=date, url=url, english_cues=cues)
        if args.youtube and url.startswith("https://www.youtube.com/watch?v="):
            import requests

            page = requests.get(url, timeout=20)
            page.raise_for_status()
            row["source"], row["chapters"] = youtube_chapters(page.text)
        print(json.dumps(row, ensure_ascii=False))


if __name__ == "__main__":
    main()
