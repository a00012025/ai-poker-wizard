"""Two independent quotas per training day. Rest days never consume a pair."""
from collections import Counter
from datetime import datetime
from zoneinfo import ZoneInfo

TARGET = 50
TPE = ZoneInfo("Asia/Taipei")
PREFLOP = {
    "rfi": "RFI", "short_rfi": "短碼 RFI", "bb": "BB Defense", "open": "Facing Open",
    "threebet": "Facing 3bet", "squeeze": "Facing Open + Call",
    "bvb_preflop": "BvB Preflop",
}
POSTFLOP = {
    "ip_blinds": "SRP IP vs Blinds", "blinds_ip": "SRP Blinds vs IP",
    "oop_field": "SRP OOP vs IP", "ip_field": "SRP IP vs OOP",
    "bvb": "BvB Flop", "three_ip": "3bet Pot IP", "three_oop": "3bet Pot OOP",
    "turn_xx": "Turn after X-X", "turn_bc": "Turn after B-C",
    "turn_xrc": "Turn after X-R-C",
}
NAMES = PREFLOP | POSTFLOP
PAIRS = (
    ("rfi", "ip_blinds"), ("bb", "blinds_ip"), ("open", "oop_field"),
    ("threebet", "three_ip"), ("short_rfi", "ip_field"), ("squeeze", "three_oop"),
    ("bvb_preflop", "bvb"), ("bb", "turn_xx"), ("open", "turn_bc"),
    ("rfi", "ip_blinds"), ("threebet", "turn_xrc"),
)
LENGTH = len(PAIRS) + 1


def current_number(days, now: datetime) -> int:
    if not days:
        return 1
    last = days[-1]
    finished = last["completed_at"]
    if finished and finished.astimezone(TPE).date() < now.astimezone(TPE).date():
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
    if index < len(PAIRS):
        return PAIRS[index]
    stats = scores(d for d in days if number - index <= d["number"] < number)

    def weakest(options):
        return min(options, key=lambda key: stats.get(key, (0, 2))[1])

    return weakest(PREFLOP), weakest(POSTFLOP)


def cycle_number(number):
    # Retest the same turn line within a cycle.
    return (number - 1) // LENGTH + 1
