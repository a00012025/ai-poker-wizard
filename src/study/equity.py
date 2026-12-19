"""Suit-level teaching points from heads-up flop and turn ranges."""

from math import isfinite

from src.gtow.solution_url import build_solution_url
from src.solver.strategy import (
    _COMBO_INDEX,
    _get_board_cards,
    _player_info,
    combo_index_for_hand,
)
from src.study.flops import family


def player_rows(player, board):
    weights, eqs = player["range"], player["hand_eqs"]
    blocked = _get_board_cards(board)
    rows = []
    for (high, low), weight, eq in zip(_COMBO_INDEX, weights, eqs, strict=True):
        if high in blocked or low in blocked or weight < 0.005:
            continue
        if (
            not isfinite(weight)
            or not 0 < weight <= 1.000001
            or eq is None
            or not -1e-6 <= eq <= 1.000001
        ):
            raise ValueError("Invalid solver equity or reach")
        rows.append([high + low, int(eq * 100 + 0.5), int(weight * 100 + 0.5)])
    if not rows:
        raise ValueError("Empty solver range")
    return sorted(rows, key=lambda row: row[1])


def _solution(node, fetch):
    board = node["board"]
    pre, flop, _ = node["line"]
    params = {
        "gametype": node["gametype"],
        "depth": node["depth"] + 0.125,
        "board": board,
        "preflop_actions": pre,
        "flop_actions": flop,
    }
    if node["mode"] != "ChipEV":
        raise ValueError("Only ChipEV is available for postflop study")
    solution = fetch(**params)
    if (
        not solution
        or solution["warning"]
        or solution["game"]["is_hand_spot_substitute"]
        or solution["game"]["board"] != board
    ):
        raise ValueError(f"Missing exact equity for {board}")
    return solution, params


def _read(node, fetch):
    board = node["board"]
    solution, params = _solution(node, fetch)
    players = {
        p["player"]["position"]: {
            "equity": round(100 * p["total_eq"], 1),
            "rows": player_rows(p, board),
        }
        for p in solution["players_info"]
        if p["total_eq"] is not None
    }
    if len(players) != 2:
        raise ValueError("Equity lesson requires two players")
    history = sum(len(s.split("-")) for s in node["line"] if s)
    return {
        "board": board,
        "family": family(board[:6]),
        "url": build_solution_url(dict(params, history_spot=history), board),
        "line": node["line"],
        "depth": node["depth"],
        "mode": node["mode"],
        "players": players,
    }


def build_equity(nodes, fetch):
    selected = {
        k: n
        for k, n in nodes.items()
        if n["board"] and not n["line"][1 if n["street"] == "flop" else 2]
    }
    covered = {
        family(n["board"])
        for k, n in selected.items()
        if k.startswith("c30-BTN-") and n["street"] == "flop"
    }
    # Additional BTN vs BB boards supply one example for each missing texture.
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
        if family(board) not in covered:
            selected["c30-BTN-" + board] = dict(nodes["c30-BTN-Ad6s2h"], board=board)
    return {k: _read(n, fetch) for k, n in selected.items()}


def build_suits(nodes, fetch):
    samples = {}
    pairs = ["QdQc", "QhQc", "QhQd", "QsQc", "QsQd", "QsQh"]
    for board in ("Ks7s2s", "Ks7d2h", "Ad6s2h", "7d6c5c"):
        ip = pairs + (["AsQs", "AsQd"] if board.startswith("K") else [])
        bb = ["QsJs", "QsJd", "QcJc", "QcJd", "QsTs", "Qs9s"]
        for suffix, hands in [("-X", ip), ("-XB", bb)]:
            key = "c30-BTN-" + board + suffix
            n = nodes[key]
            solution, _ = _solution(n, fetch)
            if solution["game"]["active_position"] != n["actor"]:
                raise ValueError(key)
            p = _player_info(solution, n["actor"])
            samples[key] = {}
            for hand in hands:
                i = combo_index_for_hand(hand)
                if p["range"][i] < 0.005:
                    raise ValueError(f"Unreachable example {key} {hand}")
                samples[key][hand] = {
                    "equity": round(100 * p["hand_eqs"][i], 1),
                    "reach": round(100 * p["range"][i], 1),
                    "actions": {
                        a["action"]["code"]: [
                            round(a["strategy"][i] * 100, 1),
                            round(a["evs"][i], 3),
                        ]
                        for a in solution["action_solutions"]
                    },
                }
    return samples
