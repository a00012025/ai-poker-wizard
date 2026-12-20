"""Public teaching extracts from specific eight-handed MTT solutions."""

from src.gtow.solution_url import _root_solution_url, build_solution_url
from src.hands.position_constants import POSITION_ORDER
from src.solver.range_image import _hand_name
from src.solver.strategy import (
    _CLASS_INDICES,
    HAND_TO_169,
    _class_weights,
    _player_info,
)

PREFLOP = [
    "22",
    "33",
    "44",
    "55",
    "66",
    "TT",
    "QQ",
    "AA",
    "A4s",
    "A5s",
    "A9o",
    "ATo",
    "AQo",
    "AKo",
    "K5o",
    "K8o",
    "K6s",
    "KJo",
    "Q9o",
    "QJo",
    "JTs",
    "96o",
    "87s",
    "76s",
    "65o",
    "77",
    "88",
    "99",
    "JJ",
    "KK",
    "AKs",
    "AQs",
    "AJs",
    "ATs",
    "A2s",
    "A9s",
    "KQs",
    "KJs",
    "KQo",
    "QJs",
    "T9s",
    "98s",
    "54s",
    "AJo",
    "KTs",
]
POSTFLOP = [
    "AA",
    "KK",
    "QQ",
    "88",
    "77",
    "66",
    "55",
    "22",
    "AKs",
    "AKo",
    "A2o",
    "A2s",
    "A6o",
    "A6s",
    "A7o",
    "KQo",
    "KQs",
    "KJs",
    "QJs",
    "QJo",
    "98s",
    "98o",
    "87s",
    "76s",
    "65s",
    "62s",
    "54s",
]


def examples(solution, actor, *, complete=False):
    player = _player_info(solution, actor)
    rows = solution["action_solutions"]
    hands = {}
    pre = not solution["game"]["board"]
    size = 169 if pre else 1326
    if len(player["range"]) != size or any(
        len(row[field]) != size for row in rows for field in ("strategy", "evs")
    ):
        raise ValueError("Unexpected solver dimensions")
    selected = PREFLOP if pre else POSTFLOP
    if not pre or complete:
        # Append the remaining classes so saved links keep their default hand.
        selected = dict.fromkeys([*selected, *HAND_TO_169])
    if pre and not any(player["range"][HAND_TO_169[h]] >= 0.005 for h in selected):
        selected = [max(HAND_TO_169, key=lambda h: player["range"][HAND_TO_169[h]])]
    for hand in selected:
        if pre:
            idx = HAND_TO_169[hand]
            reach = player["range"][idx]
            if reach < 0.005:
                continue
            weights = [(idx, reach * len(_CLASS_INDICES[hand]))]
        else:
            weights = list(_class_weights(solution, hand, player))
        total = sum(weight for _, weight in weights)
        if not total:
            continue
        hands[hand] = {"reach": round(total, 5)}
        for name, field in (("freq", "strategy"), ("ev", "evs")):
            hands[hand][name] = [
                round(sum(row[field][idx] * w for idx, w in weights) / total, 5)
                for row in rows
            ]
    return hands


