"""Exact heads-up distributions, including the low-reach tails of both ranges."""

import json
from collections import defaultdict
from math import fsum

from src.study.course import postflop_params
from src.study.equity import _legal_combos, build_equity

READER_TABLES = ("equity", "suit-decisions", "suits", "thin-replies")


def _rows(player, board):
    rows = []
    for _, combo, reach, equity in _legal_combos(player, board):
        # Preserve solver floating-point noise, including 1.00000018.
        if type(equity) not in (int, float) or not -1e-6 <= equity <= 1.000001:
            raise ValueError("Missing or invalid hand equity")
        rows.append([combo, reach, equity])
    return rows


def _verify_total(rows, opposing, expected):
    """Weight each reach by the opposite range still possible after card removal."""
    per_card = defaultdict(float)
    exact = {}
    for hand, reach, _ in opposing:
        per_card[hand[:2]] += reach
        per_card[hand[2:]] += reach
        exact[hand] = reach
    total = fsum(exact.values())
    masses = []
    shares = []
    for hand, reach, equity in rows:
        # Subtracting both cards removes the identical opposing hand twice.
        compatible = (
            total - per_card[hand[:2]] - per_card[hand[2:]] + exact.get(hand, 0)
        )
        mass = reach * compatible
        masses.append(mass)
        shares.append(mass * equity)
    mass = fsum(masses)
    if mass <= 0 or round(fsum(shares) / mass, 5) != round(expected, 5):
        raise ValueError("Joint-deal equity does not reproduce the solver total")


def _point(node, solution):
    players = solution["players_info"]
    ranges = [_rows(p, node["board"]) for p in players]
    result = {key: node[key] for key in ("board", "depth", "line")}
    result["players"] = {}
    if abs(fsum(p["total_eq"] for p in players) - 1) > 1e-6:
        raise ValueError("Heads-up equities do not sum to one")
    for i, p in enumerate(players):
        _verify_total(ranges[i], ranges[1 - i], p["total_eq"])
        result["players"][p["player"]["position"]] = {
            "equity": p["total_eq"],
            "rows": json.dumps(ranges[i], allow_nan=False, separators=(",", ":")),
        }
    return result


def build_deals(sources, published, fetch):
    """Verify every published node and chart before exporting any new deal data."""
    nodes = {}
    for group in sources.values():
        for key, node in group.items():
            if not node["board"]:
                continue
            if key in nodes:
                raise ValueError(f"Duplicate reader node: {key}")
            nodes[key] = node
    points = published["equity"]
    if not nodes or nodes.keys() != points.keys():
        raise ValueError(
            f"Missing or extra reader points: {sorted(nodes.keys() ^ points.keys())}"
        )
    for table in READER_TABLES:
        if published[table].keys() - points.keys():
            raise ValueError(f"Unknown reader nodes in {table}")

    result = {}
    for key in points:
        node = nodes[key]
        solution = fetch(**postflop_params(node))
        # Use the reader's exact HU/ChipEV validation, including action order,
        # reach threshold, board metadata, both charts and printed hand classes.
        replay = build_equity({"reader": {key: node}}, lambda **_: solution)
        if replay["reader"][key] != node:
            raise ValueError(f"Published reader data changed at {key}")
        for table in READER_TABLES:
            if replay[table].get(key) != published[table].get(key):
                raise ValueError(f"Published {table} changed at {key}")
        result[key] = _point(node, solution)
    return result
