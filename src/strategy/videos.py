"""Offline, bounded retrieval for post-session learning. No transcript or hand leaves the worker."""
import re
from collections import Counter

from src.strategy.learning_goal import learning_goal
from src.strategy.video_conditions import flush_status
from src.strategy.video_cues import CUES
from src.strategy.video_index import VIDEOS
from src.strategy.video_knowledge import KNOWLEDGE
from src.strategy.video_library import library
from src.strategy.video_principles import PRINCIPLES
from src.strategy.video_query import (
    CONTEXT, STRONG, VIDEO_GAMES, StudyQuery, compatible_game, game_formats, normalize_question, parse_query,
)


def _words(text):
    """English keywords and overlapping two-character Chinese terms."""
    return set(re.findall(r"(?=([一-鿿]{2}|(?<![a-z0-9])[a-z0-9]{2,}))", text.lower()))


def _build_index():
    # Rank within an excerpt on the actual teaching content. Generic words
    # shared across many lessons should not authorize a match by themselves.
    rows, counts = {}, Counter()
    for key, points in KNOWLEDGE.items():
        if key in PRINCIPLES:
            continue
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
# Resolve ties by the specificity order in the cue table, independent of how
# the editorial files and the public catalog are grouped.
_METHODS = {clip["key"]: clip for clip in VIDEOS if clip["key"] in PRINCIPLES}
_MATCHERS = [
    (_METHODS[key], tuple(re.compile(pattern) for pattern in patterns))
    for key, patterns in CUES.items()
]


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
        **clip, "tags": list(clip["tags"]), "id": f"{clip['key']}@{point['at_sec']}",
        "kind": "method" if clip["key"] in PRINCIPLES else "example",
        **{key: value for key, value in point.items() if key not in {"terms", "bb_covers_opener"}},
        "reference_url": _reference_url(clip, point["at_sec"]),
    }


def blind_defense_lesson(clip: dict, bb_covers_opener: bool) -> dict | None:
    """Only cite the point demonstrating this direction of elimination risk."""
    for point in KNOWLEDGE[clip["key"]]:
        if point.get("bb_covers_opener") is bb_covers_opener:
            return video_lesson(clip, point)
    return None


def preview(lesson: dict) -> dict:
    """A selector should see the teaching decision and its scope before seeing evidence."""
    game = lesson["game_format"].upper()
    scope = lesson["context"].strip()
    if game and not scope.upper().startswith(game):
        scope = f"{game} {scope}"
    return {"id": lesson["id"], "concept": lesson["concept"], "scope": scope}


