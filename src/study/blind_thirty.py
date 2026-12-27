"""30bb blind calls. Keep each SB shove with its own opening menu and six folds."""

from src.hands.position_constants import POSITION_ORDER
from src.study.bunching import Profile, _check, _seat_study, _strategy, _validate_jam

HANDS = ("22", "33", "44", "T8s", "T9s", "JTo", "KJo")
TABLES = {
    "c30-SB": ("MTTGeneral", "R2.1", "R3.5", "bc30-RAI"),
    "f7979-SB": ("MTTGeneral_8m", "R2", "R3", "ap-7979-SB-BB-RAI"),
}


def _early(jam):
    return [jam.removesuffix("SB") + seat for seat in POSITION_ORDER[:6]]


def profile(nodes, jam):
    game, open_code, blind_code, decision = TABLES[jam]
    path = [*_early(jam), jam, decision]
    history = ["F"] * 6 + ["RAI"]
    for i, key in enumerate(path):
        node = nodes[key]
        _check(node, POSITION_ORDER[i], "-".join(history[:i]), 2.5 if i < 7 else 32, game)
        if node["parent"] != (path[i - 1] if i else None):
            raise ValueError(f"Wrong sequence of blind decisions at {key}")
        prices = [
            a["code"] for a in node["actions"] if a["code"].startswith("R") and not a["jam"]
        ]
        expected = [open_code] if i < 6 else [blind_code] if i == 6 else []
        if prices != expected:
            raise ValueError(f"Unexpected opening menu at {key}")
    _validate_jam(nodes, jam, decision, HANDS)
    if not nodes[decision]["actions"][1]["jam"]:
        raise ValueError("BB must be all in after calling")
    _strategy(nodes[decision], "C")
    shoves = _strategy(nodes[jam], "RAI")
    folds = [_strategy(nodes[key], "F") for key in path[:6]]
    return Profile("SB", jam, decision, 61, [], [], shoves, folds)


def study(nodes, *, verify=False):
    results = {}
    for i, jam in enumerate(TABLES):
        spot = profile(nodes, jam)
        results[spot.decision] = _seat_study(
            spot, HANDS, _early(jam), spot.pot - nodes[spot.decision]["pot"],
            128, 100_000, 30002700 + i * 100, verify, max_workers=2, track_composition=True,
        )
    return results
