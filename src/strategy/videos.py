"""Offline, bounded retrieval for post-session learning. No transcript or hand leaves the worker."""
import re
from collections import Counter

from src.strategy.video_index import VIDEOS
from src.strategy.video_knowledge import KNOWLEDGE
from src.strategy.video_query import CONTEXT, STRONG, StudyQuery, parse_query


def _words(text):
    """English keywords and overlapping two-character Chinese terms."""
    return set(re.findall(r"(?=([一-鿿]{2}|(?<![a-z0-9])[a-z0-9]{2,}))", text.lower()))


def _build_index():
    # Rank within an excerpt on the actual teaching content. Generic words
    # shared across many lessons should not authorize a match by themselves.
    rows, counts = {}, Counter()
    for key, points in KNOWLEDGE.items():
        records = []
        for point in points:
            aliases = [t.lower().replace(" ", "") for t in point["terms"]]
            labels = _words(point["concept"] + " " + " ".join(point["terms"]))
            details = _words(" ".join(point[k] for k in ("takeaway", "example", "application")))
            counts.update(labels | details)
            records.append((point, aliases, labels, details))
        rows[key] = records
    common = {word for word, n in counts.items() if n > 3} | {"to", "and", "of", "cash", "pko", "mtt", "現金", "金桌", "怎麼", "如何", "什麼", "哪個", "為何", "為什", "哪些", "為甚"}
    for records in rows.values():
        for _, _, labels, details in records:
            labels.difference_update(common)
            details.difference_update(common)
    return rows


_INDEX = _build_index()


def _best(key, compact, words):
    def score(record):
        _, aliases, labels, details = record
        hits = sum(min(len(term), 8) for term in aliases if term in compact)
        direct = max(hits + (2 if hits >= 4 else 0), 2 * len(labels & words)) + len(labels & words) / 4
        return direct + min(len(details & words), 6) / 10

    record = max(_INDEX[key], key=score)
    return score(record), record[0]


def _reference_url(clip, at):
    if clip["seek_supported"]:
        return f"{clip['url'].split('&t=')[0]}&t={at}s"
    return clip["url"]


def video_lesson(clip: dict, point: dict | None = None) -> dict:
    """The most relevant teaching point, or the editorial default for a static article."""
    point = point or KNOWLEDGE[clip["key"]][0]
    return {
        **clip, "tags": list(clip["tags"]),
        **{key: value for key, value in point.items() if key not in {"terms", "bb_covers_opener"}},
        "reference_url": _reference_url(clip, point["at_sec"]),
    }


def blind_defense_lesson(clip: dict, bb_covers_opener: bool) -> dict | None:
    """Only cite the point demonstrating this direction of elimination risk."""
    for point in KNOWLEDGE[clip["key"]]:
        if point.get("bb_covers_opener") is bb_covers_opener:
            return video_lesson(clip, point)
    return None


def concept_catalog() -> list[dict]:
    """Let an MCP client reason about the scopes before sending a minimal query."""
    return [
        {
            "game_format": clip["game_format"], "context": clip["context"],
            "concepts": [p["concept"] for p in KNOWLEDGE[clip["key"]]],
        }
        for clip in VIDEOS
    ]


def _compatible(clip, study):
    if study.game_format and clip["game_format"] and clip["game_format"] != study.game_format:
        return False
    available, tags = set(clip["tags"]), study.tags
    if (tags & {"satellite", "pko", "chip-ev"}) - available:
        return False
    if "monotone" in available and "check-raise" in tags:
        return False
    if "probe-bet" in available and re.search(
        r"翻牌.*(?:跟注|跟了|我跟(?!他|對手|對方)|call).*轉牌|(?:轉牌|turn).*(?:再過|我過|過牌後|面對|對手先|他先|他下注|被下注|check.*bet)", study.text
    ):
        return False
    if "blind-defense" in available and not (tags & {"hj", "co"}) <= available:
        return False
    if "probe-bet" in available and re.search(r"單色|三同花|雙同花|四同花", study.text):
        return False
    # Explicit choices may clarify which street or stack is the subject.
    # Never let them change a stated pot type or turn texture.
    pots = {"srp", "3bet-pot", "4bet-pot", "limped-pot"}
    if available & pots and (tags & pots) - available:
        return False
    if "probe-bet" in available and (tags & {"blank", "overcard"}) - available:
        return False
    return True


def _rank(study: StudyQuery):
    text, tags = study.text, study.tags
    topic = study.focus
    compact, words = re.sub(r"\s+", "", text), _words(text)
    for clip in VIDEOS:
        if not _compatible(clip, study):
            continue
        available = set(clip["tags"])
        if topic or "pot-geometry" in available or ("pot-odds" in available and "pko" not in available):
            if topic == clip["key"]:
                _, point = _best(topic, compact, words)
                yield 1, clip, point
            continue
        if available & {"trainer", "tilt"}:
            # General phrases like "next time" and "close" only rank inside a chosen topic.
            continue
        if not study.required <= available or (tags & CONTEXT) - available:
            continue
        if "pko" in available and "pko" not in tags:
            continue
        if "multiway" in available and not tags & {"multiway", "squeeze", "isolation"}:
            continue
        common = tags & available
        relevance, point = _best(clip["key"], compact, words)
        if relevance < 3.25 and not common & (STRONG | CONTEXT | {"risk-premium", "isolation", "blockers"}):
            continue
        if relevance < 3.25 and len(common) < 2 and not common & (STRONG | {"risk-premium"}):
            continue
        score = len(common) + min(relevance, 10) / 10
        yield score, clip, point


def search_videos(
    query: str, game_format: str = "", limit: int = 3, *, concept: str | None = None,
) -> list[dict]:
    if not 1 <= len(query.strip()) <= 160 or game_format not in ("", "cash", "mtt") or not 1 <= limit <= 3:
        raise ValueError("Invalid study video search")
    study = parse_query(query, game_format)
    if not study:
        return []
    if concept is not None:
        return [
            video_lesson(clip, point)
            for clip in VIDEOS for point in KNOWLEDGE[clip["key"]]
            if point["concept"] == concept and _compatible(clip, study)
        ]
    ranked = sorted(_rank(study), key=lambda pair: -pair[0])
    return [video_lesson(clip, point) for _, clip, point in ranked[:limit]]


def video_reference(lesson: dict) -> str:
    def clock(seconds):
        return "%02d:%02d" % divmod(seconds, 60)

    span = f"{clock(lesson['at_sec'])}–{clock(lesson['end_sec'])}"
    seek = "" if lesson["seek_supported"] else "（手動定位）"
    return f"原片 · {lesson['title']} · {span}{seek}"


def video_note(query: str, game_format: str = "") -> tuple[str, str] | None:
    if not isinstance(query, str) or not query.strip() or len(query) > 160:
        return None
    results = search_videos(query, game_format, limit=1)
    if not results:
        return None
    lesson = results[0]
    return f"{lesson_text(lesson)}\n{video_reference(lesson)}", lesson["reference_url"]


def lesson_text(lesson: dict) -> str:
    return "\n".join((
        lesson["takeaway"], "片中例子　" + lesson["example"],
        "套用時　" + lesson["application"], lesson["boundary"],
    ))


def is_video_reference(url: str) -> bool:
    """Only reviewed links can become Telegram buttons."""
    return any(
        url == _reference_url(clip, point["at_sec"])
        for clip in VIDEOS for point in KNOWLEDGE[clip["key"]]
    )