def _compatible(clip, study):
    if study.tags & {"triple-barrel", "mystery-bounty", "late-registration", "opener-position"} or re.search(
        r"第三張同花|成花轉牌|轉牌.{0,4}成花", study.text,
    ):
        return False
    if not compatible_game(clip["game_format"], study.game_format):
        return False
    available, tags = set(clip["tags"]), study.tags
    if {"river", "bluff-catching"} <= tags and "preflop" in available and "river" not in available:
        return False
    if {"pko", "isolation"} <= tags and "isolation" not in available:
        return False
    if not study.decisions <= available or (tags & {"satellite", "pko", "chip-ev", "squeeze"}) - available:
        return False
    key = clip["key"]
    # An individual caller exposed to action behind needs a different
    # explanation from a question about the joint fold probability.
    if key == "sandwich" and "shared-defense" in tags and not re.search(
        r"身後|後[家位]|還沒行動|夾在|一對|中對|弱對|底對|behind|sandwich|pair\b", study.text,
    ):
        return False
    if key == "set-mine" and tags & {"check-raise", "turn", "river", "3bet-pot"}:
        return False
    if key == "semi-bluff" and re.search("沒(?:有)?聽花|no flush draw", study.text):
        return False
    if key == "overlimp" and (tags & {"bb", "blind-vs-blind", "turn", "river", "check-raise"}
                              or re.search(r"small blind|\bsb\b|小盲", study.text)):
        return False
    if key == "trap" and "preflop" in tags and not tags & {"flop", "turn", "river"}:
        return False
    if key == "bluff-suit" and flush_status(study.text) == "flush-completes":
        return False
    if key == "high-card-call" and re.search(r"高[張牌].{0,4}翻牌|高[張牌].{0,4}牌面|high.card flop", study.text):
        return False
    if {"leakage", "final-table"} <= tags and "satellite" not in tags and not {"leakage", "final-table"} <= available:
        return False
    if key == "review-loss" and tags & {"geometry", "aggregate-reports", "off-tree"}:
        return False
    if "bluff-catching" in tags and key in {"bluff-ranks", "bluff-cost", "barrel-plan"}:
        return False
    if key == "bluff-blockers" and re.search(r"偷雞|我詐唬|when (?:i )?bluffing", study.text):
        return False
    if key == "flop-xr" and not tags & {"check-raise", "semi-bluff"} and re.search(
        r"跟一[槍注]|平跟|跟住|要跟|(?:can|should) i call", study.text,
    ):
        return False
    if key == "bluff-cost" and "turn" in tags and "river" not in tags:
        return False
    if "limped-pot" in available and "limped-pot" not in tags and re.search(
        r"(?:面對|遇到|跟注|跟推|facing).{0,10}(?:全下|推入|jam|shove)", study.text,
    ):
        return False
    if key == "high-card-call" and "check-raise" in tags:
        return False
    if "multiway" in tags and key in {"overpairs", "protection", "semi-bluff"}:
        return False
    if key == "multi" and re.search("超對|比牌面大|沒中|折價|價格|多一份", study.text):
        return False
    if key == "multi" and re.search(r"(?:我|在|輪到|換|^)(?:是|在|坐)?\s*(?:小盲|sb\b)", study.text):
        return False
    if key == "read-ranges" and tags & {"preflop", "limped-pot"} and not tags & {"flop", "turn", "river"}:
        return False
    if key in {"shove-folds", "shove-threshold", "split-sizes", "two-tone", "short-blind"} and tags & {
        "icm", "bubble", "final-table", "multiway",
    }:
        return False
    if key in {"split-sizes", "two-tone"} and tags & {"river", "turn"} and "flop" not in tags:
        return False
    if key in {"two-draw-value", "two-draw-bluff"} and "river" in tags and "turn" not in tags:
        return False
    if key == "test-blocker" and "river" not in tags and tags & {"multiway", "flop", "turn", "preflop"}:
        return False
    if key == "second-barrel" and re.search(
        r"面對.{0,8}第[二2]槍|對手.*(?:續打|第二槍)|(?:要不要|判斷)跟注|fac(?:e|ing).*barrel", study.text
    ):
        return False
    if key == "sb-limp" and re.search(
        r"面對(?:小盲|sb)|我(?:在|是|坐)? *(?:大盲|bb\b)|(?<!對)(?:大盲|\bbb\b).{0,6}(?:該|能(?:推|加注)|要不要|拿|反推)|facing.*limp", study.text
    ):
        return False
    if "satellite" in tags and "leakage" not in tags and clip["key"] == "leakage":
        return False
    if "monotone" in available and "check-raise" in tags:
        return False
    if "facing-block-bet" in tags and "raise" not in available:
        return False
    if key == "delayed-bet" and "probe-bet" in tags:
        return False
    if "probe-bet" in available and re.search(r"轉牌過牌範圍|turn 過牌範圍|我 check.?back 後河牌", study.text):
        return False
    if key == "barrel-plan" and tags & {"delayed-c-bet", "probe-bet"}:
        return False
    if key == "barrel-plan" and re.search(r"被打|面對.{0,8}注|facing a (?:small |large )?bet", study.text):
        return False
    if key == "barrel-plan" and re.search(r"翻牌.*(?:沒|不|未).{0,3}(?:c.?bet|下注|打)|過回|check.?back", study.text):
        return False
    if "probe-bet" in available and re.search(
        r"兩個盲(?:都)?跟|被跟|翻牌.*(?:跟注|跟了|我跟(?!他|對手|對方)|call).*轉牌|(?:轉牌|turn)(?:(?!翻牌).)*(?:再過|我過|過牌後|面對|對手先|他先|他下注|被下注|check.*bet)", study.text
    ):
        return False
    if key == "turn-xr" and re.search(
        r"繼續開|再開一槍|我.*打第[二2]槍|(?:我|先看)的?第二槍|第二槍(?:怎麼|要)打|should i barrel|雙花|兩門同花|two flush", study.text
    ):
        return False
    if "bluff-catching" in available and "bluff-catching" not in tags and re.search(
        r"成花|花色.*詐唬|missed flush", study.text
    ):
        return False
    if "blind-defense" in available and not (tags & {"hj", "co"}) <= available:
        return False
    if clip["key"] in {"iso-size", "overlimp"} and "blind-vs-blind" in tags:
        return False
    if key in {"sb-limp", "bb-isolate"}:
        if tags & {"icm", "bubble", "final-table", "turn", "river"} or re.search(
            r"\bitm\b(?!\s*很遠)|已進錢圈|進圈後|有獎金跳|單挑|最後兩(?:個)?人|heads.?up|\bhu\b", study.text
        ):
            return False
        # The small blind's call after a shove is a third decision.
        if re.search(r"(?:大盲|\bbb\b).{0,6}(?:全下|反推|all.?in|jam).{0,20}(?:跟注|跟推|接推|call)", study.text):
            return False
    if clip["key"] == "delayed-bet" and re.search(r"面對|防守|facing|against|過牌範圍|check.?back 後河牌", study.text):
        return False
    if clip["key"] in {"high-card-call", "backdoor-raise", "dry-raise"} and (
        (tags & {"river", "turn"} and "flop" not in tags)
        or re.search(r"(?:按鈕|btn).{0,12}(?:大盲|bb).{0,4}(?:再加|3.?bet)|我.{0,4}(?:跟了?|接).{0,7}再加注", study.text)
    ):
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
        if clip["key"] in PRINCIPLES:
            continue
        if not _compatible(clip, study):
            continue
        available = set(clip["tags"])
        if clip["key"] == "multi" and "squeeze" in tags and re.search(r"同花連[張牌]|suited connectors?", text):
            continue
        if clip["key"] == "bubble-cover" and not tags & {"bubble", "icm", "risk-premium", "covered", "covering"}:
            continue
        if clip["key"] == "bvb" and "blind-vs-blind" not in tags:
            continue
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
        if clip["key"] == "turn-xr" and not (
            tags & {"double-barrel", "check-raise"} or ("turn" in tags and re.search(r"加注|全下|raise|shove", text))
        ):
            continue
        if clip["key"] == "wrong-size" and not tags & {"off-tree", "3bet", "3bet-pot"}:
            continue
        if relevance < 3.25 and not common & (STRONG | CONTEXT | {"risk-premium", "isolation", "blockers"}):
            continue
        if relevance < 3.25 and len(common) < 2 and not common & (STRONG | {"risk-premium"}):
            continue
        score = len(common) + min(relevance, 10) / 10
        yield score, clip, point


