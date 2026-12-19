"""Reachable two-player MTT paths. Keep the most frequent nonjam sizing per node."""

from itertools import combinations

from src.hands.position_constants import POSITION_ORDER
from src.study.course import preflop
from src.study.nodes import extract


def hu_path(opener, defender, raises, *, call=False):
    if "RAI" in raises and call:
        raise ValueError("Jam ends preflop play")
    i, j = POSITION_ORDER.index(opener), POSITION_ORDER.index(defender)
    path = ["F"] * i + [raises[0]] + ["F"] * (j - i - 1)
    if call or len(raises) > 1:
        path += [raises[1] if len(raises) > 1 else "C"] + ["F"] * (7 - j)
        path += raises[2:]
        if call and len(raises) > 1:
            path.append("C")
    return "-".join(path)


def flop_pot(opener, defender, last):
    dead = sum(
        blind
        for pos, blind in [("SB", 0.5), ("BB", 1)]
        if pos not in (opener, defender)
    )
    return 2 * float(last[1:]) + 1 + dead


def raise_code(actions):
    options = [
        a
        for a in actions
        if a["code"].startswith("R") and not a["jam"] and a["freq"] > 0
    ]
    return max(options, key=lambda a: a["freq"])["code"] if options else None


def decision(depth, op, df, raises, base, fetch, duels, parent):
    level = len(raises) + 1
    path = hu_path(op, df, raises)
    if level == 2 and df == "BB" and (depth <= 10) == (raises[-1] == "RAI"):
        key = f"c{depth}-BB-{op}"
    elif (
        level == 3 and raises[-1] != "RAI" and depth == 30 and (op, df) == ("BTN", "BB")
    ):
        key = "c30-BTN-BB3"
    else:
        key = f"d{depth}-{op}-{df}-{level}" + ("jam" if raises[-1] == "RAI" else "")
    if key in base:
        if base[key]["line"][0] != path:
            raise ValueError(f"Unexpected sizes for {key}")
        return key, base[key]
    params = {
        "gametype": base[f"c{depth}-{op}"]["gametype"],
        "depth": depth + 0.125,
        "preflop_actions": path,
    }
    solution = fetch(**params)
    if solution and solution["warning"] == "ZERO_RANGE":
        return key, None
    node = extract(solution, params, parent)
    if not node["hands"]:
        # At 20bb HJ vs BTN the 3bet itself has only 0.0018% frequency.
        # No responding class passes the display reach cutoff at 4bet jam.
        return key, None
    if node["actor"] != (op if level == 3 else df):
        raise ValueError(key)
    duels[key] = dict(node, opener=op, defender=df, against=level)
    return key, node


def heads_up(depth, base, fetch, duels, *, spots=None):
    """Record response nodes and yield only playable HU flop lines."""
    if depth == 80:
        preflop(duels, fetch, {"gametype": "MTTGeneral", "depth": 80.125}, "c80")
        base = {**base, **{k: v for k, v in duels.items() if k.startswith("c80-")}}
    for op, df in combinations(POSITION_ORDER, 2):
        if spots and (op, df) not in spots:
            continue
        parent = f"c{depth}-{op}"
        raises = []
        prev = base[parent]
        for label in ("SRP", "3bet", "4bet"):
            code = raise_code(prev["actions"])
            if (
                not spots
                and label in ("3bet", "4bet")
                and any(a["jam"] and a["freq"] > 0 for a in prev["actions"])
            ):
                decision(depth, op, df, raises + ["RAI"], base, fetch, duels, parent)
            if code is None:
                break
            raises.append(code)
            parent, prev = decision(depth, op, df, raises, base, fetch, duels, parent)
            if prev is None:
                break
            if any(a["code"] == "C" and a["freq"] > 0 for a in prev["actions"]):
                yield {
                    "depth": depth,
                    "opener": op,
                    "defender": df,
                    "pot": label,
                    "line": hu_path(op, df, raises, call=True),
                    "gametype": prev["gametype"],
                    "potBb": flop_pot(op, df, raises[-1]),
                }
            if spots and spots[(op, df)] == label:
                break
