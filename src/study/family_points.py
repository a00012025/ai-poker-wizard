"""Exact ChipEV flop representatives for the public heads-up learning paths."""

from dataclasses import dataclass
from math import fsum, isclose

from src.hands.position_constants import POSITION_ORDER
from src.solver.strategy import _COMBO_INDEX, _get_board_cards, _player_info
from src.solver.tree_policy import select_mtt_analysis_gametype
from src.study.equity import _legal_combos, _solution, _strategy, build_equity
from src.study.flops import family
from src.study.nodes import extract

TURN_ZERO_REACH = 1e-7
POSTFLOP_ORDER = ("SB", "BB", *POSITION_ORDER[:-2])


@dataclass(frozen=True)
class Point:
    key: str
    label: str
    family: str
    node: dict
    published: bool


def _line(root, base):
    """Confirm the parent and the intervening folds, including BTN flat vs HJ."""
    pre = root["line"][0]
    parent = base[root["parent"]]
    seats = sorted(root["equity"], key=POSTFLOP_ORDER.index)
    target = select_mtt_analysis_gametype(
        "MTTGeneral", root["depth"], preflop_actions=pre
    )
    suffix = "C" if "R" in pre else "X"
    # A player who limped and now closes the action has already passed the blinds.
    if pre.count("R") == 1 and "C" not in parent["line"][0]:
        suffix = "C" + "-F" * (len(POSITION_ORDER) - 1 - POSITION_ORDER.index(parent["actor"]))
    if (
        len(seats) != 2
        or root["actor"] != seats[0]
        or parent["actor"] not in seats
        or parent["board"]
        or parent["mode"] != "ChipEV"
        or root["mode"] != "ChipEV"
        or root["street"] != "flop"
        or root["depth"] != parent["depth"]
        or root["gametype"] != target
        or parent["gametype"] != target
        or pre != parent["line"][0] + "-" + suffix
        or not any(a["code"] == suffix[0] and a["freq"] > 0 for a in parent["actions"])
    ):
        raise ValueError(f"Unexpected HU path from {root['parent']}")
    return root["parent"], root["depth"], target, pre


def _point(base, label, source, board, checked):
    root = f"{label}-{board}"
    key = root + ("-X" if checked else "")
    seats = sorted(source["equity"], key=POSTFLOP_ORDER.index)
    node = {
        field: source[field] for field in ("mode", "gametype", "depth", "pot", "street")
    }
    node.update(
        board=board,
        actor=seats[int(checked)],
        line=[source["line"][0], "X" if checked else "", ""],
        parent=root if checked else source["parent"],
    )
    if key in base:
        actual = base[key]
        if (
            any(actual[k] != v for k, v in node.items())
            or actual["equity"].keys() != source["equity"].keys()
        ):
            raise ValueError(f"Different published family point at {key}")
        return Point(key, label, family(board), actual, True)
    node["equity"] = dict.fromkeys(seats)
    return Point(key, label, family(board), node, False)


def family_plan(base):
    """Group by exact solver path. The reader prefix only names that path."""
    groups = {}
    labels = {}
    boards = {}
    for key, node in base.items():
        board = node["board"]
        if len(board) != 6 or node["line"][1:] != ["", ""]:
            continue
        if not key.endswith("-" + board):
            raise ValueError(f"Unrecognized reader key: {key}")
        label = key.removesuffix("-" + board)
        signature = _line(node, base)
        previous = groups.setdefault(signature, node)
        if (
            labels.setdefault(signature, label) != label
            or previous["pot"] != node["pot"]
            or previous["equity"].keys() != node["equity"].keys()
        ):
            raise ValueError(f"Conflicting public roots for {label}")
        if label == "c30-BTN":
            if family(board) in boards:
                raise ValueError(f"Duplicate family representative: {board}")
            boards[family(board)] = board
    if len(boards) != 13 or len(set(labels.values())) != len(groups):
        raise ValueError("Incomplete family set or conflicting public paths")
    return [
        (
            _point(base, labels[sig], node, board, False),
            _point(base, labels[sig], node, board, True),
        )
        for sig, node in groups.items()
        for board in boards.values()
    ]


def _action(raw, code):
    return next(
        (a for a in raw["action_solutions"] if a["action"]["code"] == code), None
    )


def _reachable(raw, action):
    """Do not treat a rounded public zero as proof that the branch is dead."""
    if not action or not action["total_frequency"] > 0:
        return False
    game = raw["game"]
    actor = _player_info(raw, game["active_position"])
    return any(
        action["strategy"][i] > 0 for i, _, _, _ in _legal_combos(actor, game["board"])
    )