def _principles(study: StudyQuery):
    """Require both the decision and the proposed mechanism, independent of any hole cards."""
    if study.focus == "tilt":
        return
    for clip, cues in _MATCHERS:
        named = "all-in-threshold" in study.decisions and "all-in-threshold" in clip["tags"]
        if (named or all(cue.search(study.text) for cue in cues)) and _compatible(clip, study):
            key = clip["key"]
            yield len(cues) + _diagnostic(key, study.text), clip, KNOWLEDGE[key][0]


def _diagnostic(key, text):
    """Specific questions take precedence over other topics in the same request."""
    if key == "set-mine" and re.search(r"暗三|三條|小口袋對|set.?min", text):
        return 4
    if key == "implied-odds" and re.search(r"賠率.{0,3}不夠|隱含賠率|implied odds|(?:中|成[順花]).{0,7}多[收贏]", text):
        return 3
    if key == "showdown-bias":
        return 3
    if key == "catch-removal" and re.search("花色|同牌力", text):
        return 2
    if key == "sandwich":
        return 2 if re.search("夾|(?:後面|後位|身後).{0,7}(?:還|沒|能)", text) else 0
    if key == "mix-coverage":
        return bool(re.search("保護.{0,10}過牌範圍", text))
    if key == "sb-limp":
        return bool(re.search("補齊|補半|limp", text))
    if key in {"thin-value", "mdf"}:
        return 2
    if key == "randomize":
        return bool(re.search("抽|亂數|rng", text))
    if key == "semi-bluff":
        return bool(re.search("半詐|兩頭順|semi.?bluff|oesd", text))
    if key == "protection":
        return bool(re.search("多少|量化|衡量|估算|怎麼估|指標", text))
    return key in {
        "zero-frequency", "bet-purpose", "induce", "iso-size", "set-mine", "reverse-implied",
        "overlimp", "dry-raise", "one-suit-big", "delayed-bet", "shove-folds", "reshove-folds",
    }


# These demonstrations answer the same question in a more specific context.
# E.g. the table-wide ICM example needs a second stack facing the leader.
_DEMONSTRATIONS = {
    "bet-purpose": {"hj-covered", "pot-odds-river"},
    "bounty-risk": {"pko"},
    "catch-removal": {"bluff-blockers"},
    "counterexample": {"reports-flop"},
    "lock-upstream": {"river-lock"},
    "overcard-turn": {"turn-xr"},
    "range-or-nuts": {"geometry-small", "probe", "probe-high"},
    "realization": {"pot-odds-flop"},
    "river-plan": {"geometry", "geometry-probe", "geometry-small"},
    "sandwich": {"multi"},
    "stage-pressure": {"bvb", "leakage"},
    "test-blocker": {"bluff-blockers"},
    "thin-raise": {"turn-xr"},
}


