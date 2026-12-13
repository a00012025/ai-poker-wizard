"""Two independent quotas per training day. Rest days never consume a pair."""
from collections import Counter
from datetime import datetime
from zoneinfo import ZoneInfo

TARGET = 50
TPE = ZoneInfo("Asia/Taipei")
PREFLOP = {
    "rfi": "RFI", "short_rfi": "短碼 RFI", "bb": "BB Defense", "open": "Facing Open",
    "threebet": "Facing 3bet", "squeeze": "Facing Open + Call",
    "limp": "Facing SB Limp",
}
POSTFLOP = {
    "ip_cbet": "IP Flop C-bet", "oop_def": "OOP Flop Defense",
    "ip_def": "IP Flop Defense", "oop_cbet": "OOP Flop C-bet",
    "probe": "Turn Probe", "barrel": "Turn Double Barrel",
    "delay": "Delayed C-bet", "three_cbet": "3bet Pot Flop C-bet",
    "three_def": "3bet Pot Flop Defense",
}
NAMES = PREFLOP | POSTFLOP
PAIRS = (
    ("rfi", "ip_cbet"), ("bb", "oop_def"), ("open", "ip_def"),
    ("threebet", "oop_cbet"), ("squeeze", "probe"), ("limp", "barrel"),
    ("short_rfi", "delay"), ("bb", "three_cbet"), ("open", "three_def"),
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
    # The day-ten retest must use this cycle's IP/OOP variant.
    return (number - 1) // LENGTH + 1
