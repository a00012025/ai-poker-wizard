"""Two independent quotas per training day. Rest days never consume a pair."""
import json
from collections import Counter
from datetime import datetime, timedelta, timezone
from pathlib import Path
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

_TOPICS = json.loads(Path(__file__).with_name("daily_topics.json").read_text(encoding="utf-8"))
TARGET = _TOPICS["target"]
try:
    TPE = ZoneInfo("Asia/Taipei")
except ZoneInfoNotFoundError:
    TPE = timezone(timedelta(hours=8))
PREFLOP = _TOPICS["preflop"]
POSTFLOP = _TOPICS["postflop"]
MIXED, = _TOPICS["mixed"]
NAMES = PREFLOP | POSTFLOP | _TOPICS["mixed"]


def preflop_parts(node: str) -> tuple[str, str]:
    if node not in PREFLOP:
        raise ValueError("未知翻前主題")
    if node.startswith(("chip_", "icm_")):
        mode, spot = node.split("_", 1)
        return mode, spot
    return "standard", node


def current_number(days, now: datetime) -> int:
    if not days:
        return 1
    last = days[-1]
    if last["completed_at"] and last["assigned_on"] < now.astimezone(TPE).date():
        return last["number"] + 1
    return last["number"]


def scores(days):
    hands, points = Counter(), Counter()
    for day in days:
        for slot in day["slots"]:
            if slot["hands"]:
                key = slot["node"]
                hands[key] += slot["hands"]
                points[key] += slot["score"] * slot["hands"]
    return {key: (n, points[key] / n) for key, n in hands.items()}


def is_review(number):
    return number % 7 == 0


def cycle_number(number):
    # The review following the 42nd regular day still belongs to cycle two.
    return (number - number // 7 - 1) // len(PREFLOP) + 1


def _start(cycle):
    regular = (cycle - 1) * len(PREFLOP)
    return regular + regular // 6 + 1


def schedule(number, days):
    """Replay frozen assignments, swapping displaced topics into later slots."""
    cycle = cycle_number(number)
    start, stop = _start(cycle), _start(cycle + 1)
    pairs = (pair.copy() for pair in _TOPICS["rotation"])
    rows = {n: None if is_review(n) else next(pairs) for n in range(start, stop)}
    for day in days:
        n = day["number"]
        if n not in rows:
            continue
        actual = [slot["node"] for slot in day["slots"]]
        if rows[n]:
            for i, key in enumerate(actual):
                if rows[n][i] != key:
                    for later in range(n + 1, stop):
                        if rows[later] and rows[later][i] == key:
                            rows[later][i] = rows[n][i]
                            break
        rows[n] = actual
    return rows


def visit_for(number, node, days):
    if node not in POSTFLOP:
        return 1
    if is_review(number):
        previous = next((d["number"] for d in reversed(days)
                         if d["number"] < number and not is_review(d["number"])
                         and d["slots"][1]["node"] == node), None)
        if previous:
            number = previous
    start = _start(cycle_number(number))
    repeated = any(start <= d["number"] < number and not is_review(d["number"])
                   and d["slots"][1]["node"] == node for d in days)
    return 2 * cycle_number(number) - 1 + repeated


REVIEW_BANDS = ((.75, 3), (.85, 7), (.90, 14), (.95, 24), (float("inf"), 36))


def interval(score):
    return next(gap for threshold, gap in REVIEW_BANDS if score < threshold)


def results(days):
    """Completed sets only. Each street can finish on a different date."""
    history = {}
    for day in days:
        for slot in day["slots"]:
            if slot["hands"] < TARGET:
                continue
            finished = slot.get("finished_at") or day["completed_at"]
            date = finished.astimezone(TPE).date() if finished else day.get("assigned_on")
            history.setdefault(slot["node"], []).append((date, slot["score"]))
    return history


def pair_for(number, days, *, losses=None, today=None):
    rows = schedule(number, days)
    if rows[number]:
        return tuple(rows[number])
    today = today or datetime.now(TPE).date()
    past = [d for d in days if d["number"] < number]
    history = results(past)
    stats = scores(past)

    def priority(node):
        attempts = history[node]
        date, score = attempts[-1]
        age = (today - date).days if date else 0
        decline = max(0, attempts[-2][1] - score) if len(attempts) > 1 else 0
        base = preflop_parts(node)[1] if node in PREFLOP else node
        loss, _ = (losses or {}).get(base, (0, 0))
        return (age >= 2, age - interval(score), decline, -score, -stats[node][1], loss)

    def choose(options):
        return max((n for n in options if n in history), key=priority, default=next(iter(options)))

    return choose(PREFLOP), choose(POSTFLOP)