def _specific_example(study, method, example):
    if method == "backdoor-raise" and example == "flop-xr":
        return bool(re.search(r"後門(?:同)?花|backdoor flush", study.text))
    if method == "catch-removal" and re.search(r"擋掉誰|擋什麼|擋到?哪|有沒有擋到|同牌力|what (?:do|should) i block", study.text):
        return False
    if method == "overbet" and example == "pot-odds-river":
        return bool(study.tags & {"bluff-catching", "bluff-ratio"})
    if method == "stage-pressure" and example == "risk":
        return bool(re.search("第二|領先|大碼|第一|chip leader|second|最大籌碼", study.text))
    if method == "stage-pressure" and example == "bubble-cover":
        return bool(study.tags & {"co", "covering", "covered", "blind-defense"})
    return example in _DEMONSTRATIONS.get(method, ())


_TITLES = {
    point["concept"]: video_lesson(clip, point)
    for clip in VIDEOS for point in KNOWLEDGE[clip["key"]]
}


def titled_lesson(query: str) -> dict | None:
    """An exact editorial title can mention a range or frequency without requesting solver data."""
    title = query.strip()
    return _TITLES.get(title) or library().titles.get(title)


def search_videos(
    query: str, game_format: str = "", limit: int = 3, *, concept: str | None = None,
) -> list[dict]:
    if not 1 <= len(query.strip()) <= 160 or (game_format and game_format not in VIDEO_GAMES) or not 1 <= limit <= 3:
        raise ValueError("Invalid study video search")
    if chapter := titled_lesson(query):
        # A title about changing formats can name both cash and MTT. The
        # caller's explicit format must still match the editorial scope.
        games = {game_format} if game_format else game_formats(normalize_question(query), "")
        if games == {"mtt", "cash"}:
            games = set()
        if len(games) > 1 or not compatible_game(chapter["game_format"], next(iter(games), "")):
            return []
        return [chapter] if concept in (None, chapter["id"], chapter["concept"]) else []
    study = parse_query(query, game_format)
    if not study:
        return []
    if concept is not None and "@" not in concept:
        return [
            video_lesson(clip, point)
            for clip in VIDEOS for point in KNOWLEDGE[clip["key"]]
            if point["concept"] == concept and _compatible(clip, study)
        ]
    methods = sorted(_principles(study), key=lambda pair: -pair[0])
    examples = sorted(_rank(study), key=lambda pair: -pair[0])
    ranked = methods or examples
    if methods and examples and examples[0][0] >= 1:
        if _specific_example(study, methods[0][1]["key"], examples[0][1]["key"]):
            ranked = examples
    # A supplied chapter id must be a candidate for *this* question. Never
    # trust the caller to carry over the original subject or game format.
    count = 3 if concept is not None else limit
    choices = [video_lesson(clip, point) for _, clip, point in ranked[:count]]
    # Supplementary examples must not turn a price calculation into a
    # decision about firing again after a missed draw.
    if choices and choices[0]["key"] in {"implied-odds", "shove-folds", "set-mine"}:
        choices = choices[:1]
    elif len(ranked) < 3:
        choices = library().find(study, count, choices)
    if concept is not None:
        return [match for match in choices if match["id"] == concept]
    return choices


def video_reference(lesson: dict) -> str:
    def clock(seconds):
        return "%02d:%02d" % divmod(seconds, 60)

    span = f"{clock(lesson['at_sec'])}–{clock(lesson['end_sec'])}"
    seek = "" if lesson["seek_supported"] else "（手動定位）"
    return f"原片 · {lesson['title']} · {span}{seek}"


def video_note(query: str, game_format: str = "") -> tuple[str, str] | None:
    if not isinstance(query, str) or not query.strip() or len(query) > 160 or learning_goal(query) == "solver":
        return None
    results = search_videos(query, game_format, limit=1)
    if not results:
        return None
    lesson = results[0]
    return f"{lesson_text(lesson)}\n{video_reference(lesson)}", lesson["reference_url"]


def lesson_text(lesson: dict, *, exercise=False) -> str:
    parts = [lesson["takeaway"], "怎麼用　" + lesson["application"],
             "適用界線　" + lesson["boundary"], "片中示範　" + lesson["example"]]
    if exercise and lesson.get("exercise"):
        parts.append("教練另擬　" + lesson["exercise"])
    return "\n\n".join(parts)


def is_video_reference(url: str) -> bool:
    """Only reviewed links can become Telegram buttons."""
    return any(
        url == _reference_url(clip, point["at_sec"])
        for clip in VIDEOS for point in KNOWLEDGE[clip["key"]]
    ) or url in library().urls
