"""Fold-conditioned BB calls against short shoves in eight-seat Chip EV games."""

from dataclasses import dataclass
from math import hypot

from src.hands.position_constants import POSITION_ORDER
from src.study.bunching import Profile, _check, _seat_study, _strategy, _validate_jam
from src.study.button_three import sample_replies


@dataclass(frozen=True)
class OpeningGame:
    game: str
    seats: tuple[str, ...]
    hands: tuple[str, ...]
    seed: int
    per_batch: int = 100_000
    fixed: tuple[tuple[str, str], ...] = ()


TINY_HANDS = ("82o", "52o", "32o", "87o")
BUTTON_GAMES = {
    depth: OpeningGame(
        "MTTGeneral", ("BTN",), ("72o", "73o", "82o", "32o", "72s", "T8o", "87o"),
        2026122700 + 100 * depth, per_batch=80_000,
    )
    for depth in range(2, 6)
}
GAMES = {
    2: OpeningGame("MTTGeneral", ("UTG+1", "CO"), TINY_HANDS, 202700),
    3: OpeningGame("MTTGeneral", ("UTG+1", "CO"), TINY_HANDS, 302700),
    4: OpeningGame(
        "MTTGeneral",
        ("HJ",),
        ("94s", "93s", "83s", "63s"),
        20261226,
        per_batch=80_000,
        fixed=(("83s", "AKo"), ("63s", "AKo")),
    ),
    6: OpeningGame(
        "MTTGeneral", ("UTG", "UTG+1", "CO", "BTN"), ("87s", "J8s", "K9o"), 602700
    ),
    9: OpeningGame("MTTMRonlyGeneral", ("CO", "BTN"), ("A2o", "22", "K9o"), 902700),
}


def _folders(depth, pusher):
    index = POSITION_ORDER.index(pusher)
    return [
        *(f"c{depth}-{seat}" for seat in POSITION_ORDER[:index]),
        *(f"d{depth}-{pusher}-{seat}-2jam" for seat in POSITION_ORDER[index + 1 : 7]),
    ]


def profile(nodes, *, depth=4, pusher="HJ"):
    game = BUTTON_GAMES.get(depth) if pusher == "BTN" else None
    game = game or GAMES.get(depth)
    if not game or pusher not in game.seats:
        raise ValueError("Unknown short-stack opening game")
    jam, decision = f"c{depth}-{pusher}", f"c{depth}-BB-{pusher}"
    folders = _folders(depth, pusher)
    index = POSITION_ORDER.index(pusher)
    late = folders[index:]
    history = []
    parent = None
    path = [*folders[:index], jam, *late, decision]
    for seat, key in zip(POSITION_ORDER, path, strict=True):
        node = nodes[key]
        pot = 2.5 + depth if "RAI" in history else 2.5
        _check(node, seat, "-".join(history), pot, game=game.game, stacks=[depth] * 8)
        if node.get("parent") != parent:
            raise ValueError(f"Unexpected parent at {key}")
        # All responders cite the opener even when the preceding seat folds.
        if "RAI" not in history:
            parent = key
        history.append("RAI" if key == jam else "F")
    _validate_jam(nodes, jam, decision, game.hands)
    folds = [_strategy(nodes[key], "F") for key in folders]
    return Profile(
        pusher,
        jam,
        decision,
        2 * depth + 1.5,
        late,
        [],
        _strategy(nodes[jam], "RAI"),
        folds,
    )


@dataclass(frozen=True)
class BlindLines:
    spot: Profile
    small: str
    folds: list[str]
    replies: dict[str, dict[str, float]]
    pots: dict[str, float]


def blind_lines(nodes, depth, seat):
    """The BB's own strategy does not weight either of the SB responses."""
    spot = profile(nodes, depth=depth, pusher=seat)
    *folders, small = _folders(depth, seat)
    sb = nodes[small]
    if [(a["code"], a["jam"]) for a in sb["actions"]] != [("F", False), ("C", True)]:
        raise ValueError(f"Expected fold or all-in call at {small}")
    return BlindLines(
        spot,
        small,
        folders,
        {code: _strategy(sb, code, include_reach=True) for code in ("F", "C")},
        {"F": spot.pot, "C": 3 * depth + 1},
    )


def verify_blind_lines(observed, check):
    """Compare independently seeded three-seat runs at six combined standard errors."""
    for action, line in observed.items():
        for hand, rows in line["hands"].items():
            for mode, values in rows.items():
                other = check[action]["hands"][hand][mode]
                for key, half in values["margin95"].items():
                    se = hypot(half, other["margin95"][key]) / 1.96
                    if abs(values[key] - other[key]) > 6 * se + 1e-8:
                        raise ValueError(
                            f"Different {key} for {hand} after SB {action} ({mode})"
                        )


def _tiny_study(nodes, depth, game, verify, samples=2_000_000):
    def run(case, seed):
        lines = {k: {"pot": pot, "hands": {}} for k, pot in case.pots.items()}
        # The first opponent is the SB: never return its cards to the deck on folds.
        sample_replies(
            lines,
            game.hands,
            case.replies,
            case.spot.shoves,
            case.spot.folds[:-1],
            samples,
            seed,
            main_only=True,
        )
        return lines

    results = {}
    for index, seat in enumerate(game.seats):
        case = blind_lines(nodes, depth, seat)
        seed = game.seed + 100 * index
        lines = run(case, seed)
        if verify:
            verify_blind_lines(lines, run(case, seed + 50))
        results[case.spot.jam] = {
            "samples": samples,
            "seed": seed,
            "call": depth - 1,
            "small": case.small,
            "folds": case.folds,
            "lines": lines,
        }
    return results


def _heads_up(nodes, depth, game, verify, *, splits=False):
    results = {}
    for i, seat in enumerate(game.seats):
        spot = profile(nodes, depth=depth, pusher=seat)
        results[spot.decision] = _seat_study(
            spot,
            game.hands,
            _folders(depth, seat),
            depth - 1,
            128,
            game.per_batch,
            game.seed + 10 * i,
            verify,
            fixed=game.fixed,
            max_workers=2,
            track_splits=splits,
            track_composition=not game.fixed,
        )
    return results


def study(nodes, *, depth=4, verify=False):
    game = GAMES[depth]
    if depth in (2, 3):
        return _tiny_study(nodes, depth, game, verify)
    results = _heads_up(nodes, depth, game, verify)
    if depth == 4:
        # Preserve the original single-opener publication, including the AKo duel.
        data = results["c4-BB-HJ"]
        data["fixedOpponent"] = game.fixed[0][1]
        return data
    return results


def button_study(nodes, *, verify=False):
    """Compare four early folds with all six folds at four different call prices."""
    results = {}
    for depth, game in BUTTON_GAMES.items():
        results.update(_heads_up(nodes, depth, game, verify, splits=True))
    return results
