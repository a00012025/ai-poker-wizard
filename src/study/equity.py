"""Suit-level teaching points from heads-up flop and turn ranges."""

import json
import math

from src.solver.strategy import (
    _COMBO_INDEX,
    _get_board_cards,
    _player_info,
    combo_index_for_hand,
)
from src.solver.tree_policy import select_mtt_analysis_gametype
from src.study.course import additional_flops, postflop_params
from src.study.flops import family
from src.study.nodes import extract

DISPLAY_REACH = 0.005


def _legal_combos(player, board):
    weights, eqs = player["range"], player["hand_eqs"]
    blocked = _get_board_cards(board)
    for i, ((high, low), weight, eq) in enumerate(
        zip(_COMBO_INDEX, weights, eqs, strict=True)
    ):
        if high in blocked or low in blocked:
            continue
        if type(weight) not in (int, float) or not 0 <= weight <= 1.000001:
            raise ValueError("Invalid solver reach")
        if weight:
            yield i, high + low, weight, eq


def player_rows(player, board, *, allow_thin=False):
    rows, thin = [], []
    for _, combo, weight, eq in _legal_combos(player, board):
        if weight < DISPLAY_REACH and not allow_thin:
            continue
        if eq is None or not -1e-6 <= eq <= 1.000001:
            raise ValueError("Invalid solver equity")
        equity = int(eq * 100 + 0.5)
        if weight < DISPLAY_REACH:
            thin.append([combo, equity, weight * 100])
        else:
            rows.append([combo, equity, int(weight * 100 + 0.5)])
    # A rare check can leave the nonacting range entirely below the chart
    # cutoff. Keep its actual proportions without changing actor decisions.
    if not rows and thin:
        rows = thin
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
    pre, _, turn = node["line"]
    if node["mode"] != "ChipEV" or node["gametype"] != select_mtt_analysis_gametype(
        "MTTGeneral", node["depth"], preflop_actions=pre
    ):
        raise ValueError(
            "Only the selected ChipEV tree is available for postflop study"
        )
    if len(board) not in (6, 8) or (turn and len(board) != 8):
        raise ValueError("Expected a flop or turn")
    params = postflop_params(node)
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


def extend_decision(published, replayed):
    """Add classes only after validating the original action order and every value."""
    if published.keys() != replayed.keys() or any(
        replayed[k] != v for k, v in published.items() if k != "hands"
    ):
        raise ValueError(f"Decision changed at {published['board']}")

    hands = replayed["hands"]
    # Legacy 80bb 4-bet flop actions can differ by a single last-place EV digit
    # on replay. Keep the published print, with no tolerance for strategy drift.
    pre = published["line"][0]
    old_fourbet = (
        published["depth"] == 80
        and published["street"] == "flop"
        and pre.count("R") == 3
    )
    for name, old in published["hands"].items():
        new = hands.get(name)
        if old == new:
            continue
        if (
            not old_fourbet
            or not new
            or old["reach"] != new["reach"]
            or old["freq"] != new["freq"]
            or len(old["ev"]) != len(new["ev"])
            or not all(
                abs(round(x * 100_000) - round(y * 100_000)) <= 1
                for x, y in zip(old["ev"], new["ev"])
            )
        ):
            raise ValueError(f"Published {name} changed at {published['board']}")
    return dict(published, hands=hands | published["hands"])


def _ranges(solution):
    board = solution["game"]["board"]
    return {
        p["player"]["position"]: {
            "equity": round(100 * p["total_eq"], 1),
            "rows": player_rows(
                p, board, allow_thin=p["player"]["position"] != solution["game"]["active_position"]
            ),
        }
        for p in solution["players_info"]
    }


def _equity_point(node, players):
    board = node["board"]
    return {
        "board": board,
        "family": family(board[:6]),
        "url": node["url"],
        "line": node["line"],
        "depth": node["depth"],
        "mode": node["mode"],
        "players": players,
    }


def _suit_examples():
    pairs = ["QdQc", "QhQc", "QhQd", "QsQc", "QsQd", "QsQh"]
    blind = ["QsJs", "QsJd", "QcJc", "QcJd", "QsTs", "Qs9s"]
    for board in ("Ks7s2s", "Ks7d2h", "Ad6s2h", "7d6c5c"):
        yield "c30-BTN-" + board + "-X", pairs + (
            ["AsQs", "AsQd"] if board.startswith("K") else []
        )
        yield "c30-BTN-" + board + "-XB", blind


