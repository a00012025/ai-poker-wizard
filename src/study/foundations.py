"""Matched preflop tables and heads-up flop histories for the core reading path."""

from src.hands.position_constants import POSITION_ORDER
from src.study.depths import permits_open
from src.study.lines import raise_code
from src.study.nodes import extract

STREETS = {0: "preflop", 6: "flop", 8: "turn"}
SHORT_STACKS = [50, 18, 22, 24, 16, 12, 14, 4]
SHORT_TABLES = (("as20", "s17657-CO", "RAI"), ("ai20", "t11617-CO", "R12"))


def _check_decision(key, node):
    if not node.get("hands") or len(node.get("actions", ())) < 2:
        raise ValueError(f"Incomplete decision at {key}")
    if (
        node["actor"] not in ("SB", "BB")
        and not node["line"][0].strip("F-")
        and not permits_open(node["actions"])
    ):
        raise ValueError(f"Limp tree at {key}")


def _parent(base, key):
    node = base.get(key)
    if not node:
        raise ValueError(f"Missing foundation parent {key}")
    # The published ICM sources are from the 1,000-player bubble. Every
    # postflop branch in this curriculum uses the ChipEV library.
    prize = key.startswith(("t", "ai"))
    if (
        node["mode"] != ("ICM" if prize else "ChipEV")
        or node["stage"] != ("BUBBLE152PT" if prize else "")
        or node["street"] != STREETS.get(len(node["board"]))
    ):
        raise ValueError(f"Unexpected table or street at {key}")
    if key.endswith("-CO") and (node["actor"] != "CO" or node["line"][0] != "F-F-F-F"):
        raise ValueError(f"Unexpected opening decision at {key}")
    _check_decision(key, node)
    return node


def branches(base):
    """Emit dependencies before their children, retaining each published parent ID."""
    for label, _, jam in SHORT_TABLES:
        for i, pos in enumerate(POSITION_ORDER[1:-2]):
            yield f"{label}-{pos}", f"{label}-{POSITION_ORDER[i]}", pos, "F", ""
        btn = label + "-BTN"
        yield label + "-BB-jam", btn, "BB", jam + "-F", ""
        yield label + "-SB-jam", btn, "SB", jam, ""
        yield label + "-SB-open", btn, "SB", "R2", ""
        yield label + "-BB-open", label + "-SB-open", "BB", "F", ""

    yield "xr-call", "c30-BTN-7d6c5c-XB", "BTN", "R7.1", ""
    for card in ("Kd", "2h", "9c"):
        for prefix, parent, code in (
            ("xx", "c30-BTN-7d6c5c-X", "X"),
            ("xr", "xr-call", "C"),
        ):
            key = f"{prefix}-{card}"
            yield key, parent, "BB", code, "7d6c5c" + card
            yield key + "-X", key, "BTN", "X", ""

    for label, table in (("as30", "s17657-CO"), ("ai30", "t11617-CO")):
        yield label + "-BTN", table, "BTN", "R2", ""
        yield label + "-SB", label + "-BTN", "SB", "F", ""
        squeeze = label + "-SB-sq"
        yield squeeze, label + "-BTN", "SB", "C", ""
        yield label + "-BB-sq", squeeze, "BB", "F", ""
        action = raise_code(base[squeeze]["actions"])
        if not action:
            raise ValueError(f"Missing non-shove sizing at {label}-CO-sq")
        yield label + "-CO-sq", squeeze, "CO", action + "-F", ""
    yield "ai30-CO-sq-jam", "ai30-SB-sq", "CO", "R34-F", ""
    yield "ai30-BTN-sq-jam", "ai30-CO-sq-jam", "BTN", "F", ""
    yield "as10-limp-iso", "s17636-BB-limp", "SB", "R2.5", ""
    yield "as10-limp-jam", "s17636-BB-limp", "SB", "R10", ""
    yield "ai30-limp-iso", "t11617-BB-limp", "SB", "R3", ""
    yield "ai30-raise-3bet", "t11617-BB-SB", "SB", "R9", ""
    yield "ai15-4bet", "t11601-BTN-BB3", "BB", "R15", ""

    for label, parent, action, oop, ip in (
        ("limp", "c30-BB-limp", "X", "SB", "BB"),
        ("iso", "bc30-C-R3.5", "C", "SB", "BB"),
        ("hj", "d30-HJ-BTN-2", "C-F-F", "HJ", "BTN"),
        ("hj3", "d30-HJ-BTN-3", "C", "HJ", "BTN"),
    ):
        for board in ("Ad6s2h", "7d6c5c"):
            key = f"{label}-{board}"
            yield key, parent, oop, action, board
            yield key + "-X", key, ip, "X", ""


def _expected(source, stacks, actor, parent, line, board):
    return {
        "gametype": source["gametype"],
        "mode": source["mode"],
        "stage": source["stage"],
        "unit": source["unit"],
        "positions": POSITION_ORDER,
        "stacks": stacks,
        "actor": actor,
        "depth": stacks[POSITION_ORDER.index(actor)],
        "parent": parent,
        "line": line,
        "board": board,
        "street": STREETS[len(board)],
    }


def requests(base):
    for label, reference, _ in SHORT_TABLES:
        source = _parent(base, reference)
        yield label + "-UTG", _expected(
            source, SHORT_STACKS, "UTG", None, ["", "", ""], ""
        )
    for key, parent, actor, action, board in branches(base):
        node = _parent(base, parent)
        code = action.split("-")[0]
        if not any(a["code"] == code and a["freq"] > 0 for a in node["actions"]):
            raise ValueError(f"Unreachable action {code} at {key} from {parent}")
        line = node["line"].copy()
        index = ("preflop", "flop", "turn").index(node["street"])
        line[index] = "-".join(filter(None, (line[index], action)))
        yield key, _expected(
            node, node["stacks"], actor, parent, line, board or node["board"]
        )


def _query(expected):
    stacks = expected["stacks"]
    pre, flop, turn = expected["line"]
    params = dict(
        gametype=expected["gametype"],
        depth=stacks[0] + 0.125,
        preflop_actions=pre,
        flop_actions=flop,
        turn_actions=turn,
        board=expected["board"],
    )
    if len(set(stacks)) > 1 or expected["mode"] != "ChipEV":
        params["stacks"] = "-".join(str(d + 0.125) for d in stacks)
    return params


def expand(base, fetch):
    """Validate saved and newly extracted decisions before using them as parents."""
    for key, expected in requests(base):
        cached = key in base
        if cached:
            node = base[key]
        else:
            params = _query(expected)
            node = extract(fetch(**params), params, expected["parent"])
        for field, value in expected.items():
            if field not in node or node[field] != value:
                raise ValueError(f"Unexpected {field} at {key}")
        _check_decision(key, node)
        if not cached:
            base[key] = node
            yield key, node
