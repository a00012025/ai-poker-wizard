"""Suit-level teaching points from heads-up flop and turn ranges."""

from src.gtow.solution_url import build_solution_url
from src.solver.strategy import (
    _COMBO_INDEX,
    _get_board_cards,
    _player_info,
    combo_index_for_hand,
)
from src.solver.tree_policy import select_mtt_analysis_gametype
from src.study.flops import family


def player_rows(player, board):
    weights, eqs = player["range"], player["hand_eqs"]
    blocked = _get_board_cards(board)
    rows = []
    for (high, low), weight, eq in zip(_COMBO_INDEX, weights, eqs, strict=True):
        if high in blocked or low in blocked:
            continue
        if weight is None or not 0 <= weight <= 1.000001:
            raise ValueError("Invalid solver reach")
        if weight < 0.005:
            continue
        if eq is None or not -1e-6 <= eq <= 1.000001:
            raise ValueError("Invalid solver equity")
        rows.append([high + low, int(eq * 100 + 0.5), int(weight * 100 + 0.5)])
    if not rows:
        raise ValueError("Empty solver range")
    return sorted(rows, key=lambda row: row[1])


def _validate_game(node, solution):
    game = solution["game"]
    info = solution["players_info"]
    seats = {p["player"]["position"] for p in info}
    active = {p["position"] for p in game["players"] if not p["is_folded"]}
    if (
        len(info) != 2
        or len(seats) != 2
        or seats != active
        or seats != node["equity"].keys()
        or game["active_position"] != node["actor"]
        or game["current_street"]["type"].lower() != node["street"]
        or float(game["pot"]) != node["pot"]
        or len(game["players"]) != 8
        or any(
            p.get("bounty_in_bb") or float(p["stack"]) != node["depth"] + 0.125
            for p in game["players"]
        )
    ):
        raise ValueError("Expected the exact heads-up decision at " + node["board"])
    for p in info:
        actual = p["total_eq"]
        expected = node["equity"][p["player"]["position"]]
        if (
            p.get("tournament_evs_converter") is not None
            or actual is None
            or not 0 <= actual <= 1
            or (expected is not None and round(actual, 5) != expected)
        ):
            raise ValueError("Unexpected ChipEV equity at " + node["board"])


def _solution(node, fetch):
    board = node["board"]
    pre, flop, turn = node["line"]
    if node["mode"] != "ChipEV" or node["gametype"] != select_mtt_analysis_gametype(
        "MTTGeneral", node["depth"], preflop_actions=pre
    ):
        raise ValueError(
            "Only the selected ChipEV tree is available for postflop study"
        )
    if len(board) not in (6, 8) or (turn and len(board) != 8):
        raise ValueError("Expected a flop or turn")
    params = {
        "gametype": node["gametype"],
        "depth": node["depth"] + 0.125,
        "board": board,
        "preflop_actions": pre,
        "flop_actions": flop,
        "turn_actions": turn,
    }
    solution = fetch(**params)
    if (
        not solution
        or solution.get("warning", True)
        or solution["game"].get("is_hand_spot_substitute") is not False
        or solution["game"]["board"] != board
    ):
        raise ValueError(f"Missing exact equity for {board}")
    _validate_game(node, solution)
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
    }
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


def build_equity(nodes, fetch, *, missing=None):
    selected = {k: n for k, n in nodes.items() if n["board"]}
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
            # The seats and pot stay fixed. A new flop has its own range equities.
            reference = nodes["c30-BTN-Ad6s2h"]
            selected["c30-BTN-" + board] = dict(
                reference, board=board, equity=dict.fromkeys(reference["equity"])
            )
    result = {}
    for key, node in selected.items():
        try:
            result[key] = _read(node, fetch)
        except FileNotFoundError:
            if missing is None:
                raise
            missing.append(key)
    return result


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