def extract(solution, params, parent, *, complete_first_in=False):
    if (
        not solution
        or solution["warning"]
        or solution["game"]["is_hand_spot_substitute"]
    ):
        raise ValueError(f"Unavailable exact solution {params}")
    game = solution["game"]
    actor = game["active_position"]
    players = {p["position"]: p for p in game["players"]}
    stacks = [round(float(players[p]["stack"]) - 0.125, 3) for p in POSITION_ORDER]
    mode_name = params["gametype"]
    mode = "PKO" if "PKO" in mode_name else "ICM" if "ICM" in mode_name else "ChipEV"
    line = [
        params.get(f"{street}_actions", "") for street in ("preflop", "flop", "turn")
    ]
    history = sum(len(part.split("-")) for part in line if part)
    board = params.get("board", "")
    if game["board"] != board:
        raise ValueError("Board mismatch")
    url = (
        build_solution_url({**params, "history_spot": history}, board)
        if history
        else _root_solution_url(params["depth"], mode_name, params.get("stacks", ""))
    )
    actions = [
        {
            "code": row["action"]["code"],
            "jam": row["action"]["allin"],
            "freq": round(row["total_frequency"], 6),
        }
        for row in solution["action_solutions"]
    ]
    complete = (
        not board
        and line[0] == "-".join(["F"] * POSITION_ORDER.index(actor))
        and (complete_first_in or (mode == "ChipEV" and len(set(stacks)) == 1))
    )
    node = {
        "mode": mode,
        "gametype": mode_name,
        "stage": mode_name.split("PT", 1)[1] if mode != "ChipEV" else "",
        "stacks": stacks,
        "depth": stacks[POSITION_ORDER.index(actor)],
        "positions": POSITION_ORDER,
        "actor": actor,
        "bounties": [
            float(players[p]["bounty_in_bb"]) if players[p]["bounty_in_bb"] else None
            for p in POSITION_ORDER
        ],
        "equity": {
            p["player"]["position"]: round(p["total_eq"], 5)
            for p in solution["players_info"]
            if p["total_eq"] is not None
        },
        "unit": "bb" if mode == "ChipEV" else "GTOW EV",
        "street": game["current_street"]["type"].lower(),
        "pot": float(game["pot"]),
        "line": line,
        "board": board,
        "parent": parent,
        "url": url,
        "actions": actions,
        "hands": examples(solution, actor, complete=complete),
    }
    if not board:
        rows = solution["action_solutions"]
        reach = _player_info(solution, actor)["range"]
        node["grid"] = dominant_grid(rows, reach)
        node["mixes"] = mixed_hands(rows, reach)
        node["mass"] = combo_mass(reach)
        if mode == "ChipEV":
            node["costs"] = cost_grid(rows, reach)
    return node


def mixed_hands(rows, reach):
    """Apportion 20 chips by largest remainder. Pure cells use the grid."""
    result = {}
    for hand, idx in HAND_TO_169.items():
        if reach[idx] < 0.005:
            continue
        freq = [row["strategy"][idx] for row in rows]
        total = sum(freq)
        if not total or max(freq) == total:
            continue
        counts = [20 * v / total for v in freq]
        parts = [int(c) for c in counts]
        order = sorted(range(len(parts)), key=lambda i: parts[i] - counts[i])
        for i in order[: 20 - sum(parts)]:
            parts[i] += 1
        result[hand] = parts
    return result


def dominant_grid(rows, reach):
    """One most frequent action per class. Never substitute a fold for no reach."""
    cells = []
    for r in range(13):
        for c in range(13):
            idx = HAND_TO_169[_hand_name(r, c)]
            freqs = [row["strategy"][idx] for row in rows]
            cells.append(
                str(freqs.index(max(freqs)))
                if reach[idx] >= 0.005 and any(freqs)
                else "-"
            )
    return "".join(cells)


def cost_grid(rows, reach):
    """ChipEV loss buckets vs the best action for each starting hand."""
    from bisect import bisect_right

    bands = (0.005, 0.025, 0.1, 0.5, 1)
    costs = [[] for _ in rows]
    for r in range(13):
        for c in range(13):
            idx = HAND_TO_169[_hand_name(r, c)]
            values = [row["evs"][idx] for row in rows]
            if reach[idx] < 0.005 or None in values:
                for grid in costs:
                    grid.append("-")
                continue
            best = max(values)
            for grid, value in zip(costs, values):
                grid.append(str(bisect_right(bands, round(best - value, 8))))
    return ["".join(grid) for grid in costs]


def combo_mass(reach):
    from src.study.showdown import hands

    return [
        round(100 * weight * len(_CLASS_INDICES[hand])) if weight >= 0.005 else 0
        for hand in hands()
        for weight in (reach[HAND_TO_169[hand]],)
    ]
