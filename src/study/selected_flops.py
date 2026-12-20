"""Exact hand-picked 4-bet flops, independent of the 13-board family grid."""

import re
from math import isclose

from src.hands.position_constants import POSITION_ORDER
from src.solver.strategy import (
    _CLASS_INDICES,
    _COMBO_INDEX,
    HAND_TO_169,
    _get_board_cards,
    _player_info,
)
from src.study.course import postflop_params
from src.study.deals import _point as verify_deal
from src.study.family_points import _line, _point
from src.study.lines import flop_pot, hu_path, raise_code
from src.study.nodes import extract
from src.study.priced_replies import _verify_menu, _weights


def _source(base, key):
    """Only a real non-all-in, heads-up four-bet followed by a live call."""
    parent = base.get(key, {})
    if parent.get("against") != 4:
        raise ValueError(f"Expected a four-bet response: {key}")
    depth, op, df = (parent[k] for k in ("depth", "opener", "defender"))
    if POSITION_ORDER.index(op) >= POSITION_ORDER.index(df):
        raise ValueError("Invalid opening seats")
    path = []
    node = parent
    for pos in (df, op, df, op):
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
            raise ValueError(f"Incorrect four-bet history at {key}")
        if stage is not parent:
            code = raise_code(stage["actions"])
            if not code or float(code[1:]) >= depth:
                raise ValueError(f"No live nonjam raise at {key}")
            raises.append(code)
    seats = (op, df)
    return {
        "mode": "ChipEV",
        "street": "flop",
        "gametype": parent["gametype"],
        "depth": depth,
        "pot": flop_pot(*seats, raises[-1]),
        "equity": dict.fromkeys(seats),
        "parent": key,
        "line": [hu_path(*seats, raises, call=True), "", ""],
    }


def selected_plan(base, selections):
    """Preserve the caller's order. Never cross product lines and flops."""
    plan = []
    seen = set()
    for spec in selections:
        parent, _, board = spec.partition("=")
        if not re.fullmatch(r"(?:[AKQJT2-9][cdhs]){3}", board):
            raise ValueError(f"Expected PARENT=FLOP: {spec}")
        cards = frozenset(re.findall("..", board))
        if len(cards) != 3 or (parent, cards) in seen:
            raise ValueError(f"Repeated flop or card in {spec}")
        seen.add((parent, cards))
        source = _source(base, parent)
        op, df = source["equity"]
        label = f"f{source['depth']:g}-{op.lower()}-{df.lower()}"
        root, checked = (_point(base, label, source, board, x) for x in (False, True))
        _line(root.node, base)
        if root.published or checked.published:
            raise ValueError(f"Already in the representative boards: {spec}")
        plan.append((root, checked))
    return plan


def _project(parent, raw):
    """Recover both players' preflop weights before any board is dealt."""
    actual = extract(raw, postflop_params(parent), parent["parent"])
    if any(parent[k] != value for k, value in actual.items()):
        raise ValueError("Different four-bet response in cache")
    call = next(a for a in raw["action_solutions"] if a["action"]["code"] == "C")
    ranges = {}
    for pos in (parent["opener"], parent["defender"]):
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
            expected[key] = _project(parent, read_preflop(parent))

    def verify(point, raw):
        if not point.node["line"][1]:
            _verify_initial(raw, expected[point.node["parent"]])
        _verify_menu(point.node, raw)
        _weights(raw)
        verify_deal(point.node, raw)

    return verify