def reachable_check(raw):
    return _reachable(raw, _action(raw, "X"))


def verify_turn_drift(seat, projected, deltas):
    if fsum(deltas) > 0.0005 * fsum(projected):
        raise ValueError(f"Excess aggregate turn drift at {seat}")


def _turn_zero_allowed(previous, seat, action):
    if len(previous["game"]["board"]) != 8:
        return False
    wager = action["action"]
    # Four turn checks and the 80bb CO lead on Ad6s2h9c have omitted
    # products below 1e-7. Other omissions are checked per combo below.
    return wager["code"] == "X" or (
        seat["relative_postflop_position"] == "OOP"
        and wager["code"].startswith("R")
        and not wager["allin"]
        and _action(previous, "X") is not None
    )


# Replayed products below 1e-7 in a 30bb isolation pot and a 35bb LJ
# single-raised pot. Preserve the returned zero only at the exact reach
# and strategy, on the correct side of the bet.
_BB_TURN_OMISSIONS = {
    ("IP", "Jh9d7c2c", 12, "R6", False): ("Qd", "Td", 6.00000005215e-05, 0.0010000000475),
    ("IP", "Jh9d7c8s", 23.95, "RAI", True): ("Kc", "6h", 6.7056005325e-05, 0.0010000000475),
    ("OOP", "9h7h3d8d", 17.95, "RAI", True): ("Qd", "6d", 3.00000016857e-06, 0.01600000076),
}


# The 80bb CO shove omits two 98o products. Require the exact request as
# the board and pot alone cannot identify the preceding check-raise.
_CO_SHOVE = {
    "gametype": "MTTGeneral",
    "depth": 80.125,
    "board": "As7d2c4h",
    "preflop_actions": "F-F-F-F-R2.3-F-F-C",
    "flop_actions": "X-R2-R7.55-C",
    "turn_actions": "R26.5-RAI",
}


def _turn_omissions(previous, current, action, seat, params):
    game = previous["game"]
    if len(game["board"]) != 8:
        return ()
    wager = action["action"]
    side = seat["relative_postflop_position"]
    if game["active_position"] == "BB":
        product = _BB_TURN_OMISSIONS.get(
            (side, game["board"], float(game["pot"]), wager["code"], wager["allin"])
        )
        return (product,) if product else ()
    if (
        params == _CO_SHOVE
        and game["active_position"] == wager["position"] == "CO"
        and side == _player_info(previous, "CO")["relative_postflop_position"] == "IP"
        and current["active_position"] == wager["next_position"] == "BB"
        and float(game["pot"]) == 47.7
        and float(current["pot"]) == 117.85
        and wager["code"] == "RAI"
        and wager["type"] == "RAISE"
        and wager["allin"] is True
        and float(wager["betsize"]) == 70.15
    ):
        return (
            ("9c", "8s", 9.98200105748e-05, 0.0010000000475),
            ("9d", "8s", 9.93600096101e-05, 0.0010000000475),
        )
    return ()


def _verify_transition(raw, previous, code, *, params=None):
    """Remove blocked hands. Only the player taking this same-street action changes reach."""
    old = previous["game"]
    current = raw["game"]
    blocked = _get_board_cards(old["board"] + current["board"])
    action = _action(previous, code) if code else None
    if code and (old["board"] != current["board"] or not _reachable(previous, action)):
        raise ValueError(f"Unreachable action {code}")
    for seat in raw["players_info"]:
        pos = seat["player"]["position"]
        before = _player_info(previous, pos)["range"]
        conditioned = code and pos == old["active_position"]
        frequencies = action["strategy"] if conditioned else None
        allow_zero = conditioned and _turn_zero_allowed(previous, seat, action)
        missing = conditioned and _turn_omissions(previous, current, action, seat, params)
        projected, deltas = [], []
        for i, ((a, b), reach) in enumerate(
            zip(_COMBO_INDEX, seat["range"], strict=True)
        ):
            if a in blocked or b in blocked:
                continue
            expected = before[i]
            if conditioned and expected:
                expected *= frequencies[i]
            if (allow_zero or missing) and (expected or reach):
                projected.append(expected)
                deltas.append(abs(reach - expected))
                omitted = allow_zero or (a, b, before[i], frequencies[i]) in missing
                if omitted and reach == 0 and 0 < expected <= TURN_ZERO_REACH:
                    continue
            if not isclose(reach, expected, rel_tol=0, abs_tol=1e-10):
                raise ValueError(f"Unexpected range after card removal for {pos}")
        if allow_zero or missing:
            verify_turn_drift(pos, projected, deltas)