def _suit_actions(key, actor, solution, hands):
    p = _player_info(solution, actor)
    samples = {}
    for hand in hands:
        i = combo_index_for_hand(hand)
        if p["range"][i] < DISPLAY_REACH:
            raise ValueError(f"Unreachable example {key} {hand}")
        samples[hand] = {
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


def _strategy(actions, index):
    freq = [a["strategy"][index] for a in actions]
    if (
        not all(type(x) in (int, float) and 0 <= x <= 1 for x in freq)
        or abs(sum(freq) - 1) > 1e-6
    ):
        raise ValueError(f"Invalid suit strategy at {_COMBO_INDEX[index]}")
    return freq


def _thin_reply(solution, decision):
    """Restore the responder's small positive weights for range calculations."""
    actor = decision["actor"]
    board = decision["board"]
    player = _player_info(solution, actor)
    rows = [
        [combo, weight, *_strategy(solution["action_solutions"], i)]
        for i, combo, weight, _ in _legal_combos(player, board)
        if weight < DISPLAY_REACH
    ]
    return {
        "actor": actor,
        "board": board,
        "actions": decision["actions"],
        "rows": rows,
    }


def _suit_decisions(node, solution, players):
    """One lazy JSON table per actor. Never expose blocked or unreached rows."""
    seat = node["actor"]
    player = _player_info(solution, seat)
    actions = solution["action_solutions"]
    codes = [a["action"]["code"] for a in actions]
    if not codes or len(set(codes)) != len(codes):
        raise ValueError("Expected distinct suit actions")
    if "actions" in node and codes != [a["code"] for a in node["actions"]]:
        raise ValueError("Inconsistent suit action order")
    if any(len(a[k]) != 1326 for a in actions for k in ("strategy", "evs")):
        raise ValueError("Unexpected suit decision dimensions")

    rows = []
    for combo, _, _ in players[seat]["rows"]:
        i = combo_index_for_hand(combo)
        freq = _strategy(actions, i)
        ev = [a["evs"][i] for a in actions]
        if not all(x is not None and math.isfinite(x) for x in ev):
            raise ValueError(f"Invalid suit decision for {seat} {combo}")
        # Same rounding as the printed classes. Preserve every EV, including
        # actions with zero frequency. Rounded frequencies need not sum to one.
        values = [round(round(value, 5) * 100_000) for value in freq + ev]
        rows.append(
            [combo, player["range"][i], round(player["hand_eqs"][i] * 1000), *values]
        )

    return {
        "actor": seat,
        "depth": node["depth"],
        "board": node["board"],
        "line": node["line"],
        "actions": codes,
        "rows": json.dumps(rows, separators=(",", ":"), allow_nan=False),
    }


def pending_fourbets(sources, missing):
    """Permit a partial online fill only for 80bb four-bet continuations."""
    targets = {}
    for key in missing:
        node = sources["fourbet"].get(key)
        if node and node["depth"] == 80:
            pre, flop, turn = node["line"]
            if pre.count("R") == 3 and (turn if node["street"] == "turn" else flop):
                targets[key] = node
                continue
        raise ValueError(f"{key} is outside the 80bb four-bet continuation set")
    return targets


def build_equity(sources, fetch, *, missing=None):
    """Use each exact solver response once for all affected teaching exports."""
    exports = {name: dict(nodes) for name, nodes in sources.items()}
    charts = {}
    suits = {}
    decisions = {}
    replies = {}
    examples = dict(_suit_examples())
    for name, nodes in sources.items():
        selected = {k: n for k, n in nodes.items() if n["board"]}
        if name == "nodes":
            selected.update(additional_flops(nodes))
        for key, node in selected.items():
            try:
                solution, params = _solution(node, fetch)
            except FileNotFoundError:
                if missing is None:
                    raise
                missing.append(key)
                continue
            players = _ranges(solution)
            decisions[key] = _suit_decisions(node, solution, players)
            codes = decisions[key]["actions"]
            if "F" in codes and "C" in codes:
                replies[key] = _thin_reply(solution, decisions[key])
            full = extract(solution, params, node["parent"])
            if key in nodes:
                full = extend_decision(node, full)
            exports[name][key] = full
            charts[key] = _equity_point(full, players)
            if "reportedEquity" in solution:
                charts[key]["reportedEquity"] = solution["reportedEquity"]
            if key in examples:
                suits[key] = _suit_actions(key, full["actor"], solution, examples[key])
    return {
        **exports,
        "equity": charts,
        "suits": suits,
        "suit-decisions": decisions,
        "thin-replies": replies,
    }
