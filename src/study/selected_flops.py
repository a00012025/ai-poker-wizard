"""Exact single-raised and four-bet flops outside the 13-board family grid."""

import re
from math import isclose

from src.hands.position_constants import POSITION_ORDER
from src.post_session.aggregate_report import valid_selection
from src.solver.strategy import (
    _CLASS_INDICES,
    _COMBO_INDEX,
    HAND_TO_169,
    _get_board_cards,
    _player_info,
)
from src.study.course import postflop_params
from src.study.deals import _point as verify_deal
from src.study.depths import permits_open
from src.study.family_points import _line, _point
from src.study.lines import flop_pot, hu_path, raise_code
from src.study.nodes import examples, extract
from src.study.priced_replies import _verify_menu, _weights


def _closing_folds(base, key, parent, pot):
    """After BTN calls, both blinds must still have the option to fold."""
    for seat, suffix in (("SB", "C"), ("BB", "C-F")):
        node = base.get(f"br-{key}-{suffix}")
        if (
            not node
            or node["actor"] != seat
            or node["parent"] != key
            or node["line"] != [parent["line"][0] + "-" + suffix, "", ""]
            or node["pot"] != pot
            or any(
                node[k] != parent[k]
                for k in ("gametype", "stacks", "depth", "mode", "street", "board")
            )
            or not any(a["code"] == "F" and a["freq"] > 0 for a in node["actions"])
        ):
            raise ValueError(f"Unverified {seat} fold after {key}")


def _source(base, key):
    """Follow a live call back to the actual nonjam size at every raise."""
    parent = base.get(key, {})
    four = parent.get("against") == 4
    if four:
        op, df = parent["opener"], parent["defender"]
    else:
        opener = base.get(parent.get("parent"), {})
        op, df = opener.get("actor"), parent.get("actor")
        if (
            op not in POSITION_ORDER[:-2]
            or df not in ("BTN", "BB")
            or parent.get("against", 2) != 2
            or parent.get("opener", op) != op
            or parent.get("defender", df) != df
            or not permits_open(opener["actions"])
        ):
            raise ValueError(f"Expected a single raise or a four-bet at {key}")
    depth = parent["depth"]
    if POSITION_ORDER.index(op) >= POSITION_ORDER.index(df):
        raise ValueError("Invalid opening seats")
    if not any(
        a["code"] == "C" and not a["jam"] and a["freq"] > 0 for a in parent["actions"]
    ):
        raise ValueError(f"No live nonjam call at {key}")
    path = []
    node = parent
    for pos in ((df, op, df, op) if four else (df, op)):
        if (
            node.get("actor") != pos
            or node["stacks"] != [depth] * 8
            or node["depth"] != depth
            or node["gametype"] != parent["gametype"]
            or node["mode"] != "ChipEV"
            or node["street"] != "preflop"
            or node["board"]
        ):
            raise ValueError(f"Invalid preflop branch at {key}")
        path.append(node)
        node = base.get(node["parent"], {})
    raises = []
    for stage in reversed(path):
        expected = (
            hu_path(op, df, raises)
            if raises
            else "-".join(["F"] * POSITION_ORDER.index(op))
        )
        if stage["line"] != [expected, "", ""]:
            raise ValueError(f"Incorrect preflop history at {key}")
        if stage is not parent:
            code = raise_code(stage["actions"])
            if not code or float(code[1:]) >= depth:
                raise ValueError(f"No live nonjam raise at {key}")
            raises.append(code)
    seats = (op, df)
    pot = flop_pot(*seats, raises[-1])
    if not four and df == "BTN":
        _closing_folds(base, key, parent, pot)
    return {
        "mode": "ChipEV",
        "street": "flop",
        "gametype": parent["gametype"],
        "depth": depth,
        "pot": pot,
        "equity": dict.fromkeys(seats),
        "parent": key,
        "line": [hu_path(*seats, raises, call=True), "", ""],
    }


def selected_plan(base, selections):
    """Preserve the caller's order. Never cross product lines and flops."""
    plan = []
    seen = {
        (n["parent"], frozenset(re.findall("..", n["board"])))
        for n in base.values()
        if n["street"] == "flop" and not n["line"][1]
    }
    for spec in selections:
        parent, _, board = spec.partition("=")
        if not valid_selection("", [board]):
            raise ValueError(f"Expected PARENT=FLOP: {spec}")
        cards = frozenset(re.findall("..", board))
        if (parent, cards) in seen:
            raise ValueError(f"Repeated flop or card in {spec}")
        seen.add((parent, cards))
        source = _source(base, parent)
        op, df = source["equity"]
        prefix = "f" if base[parent].get("against") == 4 else "srp"
        label = f"{prefix}{source['depth']:g}-{op.lower()}-{df.lower()}"
        root, checked = (_point(base, label, source, board, x) for x in (False, True))
        _line(root.node, base)
        if root.published or checked.published:
            raise ValueError(f"Already in the representative boards: {spec}")
        plan.append((root, checked))
    return plan


def _project(parent, raw, seats):
    """Recover both players' preflop weights before any board is dealt."""
    actual = extract(raw, postflop_params(parent), parent["parent"])
    if parent["hands"].keys() - actual["hands"].keys():
        actual["hands"] = examples(raw, actual["actor"], complete=True)
    if any(parent[k] != value for k, value in actual.items()):
        raise ValueError("Different preflop response in cache")
    call = next(a for a in raw["action_solutions"] if a["action"]["code"] == "C")
    ranges = {}
    for pos in seats:
        player = _player_info(raw, pos)
        frequencies = call["strategy"] if pos == parent["actor"] else [1] * 169
        ranges[pos] = [w * f for w, f in zip(player["range"], frequencies, strict=True)]
    return ranges


def _verify_initial(raw, projected):
    # Separate preflop and flop solves store ranges in thousandths. Existing
    # CO vs BTN 80bb boards differ by one tick after the four-bet call.
    # Each class must still be uniform across every unblocked suit.
    blocked = _get_board_cards(raw["game"]["board"])
    for seat, expected in projected.items():
        actual = _player_info(raw, seat)["range"]
        for hand, j in HAND_TO_169.items():
            available = {
                actual[i]
                for i in _CLASS_INDICES[hand]
                if not blocked.intersection(_COMBO_INDEX[i])
            }
            if not available:
                continue
            observed = next(iter(available))
            if (
                len(available) != 1
                or bool(observed) != bool(expected[j])
                or not isclose(observed, expected[j], rel_tol=0, abs_tol=0.0010001)
            ):
                raise ValueError(f"Different preflop range at {seat} {hand}")


def selected_checks(plan, base, read_preflop):
    """Preflight all parents offline. Also require replayable response prices and deals."""
    expected = {}
    for root, _ in plan:
        key = root.node["parent"]
        if key not in expected:
            parent = base[key]
            expected[key] = _project(parent, read_preflop(parent), root.node["equity"])

    def verify(point, raw):
        if not point.node["line"][1]:
            _verify_initial(raw, expected[point.node["parent"]])
        _verify_menu(point.node, raw)
        _weights(raw)
        verify_deal(point.node, raw)

    return verify