def _verify_game(node, raw):
    active = {p["position"] for p in raw["game"]["players"] if p["is_active"]}
    if active != {node["actor"]}:
        raise ValueError("Conflicting active seat")
    actions = raw["action_solutions"]
    frequencies = [a["total_frequency"] for a in actions]
    if (
        not all(type(f) in (int, float) and 0 <= f <= 1 for f in frequencies)
        or abs(fsum(frequencies) - 1) > 1e-6
        or abs(fsum(p["total_eq"] for p in raw["players_info"]) - 1) > 1e-6
    ):
        raise ValueError("Inconsistent action or heads-up totals")
    roles = dict(
        zip(
            sorted(node["equity"], key=POSTFLOP_ORDER.index), ("OOP", "IP"), strict=True
        )
    )
    for player in raw["players_info"]:
        pos = player["player"]["position"]
        if player["relative_postflop_position"] != roles[pos]:
            raise ValueError("Unexpected postflop position")
        for i, _, _, eq in _legal_combos(player, node["board"]):
            if type(eq) not in (int, float) or not -1e-6 <= eq <= 1.000001:
                raise ValueError("Invalid hand equity")
            if pos == node["actor"]:
                _strategy(actions, i)


def verify_point(point, raw, *, previous=None):
    """Require an exact decision that the existing teaching exports can reproduce."""
    try:
        solution, params = _solution(point.node, lambda **_: raw)
        _verify_game(point.node, solution)
        street = 1 if point.node["street"] == "flop" else 2
        code = point.node["line"][street].split("-")[-1]
        if code and previous is None:
            raise ValueError("Missing previous decision")
        if previous is not None:
            _verify_transition(solution, previous, code, params=params)
        node = (
            point.node
            if point.published
            else extract(solution, params, point.node["parent"])
        )
        result = build_equity(
            {"family-points": {point.key: node}}, lambda **_: solution
        )
        if result["family-points"][point.key] != node:
            raise ValueError("Reader data drift")
        return node
    except (KeyError, IndexError, TypeError, ValueError) as exc:
        raise ValueError(f"Rejected family point {point.key}: {exc}") from exc


def selected_pairs(plan, lines, families):
    for requested, field in ((lines, "label"), (families, "family")):
        unknown = set(requested) - {getattr(root, field) for root, _ in plan}
        if unknown:
            raise ValueError(f"Unknown {field}: {sorted(unknown)}")
    return [
        (a, b)
        for a, b in plan
        if (not lines or a.label in lines) and (not families or a.family in families)
    ]


def scan(
    plan,
    read,
    *,
    lines=(),
    families=(),
    fetch=None,
    persist=None,
    check=None,
    reject=None,
):
    """Replay selected pairs in order. Only a verified OOP check unlocks the IP step."""
    states = {}
    nodes = {}
    anchors = {}

    def load(point, previous):
        try:
            raw = read(point)
            status = "published" if point.published else "cached"
        except FileNotFoundError:
            if point.published:
                raise ValueError(
                    f"Missing published cache entry: {point.key}"
                ) from None
            if fetch is None:
                states[point.key] = "missing"
                return None
            raw = fetch(point)
            status = "fetched"
        try:
            verified = verify_point(point, raw, previous=previous)
            if check:
                check(point, raw)
        except (KeyError, IndexError, TypeError, ValueError) as exc:
            if status == "fetched" and reject:
                reject(point, exc)
            raise ValueError(f"Rejected {point.key}: {exc}") from exc
        if status == "fetched":
            persist(point, raw, verified)
        if not point.published:
            nodes[point.key] = verified
        states[point.key] = status
        return raw

    chosen = selected_pairs(plan, lines, families)
    for root, after in chosen:
        if root.label not in anchors and not check:
            seed = next(p for p, _ in plan if p.label == root.label and p.published)
            anchor = read(seed)
            verify_point(seed, anchor)
            anchors[root.label] = anchor
        raw = load(root, anchors.get(root.label))
        if raw is not None:
            anchors.setdefault(root.label, raw)
        if after is None:
            continue
        if raw is None or not reachable_check(raw):
            try:
                read(after)
            except FileNotFoundError:
                if after.published:
                    raise ValueError(
                        f"Missing published cache entry: {after.key}"
                    ) from None
                states[after.key] = "conditional" if raw is None else "no-check"
                continue
            raise ValueError(f"IP decision without a reachable OOP check: {after.key}")
        load(after, raw)
    return states, nodes
