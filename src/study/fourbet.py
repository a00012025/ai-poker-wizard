"""Replay two non-all-in 4-bet paths, alternating which player has position."""

from src.study.course import _add


def build_fourbet(fetch, duels):
    nodes = {}
    for seats, in_position in [("CO-BTN", False), ("LJ-SB", True)]:
        defend = f"d80-{seats}-4"
        pre = duels[defend]["line"][0] + "-C"
        for board in ("Ad6s2h", "7d6c5c"):
            prefix = f"f80-{seats.lower()}-{board}"
            _branches(nodes, fetch, prefix, pre, defend, board, in_position)
    return nodes


def _branches(nodes, fetch, prefix, pre, parent, board, in_position):
    path = {"gametype": "MTTGeneral", "depth": 80.125, "preflop_actions": pre}
    for card, street in [("", "flop_actions"), ("9c", "turn_actions")]:
        key = prefix + ("-" + card if card else "")
        path["board"] = board + card
        node = _add(nodes, fetch, key, path, parent)
        parent = key
        if in_position:
            path[street] = "X"
            parent = key + "-X"
            node = _add(nodes, fetch, parent, path, key)
        bet = max(
            (
                a
                for a in node["actions"]
                if a["code"].startswith("R")
                and a["freq"] > 0
                and (card or not a["jam"])
            ),
            key=lambda a: a["freq"],
        )
        path[street] = ("X-" if in_position else "") + bet["code"]
        _add(nodes, fetch, key + "-B", path, parent)
        parent = key + "-B"
        path[street] += "-C"
