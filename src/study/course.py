"""The lesson's selected solver decision paths; ordinary GTOW tree codes only."""

from src.hands.position_constants import POSITION_ORDER
from src.solver.tree_policy import select_mtt_analysis_gametype
from src.study.nodes import extract


def _raise(node, target=0):
    choices = [
        a["code"] for a in node["actions"] if a["code"].startswith("R") and not a["jam"]
    ]
    return min(choices, key=lambda c: abs(float(c[1:]) - target))


def _add(nodes, fetch, key, params, parent=None):
    nodes[key] = extract(fetch(**params), params, parent)
    return nodes[key]


def preflop(nodes, fetch, tree, prefix):
    for i, pos in enumerate(POSITION_ORDER[:-1]):
        key = f"{prefix}-{pos}"
        tree = dict(
            tree,
            gametype=select_mtt_analysis_gametype(
                tree["gametype"], float(tree["depth"]) - 0.125, first_in_position=pos
            ),
        )
        path = ["F"] * i

        parent = f"{prefix}-{POSITION_ORDER[i - 1]}" if i else None
        if parent and nodes[parent]["gametype"] != tree["gametype"]:
            parent = None
        seat = _add(
            nodes, fetch, key, dict(tree, preflop_actions="-".join(path)), parent
        )
        # At 10bb some min-raises carry no reach. Study the shove response.
        opening = "RAI" if prefix == "c10" else _raise(seat)
        line = path + [opening] + ["F"] * (6 - i)
        _add(
            nodes,
            fetch,
            f"{prefix}-BB-{pos}",
            dict(tree, preflop_actions="-".join(line)),
            key,
        )
        if pos == "SB":
            _add(
                nodes,
                fetch,
                f"{prefix}-BB-limp",
                dict(tree, preflop_actions="-".join(path + ["C"])),
                key,
            )


def postflop(nodes, fetch, tree, prefix, spot, board, turns):
    pos = "BTN" if spot == "BB3" else spot
    parent = f"{prefix}-BB-{pos}"
    defense = nodes[parent]
    tree = dict(tree, gametype=defense["gametype"])
    line = defense["line"][0]
    if spot == "BB3":
        line += "-" + _raise(defense)
        parent = f"{prefix}-BTN-BB3"
        if parent not in nodes:
            _add(
                nodes,
                fetch,
                parent,
                dict(tree, preflop_actions=line),
                f"{prefix}-BB-{pos}",
            )
    key = f"{prefix}-{spot}-{board}"
    base = dict(tree, preflop_actions=line + "-C", board=board)
    root = _add(nodes, fetch, key, base, parent)
    if spot in ("SB", "BB3"):
        _add(
            nodes,
            fetch,
            key + "-B",
            dict(base, flop_actions=_raise(root, root["pot"] / 3)),
            key,
        )
    checked = _add(nodes, fetch, key + "-X", dict(base, flop_actions="X"), key)
    bet = _raise(checked, root["pot"] / 3)
    _add(nodes, fetch, key + "-XB", dict(base, flop_actions=f"X-{bet}"), key + "-X")
    for turn in turns:
        params = dict(base, board=board + turn, flop_actions=f"X-{bet}-C")
        _add(nodes, fetch, key + turn, params, key + "-XB")
        _add(
            nodes, fetch, key + turn + "-X", dict(params, turn_actions="X"), key + turn
        )


def postflop_params(node):
    pre, flop, turn = node["line"]
    return {
        "gametype": node["gametype"],
        "depth": node["depth"] + 0.125,
        "board": node["board"],
        "preflop_actions": pre,
        "flop_actions": flop,
        "turn_actions": turn,
    }


def additional_flops(nodes):
    """The nine family examples share the BTN open and BB call, not the equity."""
    parent = "c30-BB-BTN"
    defense = nodes[parent]
    if defense["actor"] != "BB" or not any(
        a["code"] == "C" and a["freq"] > 0 for a in defense["actions"]
    ):
        raise ValueError("The button's open needs a reachable big blind call")
    for board in (
        "KhKdKc",
        "QhQd6h",
        "Jh8h8d",
        "Th8d7c",
        "Jh9d7c",
        "KhTd5h",
        "Ah6d4h",
        "Jd5h3h",
        "9h7h3d",
    ):
        key = "c30-BTN-" + board
        if key not in nodes:
            yield key, {
                "mode": defense["mode"],
                "gametype": defense["gametype"],
                "depth": defense["depth"],
                "line": [defense["line"][0] + "-C", "", ""],
                "board": board,
                "actor": "BB",
                "street": "flop",
                "pot": nodes["c30-BTN-Ad6s2h"]["pot"],
                "equity": {"BB": None, "BTN": None},
                "parent": parent,
            }


def build_course(fetch):
    nodes = {}
    for prefix, mode, phase, stacks in [
        ("i25", "ICM", "PCT25", [30] * 8),
        ("i25a", "ICM", "PCT25", [22, 26, 28, 38, 24, 32, 36, 34]),
        ("i15", "ICM", "BUBBLE152PT", [30] * 8),
        ("ift", "ICM", "FT", [30] * 8),
        ("p25", "ICMPKO", "PCT25", [22, 26, 28, 38, 24, 32, 36, 34]),
    ]:
        tree = {
            "gametype": f"MTTGeneral_{mode}8m1000PT{phase}",
            "depth": str(stacks[0] + 0.125),
            "stacks": "-".join(str(d + 0.125) for d in stacks),
        }
        preflop(nodes, fetch, tree, prefix)
    for depth in [30, 20, 10, 50]:
        tree = {"gametype": "MTTGeneral", "depth": depth + 0.125}
        preflop(nodes, fetch, tree, f"c{depth}")
    for depth, spot in [
        (30, "BTN"),
        (30, "LJ"),
        (30, "BB3"),
        (30, "SB"),
        (20, "BTN"),
        (50, "BTN"),
    ]:
        tree = {"gametype": "MTTGeneral", "depth": depth + 0.125}
        for board, turns in [
            ("Ad6s2h", ["9c", "6c"]),
            ("7d6c5c", ["9c", "Kd", "2h"]),
            ("Ks7d2h", []),
            ("Ks7s2s", []),
        ]:
            if (depth, spot) != (30, "BTN"):
                if board.startswith("Ks"):
                    continue
                turns = ["9c"] if depth == 30 else []
            postflop(nodes, fetch, tree, f"c{depth}", spot, board, turns)
    for key, node in additional_flops(nodes):
        _add(nodes, fetch, key, postflop_params(node), node["parent"])
    return nodes
