"""Two independent quotas per training day. Rest days never consume a pair."""
from collections import Counter
from datetime import datetime
from zoneinfo import ZoneInfo

TARGET = 50
TPE = ZoneInfo("Asia/Taipei")
_SPOTS = {
    "rfi": "RFI", "short_rfi": "短碼 RFI", "bb": "BB Defense", "open": "Facing Open",
    "threebet": "Facing 3bet", "squeeze": "Facing Open + Call",
    "bvb_preflop": "BvB Preflop",
}
_SCENARIOS = {"standard": "ChipEV 等碼", "chip": "ChipEV 非對稱", "icm": "ICM 非對稱"}
_MODES = tuple(_SCENARIOS)


def _preflop_key(mode, spot):
    # Existing standard assignments and scores retain their original key.
    return spot if mode == "standard" else f"{mode}_{spot}"


_PARTS = {_preflop_key(mode, spot): (mode, spot) for mode in _MODES for spot in _SPOTS}


def preflop_parts(node: str) -> tuple[str, str]:
    if node not in _PARTS:
        raise ValueError("未知翻前主題")
    return _PARTS[node]


PREFLOP = {node: f"{_SPOTS[spot]} · {_SCENARIOS[mode]}"
           for node, (mode, spot) in _PARTS.items()}
POSTFLOP = {
    "ip_blinds": "SRP IP vs Blinds", "blinds_ip": "SRP Blinds vs IP",
    "oop_field": "SRP OOP vs IP", "ip_field": "SRP IP vs OOP",
    "bvb": "BvB Flop", "three_ip": "3bet Pot IP", "three_oop": "3bet Pot OOP",
    "turn_xx": "Turn after X-X", "turn_bc": "Turn after B-C",
    "turn_xrc": "Turn after X-R-C",
}
NAMES = PREFLOP | POSTFLOP
# The third column is the first cycle's scenario. Rotate each row every
# cycle so even spots appearing once per cycle see all three distributions.
_SCHEDULE = (
    ("rfi", "ip_blinds", "standard"),
    ("bb", "blinds_ip", "chip"),
    ("open", "oop_field", "icm"),
    ("threebet", "three_ip", "chip"),
    ("short_rfi", "ip_field", "standard"),
    ("squeeze", "three_oop", "chip"),
    ("bvb_preflop", "bvb", "icm"),
    ("bb", "turn_xx", "standard"),
    ("open", "turn_bc", "chip"),
    ("rfi", "ip_blinds", "icm"),
    ("threebet", "turn_xrc", "standard"),
)
LENGTH = len(_SCHEDULE) + 1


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


def pair_for(number, days):
    index = (number - 1) % LENGTH
    if index < len(_SCHEDULE):
        spot, post, first = _SCHEDULE[index]
        mode = _MODES[(_MODES.index(first) + cycle_number(number) - 1) % len(_MODES)]
        return _preflop_key(mode, spot), post
    stats = scores(d for d in days if number - index <= d["number"] < number)

    def weakest(options):
        return min(options, key=lambda key: stats.get(key, (0, 2))[1])

    return weakest(PREFLOP), weakest(POSTFLOP)


def cycle_number(number):
    # Retest the same turn line within a cycle.
    return (number - 1) // LENGTH + 1
